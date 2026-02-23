import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertUserSchema, insertMedicalRecordSchema, loginSchema } from "@shared/schema";
import { z } from "zod";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";
import crypto from "crypto";

const PgSession = connectPgSimple(session);

// Very basic password hashing for local auth
function hashPassword(password: string) {
  return crypto.scryptSync(password, "salt", 64).toString("hex");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // --- Auth Setup ---
  app.use(
    session({
      store: new PgSession({ pool, createTableIfMissing: true }),
      secret: process.env.SESSION_SECRET || "securiport_secret_key_12345",
      resave: true,
      saveUninitialized: true,
      proxy: true,
      cookie: { 
        maxAge: 30 * 24 * 60 * 60 * 1000,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        httpOnly: true
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || user.password !== hashPassword(password)) {
          return done(null, false, { message: "Invalid username or password" });
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: "Unauthorized" });
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.isAuthenticated() && req.user.role === "admin") return next();
    res.status(401).json({ message: "Unauthorized: Admins only" });
  };

  // Helper to calculate total spent
  async function getTotalSpent(employeeId: number) {
    const records = await storage.getMedicalRecordsByEmployee(employeeId);
    return records.reduce((sum, r) => sum + r.amount, 0);
  }

  // --- API Routes ---

  app.post(api.auth.login.path, passport.authenticate("local"), async (req, res) => {
    const user = req.user as any;
    const { password, ...userWithoutPassword } = user;
    res.json({ ...userWithoutPassword, totalSpent: await getTotalSpent(user.id) });
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const { password, ...userWithoutPassword } = user;
    res.json({ ...userWithoutPassword, totalSpent: await getTotalSpent(user.id) });
  });

  app.post(api.auth.changePassword.path, requireAuth, async (req, res) => {
    try {
      const { password } = z.object({ password: z.string().min(6) }).parse(req.body);
      const user = req.user as any;
      const updatedUser = await storage.updateUser(user.id, {
        password: hashPassword(password),
        requirePasswordChange: false,
      });
      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json({ ...userWithoutPassword, totalSpent: await getTotalSpent(updatedUser.id) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Update profile (username and/or password) - requires current password
  app.post(api.auth.updateProfile.path, requireAuth, async (req, res) => {
    try {
      const { currentPassword, newUsername, newPassword } = api.auth.updateProfile.input.parse(req.body);
      const user = req.user as any;

      if (user.password !== hashPassword(currentPassword)) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      if (!newUsername && !newPassword) {
        return res.status(400).json({ message: "Provide a new username or password" });
      }

      const updates: any = {};
      if (newUsername && newUsername !== user.username) {
        const existing = await storage.getUserByUsername(newUsername);
        if (existing) return res.status(400).json({ message: "Username already taken", field: "newUsername" });
        updates.username = newUsername;
      }
      if (newPassword) {
        updates.password = hashPassword(newPassword);
      }

      const updatedUser = await storage.updateUser(user.id, updates);
      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json({ ...userWithoutPassword, totalSpent: await getTotalSpent(updatedUser.id) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Set security question and answer
  app.post(api.auth.setSecurityQuestion.path, requireAuth, async (req, res) => {
    try {
      const { question, answer } = api.auth.setSecurityQuestion.input.parse(req.body);
      const user = req.user as any;
      const updatedUser = await storage.updateUser(user.id, {
        securityQuestion: question,
        securityAnswer: hashPassword(answer.toLowerCase().trim()),
      });
      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json({ ...userWithoutPassword, totalSpent: await getTotalSpent(updatedUser.id) });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get security question by username (public)
  app.get('/api/auth/security-question', async (req, res) => {
    const { username } = req.query as { username?: string };
    if (!username) return res.status(400).json({ message: "Username is required" });
    const user = await storage.getUserByUsername(username);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ question: user.securityQuestion ?? null });
  });

  // Reset password via security question (public)
  app.post(api.auth.resetPassword.path, async (req, res) => {
    try {
      const { username, securityAnswer, newPassword } = api.auth.resetPassword.input.parse(req.body);
      const user = await storage.getUserByUsername(username);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (!user.securityQuestion || !user.securityAnswer) {
        return res.status(400).json({ message: "No security question set for this account. Please contact your admin." });
      }
      if (user.securityAnswer !== hashPassword(securityAnswer.toLowerCase().trim())) {
        return res.status(400).json({ message: "Security answer is incorrect" });
      }
      await storage.updateUser(user.id, { password: hashPassword(newPassword) });
      res.json({ message: "Password reset successfully. You can now log in." });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.employees.list.path, requireAdmin, async (req, res) => {
    const employees = await storage.getEmployees();
    const employeesWithSpent = await Promise.all(
      employees.map(async (emp) => {
        const { password, ...empWithoutPassword } = emp;
        return { ...empWithoutPassword, totalSpent: await getTotalSpent(emp.id) };
      })
    );
    res.json(employeesWithSpent);
  });

  app.get(api.employees.get.path, requireAuth, async (req, res) => {
    const empId = Number(req.params.id);
    const user = req.user as any;
    if (user.role !== "admin" && user.id !== empId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const employee = await storage.getUser(empId);
    if (!employee || employee.role !== "employee") {
      return res.status(404).json({ message: "Employee not found" });
    }
    const { password, ...empWithoutPassword } = employee;
    res.json({ ...empWithoutPassword, totalSpent: await getTotalSpent(employee.id) });
  });

  app.post(api.employees.create.path, requireAdmin, async (req, res) => {
    try {
      // Default password will be "changeme123" for new employees
      const baseInput = api.employees.create.input.parse(req.body);
      const newEmployeeData = {
        ...baseInput,
        password: hashPassword("changeme123"),
        role: "employee",
        requirePasswordChange: true,
      };
      
      // Check if username exists
      const existing = await storage.getUserByUsername(baseInput.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists", field: "username" });
      }

      const employee = await storage.createUser(newEmployeeData);
      const { password, ...empWithoutPassword } = employee;
      res.status(201).json({ ...empWithoutPassword, totalSpent: 0 });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.medicalRecords.listByEmployee.path, requireAuth, async (req, res) => {
    const empId = Number(req.params.employeeId);
    const user = req.user as any;
    if (user.role !== "admin" && user.id !== empId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const records = await storage.getMedicalRecordsByEmployee(empId);
    res.json(records);
  });

  app.post(api.medicalRecords.create.path, requireAdmin, async (req, res) => {
    try {
      const empId = Number(req.params.employeeId);
      const input = api.medicalRecords.create.input.parse(req.body);
      
      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== "employee") {
        return res.status(404).json({ message: "Employee not found" });
      }

      const recordData = {
        ...input,
        employeeId: empId,
      };

      const newRecord = await storage.createMedicalRecord(recordData);
      res.status(201).json(newRecord);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Update employee (admin only)
  app.patch('/api/employees/:id', requireAdmin, async (req, res) => {
    try {
      const empId = Number(req.params.id);
      const input = api.employees.update.input.parse(req.body);

      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== 'employee') {
        return res.status(404).json({ message: 'Employee not found' });
      }

      if (input.username && input.username !== employee.username) {
        const existing = await storage.getUserByUsername(input.username);
        if (existing) return res.status(400).json({ message: 'Username already taken', field: 'username' });
      }

      const updatedEmployee = await storage.updateUser(empId, {
        ...(input.name && { name: input.name }),
        ...(input.username && { username: input.username }),
        ...(input.medicalThreshold !== undefined && { medicalThreshold: input.medicalThreshold }),
      });
      const { password: _, ...empWithoutPassword } = updatedEmployee;
      res.json({ ...empWithoutPassword, totalSpent: await getTotalSpent(updatedEmployee.id) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

  // List salary deductions for an employee (admin or own)
  app.get('/api/employees/:employeeId/deductions', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
    const empId = Number(req.params.employeeId);
    const currentUser = req.user as any;
    if (currentUser.role !== 'admin' && currentUser.id !== empId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const deductions = await storage.getDeductionsByEmployee(empId);
    res.json(deductions);
  });

  // Record salary deduction for an employee (admin only)
  app.post('/api/employees/:id/deduction', requireAdmin, async (req, res) => {
    try {
      const empId = Number(req.params.id);
      const inputSchema = api.employees.recordDeduction.input.extend({
        deductionMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Salary month must be in YYYY-MM format with a valid month (01–12)'),
        note: z.string().optional(),
      });
      const { amount, deductionMonth, note } = inputSchema.parse(req.body);
      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== 'employee') {
        return res.status(404).json({ message: 'Employee not found' });
      }
      const updated = await storage.recordDeduction(empId, amount, deductionMonth, note);
      const { password: _, ...empWithoutPassword } = updated;
      res.json({ ...empWithoutPassword, totalSpent: await getTotalSpent(updated.id) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

  // Delete employee (admin only) — also removes all their records
  app.delete('/api/employees/:id', requireAdmin, async (req, res) => {
    try {
      const empId = Number(req.params.id);
      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== 'employee') {
        return res.status(404).json({ message: 'Employee not found' });
      }
      await storage.deleteEmployee(empId);
      res.json({ message: 'Employee deleted successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update medical record (admin only)
  app.patch('/api/medical-records/:id', requireAdmin, async (req, res) => {
    try {
      const recordId = Number(req.params.id);
      if (isNaN(recordId)) return res.status(400).json({ message: 'Invalid record ID' });
      const input = api.medicalRecords.update.input.parse(req.body);
      const updated = await storage.updateMedicalRecord(recordId, {
        ...(input.description && { description: input.description }),
        ...(input.amount !== undefined && { amount: input.amount }),
        ...(input.visitDate && { visitDate: new Date(input.visitDate) }),
      });
      if (!updated) return res.status(404).json({ message: 'Record not found' });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

  // Delete medical record (admin only)
  app.delete('/api/medical-records/:id', requireAdmin, async (req, res) => {
    try {
      const recordId = Number(req.params.id);
      if (isNaN(recordId)) return res.status(400).json({ message: "Invalid record ID" });
      await storage.deleteMedicalRecord(recordId);
      res.json({ message: "Record deleted successfully" });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Setup seed data
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const admin = await storage.getUserByUsername("admin");
  if (!admin) {
    await storage.createUser({
      username: "admin",
      password: hashPassword("admin123"),
      name: "Securiport Admin",
      role: "admin",
      requirePasswordChange: false,
      medicalThreshold: 0,
    });
    
    // Create an initial employee
    const emp1 = await storage.createUser({
      username: "employee1",
      password: hashPassword("changeme123"),
      name: "John Doe",
      role: "employee",
      requirePasswordChange: false,
      medicalThreshold: 50000, // $500.00 represented in cents
    });
    
    await storage.createMedicalRecord({
      employeeId: emp1.id,
      description: "General Checkup",
      amount: 15000, // $150.00
    });
    
    await storage.createMedicalRecord({
      employeeId: emp1.id,
      description: "Dental Cleaning",
      amount: 20000, // $200.00
    });

    const emp2 = await storage.createUser({
      username: "employee2",
      password: hashPassword("changeme123"),
      name: "Jane Smith",
      role: "employee",
      requirePasswordChange: false,
      medicalThreshold: 30000, 
    });

    await storage.createMedicalRecord({
      employeeId: emp2.id,
      description: "Emergency Room Visit",
      amount: 45000, 
    });
  }
}

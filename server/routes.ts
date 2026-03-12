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
import { sendThresholdNotification, sendDeductionNotification } from "./email";

const PgSession = connectPgSimple(session);

function hashPassword(password: string) {
  return crypto.scryptSync(password, "salt", 64).toString("hex");
}

const DEFAULT_DEPENDANTS = [
  { name: "Dependant 1", relationship: "Dependant 1" },
  { name: "Dependant 2", relationship: "Dependant 2" },
  { name: "Dependant 3", relationship: "Dependant 3" },
  { name: "Dependant 4", relationship: "Dependant 4" },
  { name: "Dependant 5", relationship: "Dependant 5" },
];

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
        if (!user) {
          return done(null, false, { message: "Invalid login" });
        }
        
        const providedHash = hashPassword(password);
        if (user.password !== providedHash) {
          return done(null, false, { message: "Invalid login" });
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

  async function getTotalSpent(employeeId: number) {
    const records = await storage.getMedicalRecordsByEmployee(employeeId);
    return records.reduce((sum, r) => sum + r.amount, 0);
  }

  // --- Auth Routes ---

  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: "Invalid login" });
      }
      req.logIn(user, async (loginErr) => {
        if (loginErr) return next(loginErr);
        const { password, ...userWithoutPassword } = user;
        res.json({ ...userWithoutPassword, totalSpent: await getTotalSpent(user.id) });
      });
    })(req, res, next);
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
      const hashedNew = hashPassword(password);

      if (user.password === hashedNew || user.previousPassword === hashedNew) {
        return res.status(400).json({ message: "New password cannot be the same as your current or previous password." });
      }

      const updatedUser = await storage.updateUser(user.id, {
        password: hashedNew,
        previousPassword: user.password,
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
        const hashedNew = hashPassword(newPassword);
        if (user.password === hashedNew || user.previousPassword === hashedNew) {
          return res.status(400).json({ message: "New password cannot be the same as your current or previous password.", field: "newPassword" });
        }
        updates.password = hashedNew;
        updates.previousPassword = user.password;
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

  app.get('/api/auth/security-question', async (req, res) => {
    const { username } = req.query as { username?: string };
    if (!username) return res.status(400).json({ message: "Username is required" });
    const user = await storage.getUserByUsername(username);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ question: user.securityQuestion ?? null });
  });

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

      const hashedNew = hashPassword(newPassword);
      if (user.password === hashedNew || user.previousPassword === hashedNew) {
        return res.status(400).json({ message: "New password cannot be the same as your current or previous password." });
      }

      await storage.updateUser(user.id, {
        password: hashedNew,
        previousPassword: user.password,
        requirePasswordChange: false
      });
      res.json({ message: "Password reset successfully. You can now log in." });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // --- Employee Routes ---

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
      const baseInput = api.employees.create.input.parse(req.body);
      const newEmployeeData = {
        ...baseInput,
        password: hashPassword("Changeme123"),
        role: "employee",
        requirePasswordChange: true,
      };

      const existing = await storage.getUserByUsername(baseInput.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists", field: "username" });
      }

      const employee = await storage.createUser(newEmployeeData);

      // Auto-create 5 dependants for every new employee
      for (const dep of DEFAULT_DEPENDANTS) {
        await storage.createDependant({ employeeId: employee.id, name: dep.name, relationship: dep.relationship });
      }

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

  app.patch('/api/employees/:id', requireAdmin, async (req, res) => {
    try {
      const empId = Number(req.params.id);
      const inputSchema = api.employees.update.input.extend({
        email: z.string().email().nullable().optional(),
      });
      const input = inputSchema.parse(req.body);

      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== 'employee') {
        return res.status(404).json({ message: 'Employee not found' });
      }

      if (input.username && input.username !== employee.username) {
        const existing = await storage.getUserByUsername(input.username);
        if (existing) return res.status(400).json({ message: 'Username already taken', field: 'username' });
      }

      const thresholdChanged = input.medicalThreshold !== undefined && input.medicalThreshold !== employee.medicalThreshold;
      const updatedEmployee = await storage.updateUser(empId, {
        ...(input.name && { name: input.name }),
        ...(input.username && { username: input.username }),
        ...(input.medicalThreshold !== undefined && { medicalThreshold: input.medicalThreshold }),
        ...(input.email !== undefined && { email: input.email }),
        ...(thresholdChanged && { thresholdNotified: false }),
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

  app.post('/api/employees/:id/reset-password', requireAdmin, async (req, res) => {
    try {
      const empId = Number(req.params.id);
      const { newPassword } = z.object({ newPassword: z.string().min(6) }).parse(req.body);
      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== 'employee') {
        return res.status(404).json({ message: 'Employee not found' });
      }
      const hashedNew = hashPassword(newPassword);
      if (employee.password === hashedNew || employee.previousPassword === hashedNew) {
        return res.status(400).json({ message: "New password cannot be the same as the current or previous password." });
      }

      await storage.updateUser(empId, {
        password: hashedNew,
        previousPassword: employee.password,
        requirePasswordChange: true,
      });
      res.json({ message: 'Password reset successfully. Employee will be required to change it on next login.' });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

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

  // --- Dependant Routes ---

  // List dependants for an employee
  app.get('/api/employees/:employeeId/dependants', requireAuth, async (req, res) => {
    const empId = Number(req.params.employeeId);
    const user = req.user as any;
    if (user.role !== 'admin' && user.id !== empId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const deps = await storage.getDependantsByEmployee(empId);
    res.json(deps);
  });

  // Rename a dependant (admin only)
  app.patch('/api/dependants/:id', requireAdmin, async (req, res) => {
    try {
      const depId = Number(req.params.id);
      const input = z.object({
        name: z.string().min(1),
        relationship: z.string().min(1).optional(),
      }).parse(req.body);
      const updated = await storage.updateDependant(depId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

  // --- Medical Record Routes ---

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
      const bodySchema = z.object({
        description: z.string().min(1),
        amount: z.number().int().min(0),
        dependantId: z.number().int().nullable().optional(),
        visitDate: z.string().optional(),
      });
      const input = bodySchema.parse(req.body);

      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== "employee") {
        return res.status(404).json({ message: "Employee not found" });
      }

      let recordDate = new Date();
      if (input.visitDate) {
        recordDate = new Date(input.visitDate);
        if (isNaN(recordDate.getTime())) {
          return res.status(400).json({ message: "Invalid visit date" });
        }
        const minDate = new Date('2012-01-01');
        const maxDate = new Date();
        maxDate.setHours(23, 59, 59, 999);
        if (recordDate < minDate || recordDate > maxDate) {
          return res.status(400).json({ message: "Visit date must be between 2012-01-01 and today" });
        }
      }
      const newRecord = await storage.createMedicalRecord({
        employeeId: empId,
        description: input.description,
        amount: input.amount,
        dependantId: input.dependantId ?? null,
        visitDate: recordDate,
      });

      const now = new Date();
      const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const isCurrentOrFuture = recordDate >= currentMonth;

      if (isCurrentOrFuture) {
        const newTotalSpent = await getTotalSpent(empId);
        const effectiveSpent = Math.max(0, newTotalSpent - (employee.deductedAmount || 0));
        if (
          employee.email &&
          employee.medicalThreshold > 0 &&
          effectiveSpent >= employee.medicalThreshold &&
          !employee.thresholdNotified
        ) {
          await storage.updateUser(empId, { thresholdNotified: true });
          sendThresholdNotification(
            employee.email,
            employee.name,
            employee.medicalThreshold,
            newTotalSpent
          ).catch(console.error);
        }
      }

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

  app.patch('/api/medical-records/:id', requireAdmin, async (req, res) => {
    try {
      const recordId = Number(req.params.id);
      if (isNaN(recordId)) return res.status(400).json({ message: 'Invalid record ID' });
      const input = z.object({
        description: z.string().min(1).optional(),
        amount: z.number().int().min(0).optional(),
        visitDate: z.string().optional(),
        dependantId: z.number().int().nullable().optional(),
      }).parse(req.body);
      const updated = await storage.updateMedicalRecord(recordId, {
        ...(input.description && { description: input.description }),
        ...(input.amount !== undefined && { amount: input.amount }),
        ...(input.visitDate && { visitDate: new Date(input.visitDate) }),
        ...(input.dependantId !== undefined && { dependantId: input.dependantId }),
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

  // --- Salary Deduction Routes ---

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
      await storage.updateUser(empId, { thresholdNotified: false });
      const refreshed = await storage.getUser(empId);
      const { password: _, ...empWithoutPassword } = refreshed!;
      const totalSpentAfter = await getTotalSpent(empId);
      const effectiveSpentAfter = Math.max(0, totalSpentAfter - (refreshed!.deductedAmount || 0));
      const remainingExcess = Math.max(0, effectiveSpentAfter - (refreshed!.medicalThreshold || 0));
      if (employee.email) {
        const allDeductions = await storage.getDeductionsByEmployee(empId);
        const totalDeducted = allDeductions.reduce((sum, d) => sum + d.amount, 0);
        sendDeductionNotification(
          employee.email,
          employee.name,
          amount,
          totalDeducted,
          remainingExcess
        ).catch((err) => console.error("[EMAIL] Deduction notification error:", err));
      }
      res.json({ ...empWithoutPassword, totalSpent: totalSpentAfter });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

  app.get('/api/admin/report', requireAdmin, async (req, res) => {
    try {
      const { from, to } = req.query as { from?: string; to?: string };
      const fromDate = from ? new Date(from) : null;
      const toDate = to ? new Date(to + 'T23:59:59.999Z') : null;

      const employees = await storage.getEmployees();
      const report = await Promise.all(
        employees.map(async (emp) => {
          let records;
          if (fromDate && toDate) {
            records = await storage.getMedicalRecordsByEmployeeInRange(emp.id, fromDate, toDate);
          } else {
            records = await storage.getMedicalRecordsByEmployee(emp.id);
          }
          const periodSpent = records.reduce((sum, r) => sum + r.amount, 0);
          const totalSpentAll = await getTotalSpent(emp.id);
          const effectiveSpent = Math.max(0, totalSpentAll - (emp.deductedAmount || 0));
          const excess = Math.max(0, effectiveSpent - emp.medicalThreshold);
          const deductions = await storage.getDeductionsByEmployee(emp.id);
          const totalDeducted = deductions.reduce((sum, d) => sum + d.amount, 0);
          return {
            id: emp.id,
            name: emp.name,
            username: emp.username,
            email: emp.email,
            medicalThreshold: emp.medicalThreshold,
            totalSpent: fromDate && toDate ? periodSpent : totalSpentAll,
            effectiveSpent,
            excess,
            deductedAmount: emp.deductedAmount || 0,
            totalDeducted,
            salaryDeducted: totalDeducted > 0,
            thresholdReached: effectiveSpent >= emp.medicalThreshold && emp.medicalThreshold > 0,
          };
        })
      );
      res.json(report);
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/employee/report', requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      if (user.role !== 'employee') {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const { from, to } = req.query as { from?: string; to?: string };
      const fromDate = from ? new Date(from) : null;
      const toDate = to ? new Date(to + 'T23:59:59.999Z') : null;

      let records;
      if (fromDate && toDate) {
        records = await storage.getMedicalRecordsByEmployeeInRange(user.id, fromDate, toDate);
      } else {
        records = await storage.getMedicalRecordsByEmployee(user.id);
      }

      const deps = await storage.getDependantsByEmployee(user.id);
      const deductions = await storage.getDeductionsByEmployee(user.id);
      const totalSpent = records.reduce((sum: number, r: any) => sum + r.amount, 0);
      const totalDeducted = deductions.reduce((sum: number, d: any) => sum + d.amount, 0);

      res.json({
        employee: { name: user.name, username: user.username, email: user.email, medicalThreshold: user.medicalThreshold },
        records: records.map((r: any) => ({
          ...r,
          forName: r.dependantId ? (deps.find(d => d.id === r.dependantId)?.name || 'Dependant') : user.name,
        })),
        totalSpent,
        totalDeducted,
        deductions,
      });
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const admin = await storage.getUserByUsername("admin");
  if (!admin) {
    await storage.createUser({
      username: "admin",
      password: hashPassword("SecuriportAdmin@123"),
      name: "Securiport Admin",
      role: "admin",
      requirePasswordChange: false,
      medicalThreshold: 0,
    });
  }
}

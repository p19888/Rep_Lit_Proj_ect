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
import fs from "fs";
import path from "path";
import { getUncachableGitHubClient } from "./github";

const PgSession = connectPgSimple(session);

function hashPassword(password: string) {
  return crypto.scryptSync(password, "salt", 64).toString("hex");
}

const DEFAULT_DEPENDANTS = [
  { name: "Dependant 1", relationship: "Dependant 1" },
  { name: "Dependant 2", relationship: "Dependant 2" },
  { name: "Dependant 3", relationship: "Dependant 3" },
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

  async function getTotalSpent(employeeId: number) {
    const records = await storage.getMedicalRecordsByEmployee(employeeId);
    return records.reduce((sum, r) => sum + r.amount, 0);
  }

  // --- Auth Routes ---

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
        password: hashPassword("changeme123"),
        role: "employee",
        requirePasswordChange: true,
      };

      const existing = await storage.getUserByUsername(baseInput.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists", field: "username" });
      }

      const employee = await storage.createUser(newEmployeeData);

      // Auto-create 3 dependants for every new employee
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
      });
      const input = bodySchema.parse(req.body);

      const employee = await storage.getUser(empId);
      if (!employee || employee.role !== "employee") {
        return res.status(404).json({ message: "Employee not found" });
      }

      const newRecord = await storage.createMedicalRecord({
        employeeId: empId,
        description: input.description,
        amount: input.amount,
        dependantId: input.dependantId ?? null,
      });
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

  // --- GitHub Export Route ---
  app.post('/api/github/export', requireAdmin, async (req, res) => {
    try {
      const { repoName, description, isPrivate } = req.body;
      if (!repoName) {
        return res.status(400).json({ message: 'Repository name is required.' });
      }

      const octokit = await getUncachableGitHubClient();

      // Get authenticated user
      const { data: ghUser } = await octokit.rest.users.getAuthenticated();

      // Collect all source files to export (excluding node_modules, dist, .git, etc.)
      const EXCLUDED = new Set([
        'node_modules', '.git', 'dist', '.replit', '.cache', '.upm',
        'generated-icon.png', 'package-lock.json'
      ]);
      const SOURCE_DIRS = ['client', 'server', 'shared', 'script'];
      const ROOT_FILES = ['package.json', 'tsconfig.json', 'vite.config.ts', 'tailwind.config.ts', 'postcss.config.js', 'drizzle.config.ts', 'components.json'];

      const root = process.cwd();

      function collectFiles(dir: string, base: string = ''): { path: string; content: string }[] {
        const results: { path: string; content: string }[] = [];
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          if (EXCLUDED.has(entry.name)) continue;
          const fullPath = path.join(dir, entry.name);
          const relPath = base ? `${base}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            results.push(...collectFiles(fullPath, relPath));
          } else {
            try {
              const content = fs.readFileSync(fullPath, 'utf-8');
              results.push({ path: relPath, content });
            } catch {
              // skip binary or unreadable files
            }
          }
        }
        return results;
      }

      const files: { path: string; content: string }[] = [];

      for (const dir of SOURCE_DIRS) {
        const dirPath = path.join(root, dir);
        if (fs.existsSync(dirPath)) {
          files.push(...collectFiles(dirPath, dir));
        }
      }

      for (const file of ROOT_FILES) {
        const filePath = path.join(root, file);
        if (fs.existsSync(filePath)) {
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            files.push({ path: file, content });
          } catch {
            // skip
          }
        }
      }

      // Create the repository
      const { data: repo } = await octokit.rest.repos.createForAuthenticatedUser({
        name: repoName,
        description: description || 'Exported from Replit',
        private: isPrivate !== false,
        auto_init: false,
      });

      // Create a git tree with all files
      const treeItems = await Promise.all(
        files.map(async (file) => {
          const blob = await octokit.rest.git.createBlob({
            owner: ghUser.login,
            repo: repoName,
            content: Buffer.from(file.content).toString('base64'),
            encoding: 'base64',
          });
          return {
            path: file.path,
            mode: '100644' as const,
            type: 'blob' as const,
            sha: blob.data.sha,
          };
        })
      );

      const tree = await octokit.rest.git.createTree({
        owner: ghUser.login,
        repo: repoName,
        tree: treeItems,
      });

      const commit = await octokit.rest.git.createCommit({
        owner: ghUser.login,
        repo: repoName,
        message: 'Initial export from Replit',
        tree: tree.data.sha,
        parents: [],
      });

      await octokit.rest.git.createRef({
        owner: ghUser.login,
        repo: repoName,
        ref: 'refs/heads/main',
        sha: commit.data.sha,
      });

      res.json({
        url: repo.html_url,
        name: repo.full_name,
        filesExported: files.length,
      });
    } catch (err: any) {
      console.error('GitHub export error:', err);
      const message = err?.response?.data?.message || err?.message || 'Export failed';
      res.status(500).json({ message });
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
      password: hashPassword("admin123"),
      name: "Securiport Admin",
      role: "admin",
      requirePasswordChange: false,
      medicalThreshold: 0,
    });
  }
}

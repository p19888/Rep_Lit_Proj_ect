import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("employee"),
  requirePasswordChange: boolean("require_password_change").notNull().default(true),
  medicalThreshold: integer("medical_threshold").notNull().default(0),
  securityQuestion: text("security_question"),
  securityAnswer: text("security_answer"),
  deductedAmount: integer("deducted_amount").notNull().default(0),
  previousPassword: text("previous_password"),
  email: text("email"),
  thresholdNotified: boolean("threshold_notified").notNull().default(false),
});

export const dependants = pgTable("dependants", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  relationship: text("relationship").notNull(), // e.g. "Spouse", "Child 1", "Child 2"
});

export const salaryDeductions = pgTable("salary_deductions", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull().references(() => users.id),
  amount: integer("amount").notNull(), // in cents
  deductionMonth: text("deduction_month").notNull(), // "YYYY-MM" e.g. "2026-02"
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const medicalRecords = pgTable("medical_records", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull().references(() => users.id),
  dependantId: integer("dependant_id").references(() => dependants.id), // null = employee themselves
  visitDate: timestamp("visit_date").notNull().defaultNow(),
  description: text("description").notNull(),
  amount: integer("amount").notNull(), // in cents
});

// === RELATIONS ===
export const usersRelations = relations(users, ({ many }) => ({
  medicalRecords: many(medicalRecords),
  salaryDeductions: many(salaryDeductions),
  dependants: many(dependants),
}));

export const dependantsRelations = relations(dependants, ({ one, many }) => ({
  employee: one(users, {
    fields: [dependants.employeeId],
    references: [users.id],
  }),
  medicalRecords: many(medicalRecords),
}));

export const medicalRecordsRelations = relations(medicalRecords, ({ one }) => ({
  employee: one(users, {
    fields: [medicalRecords.employeeId],
    references: [users.id],
  }),
  dependant: one(dependants, {
    fields: [medicalRecords.dependantId],
    references: [dependants.id],
  }),
}));

export const salaryDeductionsRelations = relations(salaryDeductions, ({ one }) => ({
  employee: one(users, {
    fields: [salaryDeductions.employeeId],
    references: [users.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertMedicalRecordSchema = createInsertSchema(medicalRecords).omit({ id: true, visitDate: true });
export const insertSalaryDeductionSchema = createInsertSchema(salaryDeductions).omit({ id: true, createdAt: true });
export const insertDependantSchema = createInsertSchema(dependants).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===

// Base types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type MedicalRecord = typeof medicalRecords.$inferSelect;
export type InsertMedicalRecord = z.infer<typeof insertMedicalRecordSchema>;
export type SalaryDeduction = typeof salaryDeductions.$inferSelect;
export type InsertSalaryDeduction = z.infer<typeof insertSalaryDeductionSchema>;
export type Dependant = typeof dependants.$inferSelect;
export type InsertDependant = z.infer<typeof insertDependantSchema>;

// Request types
export type CreateEmployeeRequest = Omit<InsertUser, "role" | "requirePasswordChange">;
export type UpdatePasswordRequest = { password: z.infer<typeof insertUserSchema.shape.password> };
export type CreateMedicalRecordRequest = InsertMedicalRecord;

// Response types
export type UserResponse = Omit<User, "password"> & { totalSpent?: number };
export type MedicalRecordResponse = MedicalRecord;
export type DependantResponse = Dependant;

// Auth
export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});
export type LoginRequest = z.infer<typeof loginSchema>;

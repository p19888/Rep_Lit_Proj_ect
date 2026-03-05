import { db } from "./db";
import { users, medicalRecords, salaryDeductions, dependants } from "@shared/schema";
import type { User, InsertUser, MedicalRecord, InsertMedicalRecord, SalaryDeduction, Dependant, InsertDependant } from "@shared/schema";
import { eq, gte, lte, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User>;
  recordDeduction(employeeId: number, amount: number, deductionMonth: string, note?: string): Promise<User>;
  getDeductionsByEmployee(employeeId: number): Promise<SalaryDeduction[]>;
  deleteDeductionsByEmployee(employeeId: number): Promise<void>;
  deleteEmployee(id: number): Promise<void>;
  getEmployees(): Promise<User[]>;
  createMedicalRecord(record: InsertMedicalRecord): Promise<MedicalRecord>;
  getMedicalRecordsByEmployee(employeeId: number): Promise<MedicalRecord[]>;
  updateMedicalRecord(id: number, updates: { description?: string; amount?: number; visitDate?: Date; dependantId?: number | null }): Promise<MedicalRecord>;
  deleteMedicalRecord(id: number): Promise<void>;
  deleteRecordsByEmployee(employeeId: number): Promise<void>;
  // Dependants
  createDependant(dependant: InsertDependant): Promise<Dependant>;
  getDependantsByEmployee(employeeId: number): Promise<Dependant[]>;
  updateDependant(id: number, updates: { name?: string; relationship?: string }): Promise<Dependant>;
  deleteDependantsByEmployee(employeeId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [updatedUser] = await db.update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async getEmployees(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, "employee"));
  }

  async createMedicalRecord(record: InsertMedicalRecord): Promise<MedicalRecord> {
    const [newRecord] = await db.insert(medicalRecords).values(record).returning();
    return newRecord;
  }

  async getMedicalRecordsByEmployee(employeeId: number): Promise<MedicalRecord[]> {
    return await db.select().from(medicalRecords)
      .where(eq(medicalRecords.employeeId, employeeId))
      .orderBy(medicalRecords.visitDate);
  }

  async getMedicalRecordsByEmployeeInRange(employeeId: number, from: Date, to: Date): Promise<MedicalRecord[]> {
    return await db.select().from(medicalRecords)
      .where(and(
        eq(medicalRecords.employeeId, employeeId),
        gte(medicalRecords.visitDate, from),
        lte(medicalRecords.visitDate, to)
      ))
      .orderBy(medicalRecords.visitDate);
  }

  async updateMedicalRecord(id: number, updates: { description?: string; amount?: number; visitDate?: Date; dependantId?: number | null }): Promise<MedicalRecord> {
    const [updated] = await db.update(medicalRecords).set(updates).where(eq(medicalRecords.id, id)).returning();
    return updated;
  }

  async deleteMedicalRecord(id: number): Promise<void> {
    await db.delete(medicalRecords).where(eq(medicalRecords.id, id));
  }

  async deleteRecordsByEmployee(employeeId: number): Promise<void> {
    await db.delete(medicalRecords).where(eq(medicalRecords.employeeId, employeeId));
  }

  async recordDeduction(employeeId: number, amount: number, deductionMonth: string, note?: string): Promise<User> {
    const [employee] = await db.select().from(users).where(eq(users.id, employeeId));
    const newDeducted = (employee.deductedAmount || 0) + amount;
    await db.insert(salaryDeductions).values({ employeeId, amount, deductionMonth, note: note || null });
    const [updated] = await db.update(users).set({ deductedAmount: newDeducted }).where(eq(users.id, employeeId)).returning();
    return updated;
  }

  async getDeductionsByEmployee(employeeId: number): Promise<SalaryDeduction[]> {
    return await db.select().from(salaryDeductions).where(eq(salaryDeductions.employeeId, employeeId)).orderBy(salaryDeductions.createdAt);
  }

  async deleteDeductionsByEmployee(employeeId: number): Promise<void> {
    await db.delete(salaryDeductions).where(eq(salaryDeductions.employeeId, employeeId));
  }

  async deleteEmployee(id: number): Promise<void> {
    await db.delete(medicalRecords).where(eq(medicalRecords.employeeId, id));
    await db.delete(salaryDeductions).where(eq(salaryDeductions.employeeId, id));
    await db.delete(dependants).where(eq(dependants.employeeId, id));
    await db.delete(users).where(eq(users.id, id));
  }

  // Dependant methods
  async createDependant(dependant: InsertDependant): Promise<Dependant> {
    const [newDependant] = await db.insert(dependants).values(dependant).returning();
    return newDependant;
  }

  async getDependantsByEmployee(employeeId: number): Promise<Dependant[]> {
    return await db.select().from(dependants).where(eq(dependants.employeeId, employeeId));
  }

  async updateDependant(id: number, updates: { name?: string; relationship?: string }): Promise<Dependant> {
    const [updated] = await db.update(dependants).set(updates).where(eq(dependants.id, id)).returning();
    return updated;
  }

  async deleteDependantsByEmployee(employeeId: number): Promise<void> {
    await db.delete(dependants).where(eq(dependants.employeeId, employeeId));
  }
}

export const storage = new DatabaseStorage();

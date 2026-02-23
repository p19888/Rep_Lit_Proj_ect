import { db } from "./db";
import { users, medicalRecords } from "@shared/schema";
import type { User, InsertUser, MedicalRecord, InsertMedicalRecord, CreateEmployeeRequest } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User>;
  recordDeduction(employeeId: number, amount: number): Promise<User>;
  deleteEmployee(id: number): Promise<void>;
  getEmployees(): Promise<User[]>;
  createMedicalRecord(record: InsertMedicalRecord): Promise<MedicalRecord>;
  getMedicalRecordsByEmployee(employeeId: number): Promise<MedicalRecord[]>;
  deleteMedicalRecord(id: number): Promise<void>;
  deleteRecordsByEmployee(employeeId: number): Promise<void>;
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
    return await db.select().from(medicalRecords).where(eq(medicalRecords.employeeId, employeeId)).orderBy(medicalRecords.visitDate);
  }

  async deleteMedicalRecord(id: number): Promise<void> {
    await db.delete(medicalRecords).where(eq(medicalRecords.id, id));
  }

  async deleteRecordsByEmployee(employeeId: number): Promise<void> {
    await db.delete(medicalRecords).where(eq(medicalRecords.employeeId, employeeId));
  }

  async recordDeduction(employeeId: number, amount: number): Promise<User> {
    const [employee] = await db.select().from(users).where(eq(users.id, employeeId));
    const newDeducted = (employee.deductedAmount || 0) + amount;
    const [updated] = await db.update(users).set({ deductedAmount: newDeducted }).where(eq(users.id, employeeId)).returning();
    return updated;
  }

  async deleteEmployee(id: number): Promise<void> {
    await db.delete(medicalRecords).where(eq(medicalRecords.employeeId, id));
    await db.delete(users).where(eq(users.id, id));
  }
}

export const storage = new DatabaseStorage();

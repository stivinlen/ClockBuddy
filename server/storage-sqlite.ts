import { employees, attendanceRecords, users, type Employee, type AttendanceRecord, type InsertEmployee, type InsertAttendanceRecord, type User, type UpsertUser } from "@shared/schema-sqlite";
import { db } from "./db-sqlite";
import { eq, and, desc, count } from "drizzle-orm";
import type { IStorage } from "./storage";

export class SQLiteStorage implements IStorage {
  // User operations for auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Employee operations
  async getEmployees(): Promise<Employee[]> {
    return await db.select().from(employees).orderBy(employees.name);
  }

  async getEmployee(id: number): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.id, id));
    return employee;
  }

  async getEmployeeByEmployeeId(employeeId: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.employeeId, employeeId));
    return employee;
  }

  async createEmployee(employeeData: InsertEmployee): Promise<Employee> {
    const [employee] = await db
      .insert(employees)
      .values(employeeData)
      .returning();
    return employee;
  }

  async updateEmployee(id: number, employeeData: Partial<InsertEmployee>): Promise<Employee> {
    const [employee] = await db
      .update(employees)
      .set({ ...employeeData, updatedAt: Math.floor(Date.now() / 1000) })
      .where(eq(employees.id, id))
      .returning();
    return employee;
  }

  async deleteEmployee(id: number): Promise<boolean> {
    const result = await db.delete(employees).where(eq(employees.id, id));
    return result.changes > 0;
  }

  async authenticateEmployee(employeeId: string, password: string): Promise<Employee | undefined> {
    const [employee] = await db
      .select()
      .from(employees)
      .where(and(
        eq(employees.employeeId, employeeId),
        eq(employees.password, password)
      ));
    return employee;
  }

  // Attendance operations
  async getAttendanceRecords(): Promise<(AttendanceRecord & { employee: Employee })[]> {
    const records = await db
      .select()
      .from(attendanceRecords)
      .leftJoin(employees, eq(attendanceRecords.employeeId, employees.id))
      .orderBy(desc(attendanceRecords.date), desc(attendanceRecords.clockIn));

    return records.map(record => ({
      ...record.attendance_records,
      employee: record.employees!
    }));
  }

  async getTodayAttendance(employeeId: number): Promise<AttendanceRecord | undefined> {
    const today = new Date().toISOString().split('T')[0];
    const [record] = await db
      .select()
      .from(attendanceRecords)
      .where(and(
        eq(attendanceRecords.employeeId, employeeId),
        eq(attendanceRecords.date, today)
      ));
    return record;
  }

  async createAttendanceRecord(recordData: InsertAttendanceRecord): Promise<AttendanceRecord> {
    const [record] = await db
      .insert(attendanceRecords)
      .values(recordData)
      .returning();
    return record;
  }

  async updateAttendanceRecord(id: number, recordData: Partial<InsertAttendanceRecord>): Promise<AttendanceRecord> {
    const [record] = await db
      .update(attendanceRecords)
      .set({ ...recordData, updatedAt: Math.floor(Date.now() / 1000) })
      .where(eq(attendanceRecords.id, id))
      .returning();
    return record;
  }

  async deleteAttendanceRecord(id: number): Promise<boolean> {
    const result = await db.delete(attendanceRecords).where(eq(attendanceRecords.id, id));
    return result.changes > 0;
  }

  async getAttendanceStats(): Promise<{ totalEmployees: number; todayAttendance: number }> {
    const [totalEmployeesResult] = await db.select({ count: count() }).from(employees);
    const totalEmployees = totalEmployeesResult.count;
    
    const today = new Date().toISOString().split('T')[0];
    const [todayAttendanceResult] = await db
      .select({ count: count() })
      .from(attendanceRecords)
      .where(eq(attendanceRecords.date, today));
    const todayAttendance = todayAttendanceResult.count;
    
    return {
      totalEmployees,
      todayAttendance
    };
  }
}
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, seedSQLiteData } from "./db-config";
import { insertEmployeeSchema, insertAttendanceRecordSchema, employeeLoginSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize and seed SQLite data if needed
  await seedSQLiteData();
  // Employee authentication routes
  app.post("/api/employee/login", async (req, res) => {
    try {
      const { employeeId, password } = employeeLoginSchema.parse(req.body);
      const employee = await storage.authenticateEmployee(employeeId, password);
      
      if (!employee) {
        return res.status(401).json({ message: "员工编号或密码错误" });
      }
      
      // 在session中存储员工信息
      req.session.employeeId = employee.id;
      req.session.employee = employee;
      
      // 返回员工信息（不包含密码）
      const { password: _, ...employeeWithoutPassword } = employee;
      res.json(employeeWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "输入数据无效", errors: error.errors });
      }
      res.status(500).json({ message: "登录失败" });
    }
  });

  app.post("/api/employee/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "退出登录失败" });
      }
      res.json({ message: "退出成功" });
    });
  });

  app.get("/api/employee/current", (req, res) => {
    if (!req.session.employee) {
      return res.status(401).json({ message: "未登录" });
    }
    
    const { password: _, ...employeeWithoutPassword } = req.session.employee;
    res.json(employeeWithoutPassword);
  });

  // Employee routes
  app.get("/api/employees", async (req, res) => {
    try {
      const employees = await storage.getAllEmployees();
      res.json(employees);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employees" });
    }
  });

  app.get("/api/employees/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const employee = await storage.getEmployee(id);
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employee" });
    }
  });

  app.get("/api/employees/by-employee-id/:employeeId", async (req, res) => {
    try {
      const employeeId = req.params.employeeId;
      const employee = await storage.getEmployeeByEmployeeId(employeeId);
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employee" });
    }
  });

  app.post("/api/employees", async (req, res) => {
    try {
      const validatedData = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(validatedData);
      res.status(201).json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create employee" });
    }
  });

  app.put("/api/employees/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertEmployeeSchema.partial().parse(req.body);
      const employee = await storage.updateEmployee(id, validatedData);
      res.json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update employee" });
    }
  });

  app.delete("/api/employees/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteEmployee(id);
      if (!success) {
        return res.status(404).json({ message: "Employee not found" });
      }
      res.json({ message: "Employee deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete employee" });
    }
  });

  // Attendance routes
  app.get("/api/attendance", async (req, res) => {
    try {
      const records = await storage.getAllAttendanceRecords();
      res.json(records);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch attendance records" });
    }
  });

  app.get("/api/attendance/today/:employeeId", async (req, res) => {
    try {
      const employeeId = parseInt(req.params.employeeId);
      const record = await storage.getTodayAttendanceRecord(employeeId);
      res.json(record);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch today's attendance record" });
    }
  });

  app.post("/api/attendance/clock-in", async (req, res) => {
    try {
      const { employeeId } = req.body;
      
      if (!employeeId) {
        return res.status(400).json({ message: "Employee ID is required" });
      }

      // Check if employee exists
      const employee = await storage.getEmployee(employeeId);
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }

      // Check if already clocked in today
      const existingRecord = await storage.getTodayAttendanceRecord(employeeId);
      if (existingRecord && existingRecord.clockIn) {
        return res.status(400).json({ message: "Already clocked in today" });
      }

      const now = new Date();
      const clockInTime = new Date(now);
      
      // Determine if late (assuming 9:00 AM is standard time)
      const standardTime = new Date(now);
      standardTime.setHours(9, 0, 0, 0);
      const isLate = clockInTime > standardTime;

      const attendanceData = {
        employeeId,
        date: now,
        clockIn: clockInTime,
        status: isLate ? "late" : "normal"
      };

      let record;
      if (existingRecord) {
        // Update existing record
        record = await storage.updateAttendanceRecord(existingRecord.id, attendanceData);
      } else {
        // Create new record
        record = await storage.createAttendanceRecord(attendanceData);
      }

      res.json(record);
    } catch (error) {
      res.status(500).json({ message: "Failed to clock in" });
    }
  });

  app.post("/api/attendance/clock-out", async (req, res) => {
    try {
      const { employeeId } = req.body;
      
      if (!employeeId) {
        return res.status(400).json({ message: "Employee ID is required" });
      }

      // Check if employee exists
      const employee = await storage.getEmployee(employeeId);
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }

      // Get today's record
      const existingRecord = await storage.getTodayAttendanceRecord(employeeId);
      if (!existingRecord || !existingRecord.clockIn) {
        return res.status(400).json({ message: "Must clock in first" });
      }

      if (existingRecord.clockOut) {
        return res.status(400).json({ message: "Already clocked out today" });
      }

      const now = new Date();
      const clockOutTime = new Date(now);
      
      // Calculate work hours in minutes
      const workHours = Math.floor((clockOutTime.getTime() - existingRecord.clockIn.getTime()) / (1000 * 60));

      const record = await storage.updateAttendanceRecord(existingRecord.id, {
        clockOut: clockOutTime,
        workHours
      });

      res.json(record);
    } catch (error) {
      res.status(500).json({ message: "Failed to clock out" });
    }
  });

  // Statistics route
  app.get("/api/stats/today", async (req, res) => {
    try {
      const stats = await storage.getTodayAttendanceStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

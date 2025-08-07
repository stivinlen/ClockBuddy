// Database configuration switcher for development/production
import { db as postgresDb } from './db';
import { db as sqliteDb, initializeSQLite } from './db-sqlite';
import { DatabaseStorage } from './storage';
import { SQLiteStorage } from './storage-sqlite';

// Environment check
const isDevelopment = process.env.NODE_ENV === 'development';
const useSQLite = isDevelopment && process.env.USE_SQLITE !== 'false';

// Export the appropriate database and storage based on environment
export let db: typeof postgresDb | typeof sqliteDb;
export let storage: DatabaseStorage | SQLiteStorage;

if (useSQLite) {
  console.log('🗃️  Using SQLite for local development');
  
  // Initialize SQLite database
  const initialized = initializeSQLite();
  if (!initialized) {
    console.error('Failed to initialize SQLite, falling back to PostgreSQL');
    db = postgresDb;
    storage = new DatabaseStorage();
  } else {
    db = sqliteDb;
    storage = new SQLiteStorage();
  }
} else {
  console.log('🐘 Using PostgreSQL database');
  db = postgresDb;
  storage = new DatabaseStorage();
}

// Seed sample data for SQLite in development
export async function seedSQLiteData() {
  if (useSQLite && storage instanceof SQLiteStorage) {
    try {
      // Check if data already exists
      const existingEmployees = await storage.getEmployees();
      if (existingEmployees.length === 0) {
        console.log('🌱 Seeding SQLite with sample data...');
        
        // Add sample employees
        const sampleEmployees = [
          { name: '张三', employeeId: 'EMP001', department: '技术部', position: '前端开发' },
          { name: '李四', employeeId: 'EMP002', department: '技术部', position: '后端开发' },
          { name: '王五', employeeId: 'EMP003', department: '人事部', position: '人事专员' },
          { name: '赵六', employeeId: 'EMP004', department: '财务部', position: '会计' },
          { name: '刘八', employeeId: 'EMP006', department: '技术部', position: '前端开发' },
        ];
        
        for (const emp of sampleEmployees) {
          await storage.createEmployee(emp);
        }
        
        console.log('✅ Sample data seeded successfully');
      }
    } catch (error) {
      console.error('Failed to seed SQLite data:', error);
    }
  }
}
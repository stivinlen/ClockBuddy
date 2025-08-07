import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from '@shared/schema-sqlite';
import path from 'path';

// Create SQLite database file in project root
const dbPath = path.join(process.cwd(), 'local-dev.db');
const sqlite = new Database(dbPath);

// Enable WAL mode for better performance
sqlite.pragma('journal_mode = WAL');

export const db = drizzle(sqlite, { schema });

// Auto-migrate on startup for development
export function initializeSQLite() {
  try {
    // Create tables if they don't exist
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS "sessions" (
        "sid" varchar PRIMARY KEY,
        "sess" text NOT NULL,
        "expire" datetime NOT NULL
      );
      
      CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "sessions" ("expire");
      
      CREATE TABLE IF NOT EXISTS "users" (
        "id" varchar PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        "email" varchar UNIQUE,
        "first_name" varchar,
        "last_name" varchar,
        "profile_image_url" varchar,
        "created_at" datetime DEFAULT CURRENT_TIMESTAMP,
        "updated_at" datetime DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS "employees" (
        "id" integer PRIMARY KEY AUTOINCREMENT,
        "name" varchar NOT NULL,
        "employee_id" varchar NOT NULL UNIQUE,
        "department" varchar NOT NULL,
        "position" varchar,
        "password" varchar DEFAULT '123456',
        "created_at" datetime DEFAULT CURRENT_TIMESTAMP,
        "updated_at" datetime DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS "attendance_records" (
        "id" integer PRIMARY KEY AUTOINCREMENT,
        "employee_id" integer NOT NULL,
        "date" date NOT NULL,
        "clock_in" datetime,
        "clock_out" datetime,
        "status" varchar DEFAULT 'normal',
        "work_hours" real,
        "created_at" datetime DEFAULT CURRENT_TIMESTAMP,
        "updated_at" datetime DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE,
        UNIQUE("employee_id", "date")
      );
    `);
    
    console.log('SQLite database initialized at:', dbPath);
    return true;
  } catch (error) {
    console.error('Failed to initialize SQLite:', error);
    return false;
  }
}

export { sqlite };
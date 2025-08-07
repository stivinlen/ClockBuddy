# Employee Attendance Management System

## Overview

This is a full-stack employee attendance management system built with a modern tech stack. The application provides both mobile and desktop interfaces for clocking in/out and administrative management of employees and attendance records.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with CSS variables for theming
- **UI Components**: Radix UI primitives with custom shadcn/ui components
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter (lightweight client-side routing)
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **Session Management**: Express sessions with PostgreSQL store
- **Validation**: Zod schemas shared between client and server

### Mobile-First Design
- **Responsive**: Automatic detection of mobile vs desktop with `useIsMobile` hook
- **Route Handling**: Different interfaces served based on device type
- **Touch-Friendly**: Mobile interface optimized for touch interactions

## Key Components

### Database Schema
- **Users**: Basic authentication (username/password)
- **Employees**: Core employee information (name, employee ID, department, position)
- **Attendance Records**: Clock in/out times, work hours, status tracking

### API Structure
- **RESTful Design**: Standard HTTP methods for CRUD operations
- **Employee Management**: Full CRUD for employee records
- **Attendance Tracking**: Clock in/out functionality with automatic calculations
- **Statistics**: Dashboard metrics for attendance overview

### Authentication & Authorization
- **Session-Based**: Express sessions stored in PostgreSQL
- **Simple Auth**: Username/password authentication for admin users
- **No Auth for Clock**: Mobile clocking interface doesn't require authentication

## Data Flow

1. **Mobile Clock Interface**: Employees select their profile and clock in/out
2. **Admin Dashboard**: Administrators manage employees and view attendance records
3. **Real-Time Updates**: TanStack Query handles automatic refetching and cache invalidation
4. **Database Persistence**: All data stored in PostgreSQL with Drizzle ORM handling queries

### Clock In/Out Process
1. Employee selects their profile from dropdown
2. System checks for existing attendance record for today
3. If no record exists, creates new record with clock-in time
4. If record exists without clock-out, updates with clock-out time and calculates hours
5. System automatically determines status (normal, late) based on clock-in time

## External Dependencies

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database
- **Connection Pooling**: Built-in connection management
- **WebSocket Support**: For real-time features

### UI Framework
- **Radix UI**: Accessible component primitives
- **Lucide Icons**: Consistent icon library
- **Embla Carousel**: For any carousel components

### Development Tools
- **Vite**: Fast development and build tool
- **TypeScript**: Type safety across the stack
- **ESBuild**: Fast bundling for production

## Deployment Strategy

### Build Process
1. **Frontend**: Vite builds optimized React bundle
2. **Backend**: ESBuild bundles server code with external packages
3. **Database**: Drizzle handles schema migrations

### Environment Requirements
- **DATABASE_URL**: PostgreSQL connection string (required)
- **NODE_ENV**: Environment setting (development/production)

### File Structure
- `client/`: React frontend application
- `server/`: Express backend API
- `shared/`: Common TypeScript types and schemas
- `migrations/`: Database migration files

### Production Considerations
- Static file serving handled by Express in production
- Vite dev server only runs in development
- Database migrations run via `npm run db:push`
- Error handling with proper HTTP status codes and logging

The application is designed to be easily deployable to platforms like Replit, with automatic environment detection and graceful fallbacks for missing features.

## Recent Changes

### August 7, 2025
- Added SQLite support as local development database option
- Created complete SQLite schema and database configuration system
- Implemented database abstraction layer for switching between PostgreSQL and SQLite
- Added automatic SQLite initialization and sample data seeding
- Installed sqlite3, better-sqlite3, and @types/better-sqlite3 packages
- Created dedicated SQLite schema file (shared/schema-sqlite.ts) with proper types
- Built SQLite storage implementation (server/storage-sqlite.ts) 
- Added unified database configuration (server/db-config.ts) for environment-based switching

### July 16, 2025
- Fixed React import error in admin.tsx by adding explicit React import
- Fixed TypeScript errors in storage.ts for database delete operations 
- Fixed SelectItem empty value error by using "all" as default value instead of empty string
- Added sample employee data for testing: 5 employees across different departments
- Successfully deployed and tested complete H5 attendance system with mobile and PC interfaces
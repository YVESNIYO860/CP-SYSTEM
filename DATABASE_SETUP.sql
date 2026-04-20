-- UR CLASS BOOKING SYSTEM - DATABASE INITIALIZATION SCRIPT
-- RUN THIS IN YOUR SUPABASE SQL EDITOR

-- 1. DROP EXISTING TABLES (IF ANY) TO ENSURE CLEAN SETUP
DROP TABLE IF EXISTS system_notifications;
DROP TABLE IF EXISTS system_logs;
DROP TABLE IF EXISTS booking_history;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS colleges;

-- 2. CREATE TABLES WITH CORRECT SCHEMA

-- Colleges Table
CREATE TABLE colleges (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    abbr TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Departments Table
CREATE TABLE departments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    college_id TEXT REFERENCES colleges(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Classes Table
CREATE TABLE classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    capacity INTEGER DEFAULT 0,
    year INTEGER DEFAULT 1,
    is_available BOOLEAN DEFAULT FALSE,
    is_occupied BOOLEAN DEFAULT FALSE,
    booked_by_id TEXT,
    owner_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users Table
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'CP',
    phone TEXT,
    whatsapp TEXT,
    reg_no TEXT,
    class_group TEXT,
    student_count INTEGER,
    bio TEXT,
    gender TEXT,
    nationality TEXT,
    year_of_study TEXT,
    avatar TEXT,
    linkedin TEXT,
    twitter TEXT,
    website TEXT,
    college TEXT,
    department TEXT,
    assigned_class_id TEXT REFERENCES classes(id) ON DELETE SET NULL,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Announcements Table
CREATE TABLE announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT,
    priority TEXT DEFAULT 'medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reports Table
CREATE TABLE reports (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Booking History Table
CREATE TABLE booking_history (
    id TEXT PRIMARY KEY,
    class_id TEXT,
    user_id TEXT,
    class_name TEXT,
    cp_name TEXT,
    date TEXT,
    start_time TEXT,
    end_time TEXT,
    booked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System Logs Table
CREATE TABLE system_logs (
    id TEXT PRIMARY KEY,
    type TEXT,
    "user" TEXT,
    role TEXT,
    details TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System Notifications Table
CREATE TABLE system_notifications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT,
    type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. DISABLE RLS TO ENSURE PERSISTENCE (OR ADD PUBLIC POLICIES)
ALTER TABLE colleges DISABLE ROW LEVEL SECURITY;
ALTER TABLE departments DISABLE ROW LEVEL SECURITY;
ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE announcements DISABLE ROW LEVEL SECURITY;
ALTER TABLE reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE booking_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE system_notifications DISABLE ROW LEVEL SECURITY;

-- 4. SEED THE MASTER SYSTEM BUILDER ACCOUNT
INSERT INTO users (id, name, email, password, role, is_verified)
VALUES (
    'builder_01', 
    'System Builder', 
    'yvesniyonkuru2022@gmail.com', 
    'UR-Master-2026', 
    'SYSTEM_BUILDER', 
    TRUE
) ON CONFLICT (email) DO UPDATE SET password = 'UR-Master-2026';

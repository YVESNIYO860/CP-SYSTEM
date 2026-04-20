-- SUPABASE DATABASE REPAIR SCRIPT
-- RUN THIS IN THE SUPABASE SQL EDITOR TO FIX 'SCHEMA CACHE' ERRORS

-- 1. ENSURE PUBLIC SCHEMA EXISTS
CREATE SCHEMA IF NOT EXISTS public;

-- 2. DROP TABLES TO RESOLVE CACHE CONFLICTS
DROP TABLE IF EXISTS public.system_notifications CASCADE;
DROP TABLE IF EXISTS public.system_logs CASCADE;
DROP TABLE IF EXISTS public.booking_history CASCADE;
DROP TABLE IF EXISTS public.reports CASCADE;
DROP TABLE IF EXISTS public.announcements CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.classes CASCADE;
DROP TABLE IF EXISTS public.departments CASCADE;
DROP TABLE IF EXISTS public.colleges CASCADE;

-- 3. RE-CREATE TABLES IN PUBLIC SCHEMA

CREATE TABLE public.colleges (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    abbr TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.departments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    college_id TEXT REFERENCES public.colleges(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.classes (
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

CREATE TABLE public.users (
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
    assigned_class_id TEXT REFERENCES public.classes(id) ON DELETE SET NULL,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT,
    priority TEXT DEFAULT 'medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.reports (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.booking_history (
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

CREATE TABLE public.system_logs (
    id TEXT PRIMARY KEY,
    type TEXT,
    "user" TEXT,
    role TEXT,
    details TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.system_notifications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT,
    type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. GRANT PERMISSIONS (ENSURE THE ANON KEY CAN ACCESS TABLES)
GRANT ALL ON TABLE public.colleges TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.departments TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.classes TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.users TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.announcements TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.reports TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.booking_history TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.system_logs TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.system_notifications TO anon, authenticated, service_role;

-- 5. DISABLE RLS FOR IMMEDIATE PERSISTENCE FIX
ALTER TABLE public.colleges DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_notifications DISABLE ROW LEVEL SECURITY;

-- 6. SEED MASTER ACCOUNT
INSERT INTO public.users (id, name, email, password, role, is_verified)
VALUES (
    'builder_01', 
    'System Builder', 
    'yvesniyonkuru2022@gmail.com', 
    'UR-Master-2026', 
    'SYSTEM_BUILDER', 
    TRUE
) ON CONFLICT (email) DO UPDATE SET password = 'UR-Master-2026';

-- 7. FORCE CACHE RELOAD
NOTIFY pgrst, 'reload schema';

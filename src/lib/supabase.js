import { createClient } from '@supabase/supabase-js';

let supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
let supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder';

// Failsafe: Prevent URL parsing crashes if the user hasn't replaced the placeholder text yet.
if (supabaseUrl === 'YOUR_SUPABASE_PROJECT_URL_HERE' || !supabaseUrl.startsWith('http')) {
  console.warn("⚠️ Supabase credentials are not set in .env.local file yet.");
  supabaseUrl = 'https://placeholder.supabase.co';
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


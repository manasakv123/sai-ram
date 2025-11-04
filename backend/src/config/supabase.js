import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://xnjqhzmmbaibzarnwukm.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhuanFoem1tYmFpYnphcm53dWttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwMDk5MjYsImV4cCI6MjA3NzU4NTkyNn0.NZsQLJnqQ8RJYya8NisljDcEIu5Vb2eFpv9RUv3IfD0';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Warning: SUPABASE_URL or SUPABASE_ANON_KEY not found in env. Using defaults (dev).');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Create an admin client using the service_role key when available.
// The service role key bypasses RLS and MUST be kept secret (do NOT commit it).
export const supabaseAdmin = supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey)
  : supabase; // fallback to anon (dev).

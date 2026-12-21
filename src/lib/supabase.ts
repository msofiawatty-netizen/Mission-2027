import { createClient } from '@supabase/supabase-js';

// These are the project's public connection details. Row Level Security protects
// private records; never put a service-role or secret key in this file.
const SUPABASE_URL = 'https://hrracjrtzcvqdwfaezil.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_I9PPZlga2Au7vONFot77IA_aflmAJeX';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});

export const AUTH_REDIRECT_URL = 'https://msofiawatty-netizen.github.io/Mission-2027/';

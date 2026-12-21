import { createClient } from '@supabase/supabase-js';

// The publishable key is designed for browser use. All private data is protected by RLS.
const supabaseUrl = 'https://hrracjrtzcvqdwfaezil.supabase.co';
const supabasePublishableKey = 'sb_publishable_I9PPZlga2Au7vONFot77IA_aflmAJeX';

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

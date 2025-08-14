// /utils/saveReflectionToSupabase.js
import { createClient } from '@supabase/supabase-js';

// Load from .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Initialize client
const supabase = createClient(supabaseUrl, supabaseKey);

// Confirm setup
console.log('[Supabase] URL:', supabaseUrl);
console.log('[Supabase] Key present:', !!supabaseKey);

export async function saveReflection(reflectionData) {
  console.log('[Supabase] >>> ENTERED saveReflection()');
  console.log('[Supabase] Payload:', reflectionData);

  const { data, error } = await supabase
    .from('resonance_entries')
    .insert([reflectionData]);

  if (error) {
    console.error('[Supabase] Failed to save reflection:', error.message, error.details);
  } else {
    console.log('[Supabase] Reflection saved:', data);
  }
}

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// If env vars are missing, supabase calls will gracefully fail
// instead of crashing the whole app on init
const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export async function saveScore(name, score) {
  if (!supabase) { console.warn('Supabase not configured — score not saved'); return; }
  const { error } = await supabase
    .from('scores')
    .insert({ name, score });
  if (error) throw error;
}

export async function getTopScores(limit = 10) {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('scores')
    .select('id, name, score, created_at')
    .order('score', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

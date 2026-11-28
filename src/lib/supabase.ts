import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fall back to a no-op surface so the prototype keeps working in environments
  // where the env vars are missing. Persistence will simply be skipped.
  console.warn('Supabase env vars missing — complaints will not be persisted.');
}

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export type IssueType =
  | 'garbage'
  | 'water'
  | 'roads'
  | 'drainage'
  | 'streetlight'
  | 'other';

export interface ComplaintRecord {
  id: string;
  language: string;
  issue_type: IssueType;
  raw_transcript: string;
  summary: string;
  draft: string;
  locality: string | null;
  landmark: string | null;
  duration: string | null;
  scope: string | null;
  extra_details: string | null;
  created_at: string;
}

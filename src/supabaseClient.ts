import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://cgwzuyyrqffouwbfldfo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnd3p1eXlycWZmb3V3YmZsZGZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NzgwNzgsImV4cCI6MjA3MzQ1NDA3OH0.ngsBaHW1BpGgaV0txNWXg_DQ5FNbRqhiy2ndt2TVfHE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

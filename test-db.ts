import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

let supabaseUrl = process.env.VITE_SUPABASE_URL || '';
let supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || supabaseUrl.includes('YOUR_PROJECT_ID') || supabaseUrl.includes('placeholder.supabase.co')) {
  supabaseUrl = 'https://zodknrlzctfrmqifoyvv.supabase.co';
  supabaseAnonKey = 'sb_publishable_oRGI9_wXuhbGxPWyKtH8Lg_S-w4fXhy';
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);
async function run() {
  const { data, error } = await supabase.from('profiles').select('*').limit(1);
  console.log("LEADS data fetched:", data);
  console.log("Error:", error);
}
run();


import { createClient } from '@supabase/supabase-js';

export let supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
export let supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'placeholder';

// Check if the URL is a placeholder
const isPlaceholderUrl = (url: string) => {
  return !url || 
         url.includes('YOUR_PROJECT_ID') || 
         url.includes('your_project_id') || 
         url.includes('placeholder.supabase.co');
};

const originalIsPlaceholder = isPlaceholderUrl(supabaseUrl);

if (originalIsPlaceholder) {
  supabaseUrl = 'https://zodknrlzctfrmqifoyvv.supabase.co';
  supabaseAnonKey = 'sb_publishable_oRGI9_wXuhbGxPWyKtH8Lg_S-w4fXhy';
}

export const isSupabasePlaceholder = isPlaceholderUrl(supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const BUCKET_NAME = 'documents';


import { createClient } from '@supabase/supabase-js';

const url = 'https://zodknrlzctfrmqifoyvv.supabase.co';
const key = 'sb_publishable_oRGI9_wXuhbGxPWyKtH8Lg_S-w4fXhy';
const supabase = createClient(url, key);

async function run() {
  console.log("Testing insert/update with anon key...");
  
  // Try inserting a customer or lead or job
  const { data: leadData, error: leadError } = await supabase.from('leads').insert({
    first_name: 'Test',
    last_name: 'User',
    email: 'test@example.com',
    phone: '1234567890',
    address: '123 Main St',
    service_name: 'Test Service',
    status: 'New'
  }).select();

  console.log("Lead insert data:", leadData);
  console.log("Lead insert error:", leadError);
}

run();

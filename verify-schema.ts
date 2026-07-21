import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ override: true });

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://zodknrlzctfrmqifoyvv.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_oRGI9_wXuhbGxPWyKtH8Lg_S-w4fXhy';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const verifications = [
  {
    table: 'profiles',
    columns: ['id', 'email', 'full_name']
  },
  {
    table: 'customers',
    columns: ['id', 'user_id', 'first_name', 'last_name', 'phone', 'email', 'address']
  },
  {
    table: 'leads',
    columns: ['id', 'user_id', 'first_name', 'last_name', 'phone', 'email', 'address', 'service_name', 'source', 'priority', 'status']
  },
  {
    table: 'services',
    columns: ['id', 'user_id', 'service_name', 'default_price', 'description']
  },
  {
    table: 'estimates',
    columns: ['id', 'user_id', 'customer_id', 'lead_id', 'estimate_number', 'status', 'issue_date', 'total', 'notes']
  },
  {
    table: 'estimate_items',
    columns: ['id', 'estimate_id', 'service_name', 'description', 'quantity', 'unit_price', 'line_total']
  },
  {
    table: 'jobs',
    columns: ['id', 'user_id', 'customer_id', 'estimate_id', 'job_number', 'status', 'scheduled_date', 'address', 'notes']
  },
  {
    table: 'invoices',
    columns: ['id', 'user_id', 'customer_id', 'job_id', 'invoice_number', 'status', 'total', 'notes']
  },
  {
    table: 'invoice_items',
    columns: ['id', 'invoice_id', 'description', 'quantity', 'unit_price', 'line_total']
  },
  {
    table: 'documents',
    columns: ['id', 'customer_id', 'job_id', 'invoice_id', 'file_name', 'original_name', 'storage_path', 'file_url', 'file_size', 'mime_type', 'category', 'notes', 'created_at']
  },
  {
    table: 'business_settings',
    columns: ['id', 'user_id', 'company_name', 'business_hours', 'enable_tax', 'tax_rate']
  }
];

async function runVerification() {
  console.log("Starting ServiceFlow DB Schema Verification...");
  console.log("Supabase URL:", supabaseUrl);
  console.log("-----------------------------------------");

  let hasErrors = false;

  for (const v of verifications) {
    // Select specific columns to verify they exist
    const columnStr = v.columns.join(', ');
    const { data, error } = await supabase.from(v.table).select(columnStr).limit(1);

    if (error) {
      console.log(`❌ Table "${v.table}": ERROR checking columns (${columnStr}). Message: ${error.message} (code: ${error.code})`);
      hasErrors = true;
    } else {
      console.log(`✅ Table "${v.table}": Columns verified successfully! (${v.columns.length} columns verified)`);
    }
  }

  console.log("-----------------------------------------");
  if (hasErrors) {
    console.log("⚠️ Verification completed with errors. Please ensure all tables and columns match the schema.");
    process.exit(1);
  } else {
    console.log("🎉 All tables and columns are 100% correct and verified against the Supabase database!");
    process.exit(0);
  }
}

runVerification();

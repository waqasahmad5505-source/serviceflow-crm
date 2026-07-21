-- ==========================================
-- SERVICEFLOW CRM DATABASE SCHEMA
-- ==========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------
-- 1. PROFILES TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  business_name TEXT,
  email TEXT,
  phone TEXT,
  company_info TEXT,
  role TEXT DEFAULT 'user'::text,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- ------------------------------------------
-- 2. CUSTOMERS TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  name TEXT, -- Combined full name
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  total_revenue NUMERIC DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own customers" ON public.customers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own customers" ON public.customers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own customers" ON public.customers
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own customers" ON public.customers
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 3. LEADS TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  service_name TEXT, -- Maps to serviceType
  source TEXT, -- Maps to leadSource
  priority TEXT DEFAULT 'Normal'::text,
  estimated_value NUMERIC,
  notes TEXT,
  status TEXT DEFAULT 'New'::text,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Leads
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own leads" ON public.leads
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own leads" ON public.leads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own leads" ON public.leads
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own leads" ON public.leads
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 4. SERVICES TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  default_price NUMERIC DEFAULT 0,
  description TEXT,
  status TEXT DEFAULT 'Active'::text,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Services
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own services" ON public.services
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own services" ON public.services
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own services" ON public.services
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own services" ON public.services
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 5. ESTIMATES TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  estimate_number TEXT NOT NULL,
  status TEXT DEFAULT 'Draft'::text,
  issue_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  expiry_date TIMESTAMP WITH TIME ZONE,
  service_name TEXT, -- Combined services string
  subtotal NUMERIC DEFAULT 0,
  discount NUMERIC DEFAULT 0,
  tax NUMERIC DEFAULT 0,
  total NUMERIC DEFAULT 0,
  notes TEXT,
  internal_notes TEXT,
  ai_metadata JSONB, -- Stores the rich AI quote analysis
  job_id UUID, -- Back-reference to the Job if converted
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Estimates
ALTER TABLE public.estimates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own estimates" ON public.estimates
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own estimates" ON public.estimates
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own estimates" ON public.estimates
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own estimates" ON public.estimates
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 6. ESTIMATE ITEMS TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.estimate_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_id UUID REFERENCES public.estimates(id) ON DELETE CASCADE,
  service_name TEXT,
  description TEXT,
  quantity NUMERIC DEFAULT 1,
  unit_price NUMERIC DEFAULT 0,
  line_total NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Estimate Items
ALTER TABLE public.estimate_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own estimate items" ON public.estimate_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.estimates e 
      WHERE e.id = estimate_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own estimate items" ON public.estimate_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.estimates e 
      WHERE e.id = estimate_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own estimate items" ON public.estimate_items
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.estimates e 
      WHERE e.id = estimate_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own estimate items" ON public.estimate_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.estimates e 
      WHERE e.id = estimate_id AND e.user_id = auth.uid()
    )
  );

-- ------------------------------------------
-- 7. JOBS TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  estimate_id UUID REFERENCES public.estimates(id) ON DELETE SET NULL,
  job_number TEXT NOT NULL,
  service_name TEXT,
  status TEXT DEFAULT 'Scheduled'::text,
  scheduled_date TEXT, -- Store raw date string
  arrival_time TEXT,
  completed_at TIMESTAMP WITH TIME ZONE,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  notes TEXT,
  internal_notes TEXT,
  activities JSONB, -- Stores activities history log
  progress_notes JSONB, -- Stores progress notes log
  completion_details JSONB, -- Stores complete checklist / signature / photos details
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Circular Reference Back-Reference constraint on public.estimates
ALTER TABLE public.estimates 
  ADD CONSTRAINT fk_estimates_job_id 
  FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE SET NULL;

-- Enable RLS for Jobs
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own jobs" ON public.jobs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own jobs" ON public.jobs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own jobs" ON public.jobs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own jobs" ON public.jobs
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 8. INVOICES TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  estimate_id UUID REFERENCES public.estimates(id) ON DELETE SET NULL,
  invoice_number TEXT NOT NULL,
  status TEXT DEFAULT 'Draft'::text,
  issue_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  due_date TIMESTAMP WITH TIME ZONE,
  subtotal NUMERIC DEFAULT 0,
  discount NUMERIC DEFAULT 0,
  tax NUMERIC DEFAULT 0,
  total NUMERIC DEFAULT 0,
  amount NUMERIC DEFAULT 0, -- backward compatibility
  notes TEXT,
  payment_method TEXT,
  internal_notes TEXT,
  customer_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Invoices
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own invoices" ON public.invoices
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own invoices" ON public.invoices
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own invoices" ON public.invoices
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoices" ON public.invoices
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 9. INVOICE ITEMS TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES public.invoices(id) ON DELETE CASCADE,
  description TEXT,
  quantity NUMERIC DEFAULT 1,
  unit_price NUMERIC DEFAULT 0,
  amount NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Invoice Items
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own invoice items" ON public.invoice_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own invoice items" ON public.invoice_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own invoice items" ON public.invoice_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoice items" ON public.invoice_items
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 10. DOCUMENTS TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  estimate_id UUID REFERENCES public.estimates(id) ON DELETE CASCADE,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES public.invoices(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  original_name TEXT,
  storage_path TEXT NOT NULL,
  file_url TEXT,
  file_size NUMERIC,
  mime_type TEXT,
  category TEXT DEFAULT 'Other Files'::text,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Documents
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own documents" ON public.documents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents" ON public.documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents" ON public.documents
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents" ON public.documents
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 11. BUSINESS SETTINGS TABLE
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.business_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  company_name TEXT,
  owner_name TEXT,
  logo_url TEXT,
  business_email TEXT,
  business_phone TEXT,
  website TEXT,
  street_address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT,
  business_license TEXT,
  tax_id TEXT,
  primary_color TEXT,
  invoice_footer_text TEXT,
  estimate_footer_text TEXT,
  company_slogan TEXT,
  invoice_prefix TEXT,
  starting_invoice_number INT DEFAULT 1001,
  estimate_prefix TEXT,
  job_prefix TEXT,
  enable_tax BOOLEAN DEFAULT TRUE,
  tax_rate NUMERIC DEFAULT 0,
  tax_name TEXT,
  currency TEXT DEFAULT 'USD'::text,
  currency_symbol TEXT DEFAULT '$'::text,
  decimal_format TEXT DEFAULT '.'::text,
  thousands_separator TEXT DEFAULT ','::text,
  timezone TEXT DEFAULT 'UTC'::text,
  date_format TEXT DEFAULT 'MM/DD/YYYY'::text,
  time_format TEXT DEFAULT '12h'::text,
  business_hours JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Business Settings
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own business settings" ON public.business_settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own business settings" ON public.business_settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own business settings" ON public.business_settings
  FOR UPDATE USING (auth.uid() = user_id);

-- ------------------------------------------
-- 12. TRIGGERS & FUNCTIONS FOR USER INITIALIZATION
-- ------------------------------------------

-- Trigger Function to automate User Profile & Business Settings initialization
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Insert into Profiles
  INSERT INTO public.profiles (id, user_id, email, full_name, role)
  VALUES (
    new.id,
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    'user'
  ) ON CONFLICT (id) DO NOTHING;
  
  -- Insert default Business Settings
  INSERT INTO public.business_settings (user_id, company_name, owner_name, business_email, business_phone)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'business_name', 'My ServiceFlow CRM'),
    COALESCE(new.raw_user_meta_data->>'full_name', 'Owner'),
    new.email,
    ''
  ) ON CONFLICT (user_id) DO NOTHING;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create user registration trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------
-- 13. INDEXES FOR PERFORMANCE OPTIMIZATION
-- ------------------------------------------
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON public.customers(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON public.leads(user_id);
CREATE INDEX IF NOT EXISTS idx_services_user_id ON public.services(user_id);
CREATE INDEX IF NOT EXISTS idx_estimates_user_id ON public.estimates(user_id);
CREATE INDEX IF NOT EXISTS idx_estimates_customer_id ON public.estimates(customer_id);
CREATE INDEX IF NOT EXISTS idx_estimates_lead_id ON public.estimates(lead_id);
CREATE INDEX IF NOT EXISTS idx_estimate_items_estimate_id ON public.estimate_items(estimate_id);
CREATE INDEX IF NOT EXISTS idx_jobs_user_id ON public.jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_customer_id ON public.jobs(customer_id);
CREATE INDEX IF NOT EXISTS idx_jobs_estimate_id ON public.jobs(estimate_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON public.invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_customer_id ON public.invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_job_id ON public.invoices(job_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON public.invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_customer_id ON public.documents(customer_id);

-- ------------------------------------------
-- 14. STORAGE BUCKET CONFIGURATION
-- ------------------------------------------
-- Creates 'documents' bucket inside Storage schema if missing
INSERT INTO storage.buckets (id, name, public) 
VALUES ('documents', 'documents', true) 
ON CONFLICT (id) DO NOTHING;

-- Storage policies for the "documents" bucket to allow safe user folder scoped uploads
DROP POLICY IF EXISTS "Give users access to their own folder inside documents bucket" ON storage.objects;
CREATE POLICY "Give users access to their own folder inside documents bucket" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================
-- 15. SERVICES TABLE EXTENSIONS & NEW WHITE-LABEL SAAS TABLES
-- ============================================================

-- Alter public.services to add new CRM fields safely
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS short_description TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS full_description TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS featured_image TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS gallery_images JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS icon TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS color TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS pricing_type TEXT DEFAULT 'Fixed Price';
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS price NUMERIC DEFAULT 0;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS duration NUMERIC; -- in minutes
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS buffer_time NUMERIC; -- in minutes
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS taxable BOOLEAN DEFAULT TRUE;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'public'; -- 'public', 'private', 'draft'
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS featured_service BOOLEAN DEFAULT FALSE;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS popular_badge BOOLEAN DEFAULT FALSE;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS booking_enabled BOOLEAN DEFAULT TRUE;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS require_approval BOOLEAN DEFAULT TRUE;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS require_deposit BOOLEAN DEFAULT FALSE;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS before_after_images JSONB DEFAULT '[]'::jsonb;

-- Allow public access to public services for the public website
DROP POLICY IF EXISTS "Allow public read access for public services" ON public.services;
CREATE POLICY "Allow public read access for public services" ON public.services
  FOR SELECT USING (visibility = 'public' OR auth.uid() = user_id);

-- ------------------------------------------------------------
-- 16. WEBSITE SETTINGS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  hero_title TEXT,
  hero_subtitle TEXT,
  hero_image TEXT,
  cta_button TEXT,
  about_description TEXT,
  about_image TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  contact_address TEXT,
  google_map TEXT,
  footer_copyright TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  seo_meta_title TEXT,
  seo_meta_description TEXT,
  seo_favicon TEXT,
  company_logo TEXT,
  company_name TEXT,
  primary_color TEXT DEFAULT '#4f46e5',
  secondary_color TEXT DEFAULT '#06b6d4',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for website_settings
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public select website_settings" ON public.website_settings;
CREATE POLICY "Public select website_settings" ON public.website_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert own website_settings" ON public.website_settings;
CREATE POLICY "Users can insert own website_settings" ON public.website_settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own website_settings" ON public.website_settings;
CREATE POLICY "Users can update own website_settings" ON public.website_settings
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own website_settings" ON public.website_settings;
CREATE POLICY "Users can delete own website_settings" ON public.website_settings
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 17. TESTIMONIALS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  role TEXT,
  text TEXT NOT NULL,
  rating INT DEFAULT 5,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for testimonials
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public select testimonials" ON public.testimonials;
CREATE POLICY "Public select testimonials" ON public.testimonials
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert own testimonials" ON public.testimonials;
CREATE POLICY "Users can insert own testimonials" ON public.testimonials
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own testimonials" ON public.testimonials;
CREATE POLICY "Users can update own testimonials" ON public.testimonials
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own testimonials" ON public.testimonials;
CREATE POLICY "Users can delete own testimonials" ON public.testimonials
  FOR DELETE USING (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 18. GALLERY IMAGES TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  title TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for gallery_images
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public select gallery_images" ON public.gallery_images;
CREATE POLICY "Public select gallery_images" ON public.gallery_images
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert own gallery_images" ON public.gallery_images;
CREATE POLICY "Users can insert own gallery_images" ON public.gallery_images
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own gallery_images" ON public.gallery_images;
CREATE POLICY "Users can update own gallery_images" ON public.gallery_images
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own gallery_images" ON public.gallery_images;
CREATE POLICY "Users can delete own gallery_images" ON public.gallery_images
  FOR DELETE USING (auth.uid() = user_id);

-- Indexes for the new tables
CREATE INDEX IF NOT EXISTS idx_website_settings_user_id ON public.website_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_testimonials_user_id ON public.testimonials(user_id);
CREATE INDEX IF NOT EXISTS idx_gallery_images_user_id ON public.gallery_images(user_id);


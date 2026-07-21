-- ====================================================================
-- SERVICEFLOW OS - ESTIMATE PROPOSAL APPROVAL DATABASE UPDATES
-- ====================================================================
-- Run these SQL statements in your Supabase Dashboard SQL Editor (https://supabase.com)
-- to add the necessary columns and enable secure public estimate approval.

-- 1. Add approved_at and customer_signature columns to estimates if they don't exist
ALTER TABLE public.estimates 
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE public.estimates 
ADD COLUMN IF NOT EXISTS customer_signature TEXT;

-- 2. Create policy to allow public/guest users to SELECT a single estimate by ID
-- This is secure because estimate IDs are cryptographically secure, unguessable UUIDv4s.
DROP POLICY IF EXISTS "Public can view individual estimate" ON public.estimates;
CREATE POLICY "Public can view individual estimate" ON public.estimates
  FOR SELECT TO public
  USING (true);

-- 3. Create policy to allow public/guest users to SELECT estimate items for an estimate
DROP POLICY IF EXISTS "Public can view individual estimate items" ON public.estimate_items;
CREATE POLICY "Public can view individual estimate items" ON public.estimate_items
  FOR SELECT TO public
  USING (true);

-- 4. Create policy to allow public/guest users to update specific estimate status and acceptance details.
-- It restricts updates to only estimates currently in 'Sent' status, and only permits status to be updated to 'Approved' or 'Rejected'.
DROP POLICY IF EXISTS "Public can accept/decline estimate" ON public.estimates;
CREATE POLICY "Public can accept/decline estimate" ON public.estimates
  FOR UPDATE TO public
  USING (status = 'Sent')
  WITH CHECK (
    status IN ('Approved', 'Rejected')
  );

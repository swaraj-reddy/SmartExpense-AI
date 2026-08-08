-- Add monthly_budget to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS monthly_budget NUMERIC(12, 2);

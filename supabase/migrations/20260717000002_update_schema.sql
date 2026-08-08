-- Alter public.receipts table to match application code
ALTER TABLE public.receipts 
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' CHECK (status IN ('processed', 'pending', 'failed')) NOT NULL,
    ALTER COLUMN merchant SET DEFAULT 'Processing...',
    ALTER COLUMN receipt_date SET DEFAULT CURRENT_DATE,
    ALTER COLUMN total_amount SET DEFAULT 0.00,
    ALTER COLUMN category SET DEFAULT 'other',
    ALTER COLUMN payment_method SET DEFAULT 'Unknown';

-- Ensure RLS is still enabled
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

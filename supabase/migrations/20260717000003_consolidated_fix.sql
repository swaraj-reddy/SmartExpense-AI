-- =============================================================================
-- SmartExpense AI — Consolidated Migration
-- Run this entire script in the Supabase Dashboard SQL Editor:
--   https://supabase.com/dashboard/project/_/sql/new
--
-- This replaces migrations 000000, 000001, 000002 with a single correct script.
-- It is idempotent — safe to run multiple times.
-- =============================================================================


-- ─────────────────────────────────────────────────────────────
-- 1. PROFILES TABLE
--    References auth.users directly (not a circular dependency)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
    id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name   TEXT,
    email       TEXT,
    avatar_url  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop and recreate so this script is idempotent
DROP POLICY IF EXISTS "profiles_select"   ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert"   ON public.profiles;
DROP POLICY IF EXISTS "profiles_update"   ON public.profiles;

-- Old policy names (from migration 000000) — drop these too
DROP POLICY IF EXISTS "Users can view their own profile"   ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "profiles_select" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_insert" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);


-- ─────────────────────────────────────────────────────────────
-- 2. AUTO-CREATE PROFILE ON SIGN UP TRIGGER
--    Handles both email and OAuth (Google) sign ups
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, avatar_url)
    VALUES (
        new.id,
        COALESCE(
            new.raw_user_meta_data->>'full_name',
            new.raw_user_meta_data->>'name',
            split_part(new.email, '@', 1)   -- fallback: use email prefix
        ),
        new.email,
        new.raw_user_meta_data->>'avatar_url'
    )
    ON CONFLICT (id) DO NOTHING;            -- safe to re-run
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ─────────────────────────────────────────────────────────────
-- 3. RECEIPTS TABLE
--    KEY FIX: user_id references auth.users(id) — NOT profiles(id)
--    This prevents FK violations when the profile trigger hasn't fired.
--    Also adds status column matching the frontend Receipt type.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.receipts (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    merchant        TEXT        NOT NULL DEFAULT 'Processing...',
    receipt_date    DATE        NOT NULL DEFAULT CURRENT_DATE,
    total_amount    NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    tax_amount      NUMERIC(12, 2) DEFAULT 0.00,
    currency        TEXT        NOT NULL DEFAULT 'USD',
    category        TEXT        NOT NULL DEFAULT 'other',
    payment_method  TEXT        NOT NULL DEFAULT 'Unknown',
    image_url       TEXT,
    ai_summary      TEXT,
    status          TEXT        NOT NULL DEFAULT 'pending'
                                CHECK (status IN ('processed', 'pending', 'failed')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add status column if the table already existed without it
ALTER TABLE public.receipts ADD COLUMN IF NOT EXISTS
    status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('processed', 'pending', 'failed'));

-- Add default values on existing columns in case table was created without them
ALTER TABLE public.receipts ALTER COLUMN merchant       SET DEFAULT 'Processing...';
ALTER TABLE public.receipts ALTER COLUMN receipt_date   SET DEFAULT CURRENT_DATE;
ALTER TABLE public.receipts ALTER COLUMN total_amount   SET DEFAULT 0.00;
ALTER TABLE public.receipts ALTER COLUMN category       SET DEFAULT 'other';
ALTER TABLE public.receipts ALTER COLUMN payment_method SET DEFAULT 'Unknown';
ALTER TABLE public.receipts ALTER COLUMN currency       SET DEFAULT 'USD';

-- Index for fast per-user queries
CREATE INDEX IF NOT EXISTS receipts_user_id_idx
    ON public.receipts (user_id);

CREATE INDEX IF NOT EXISTS receipts_created_at_idx
    ON public.receipts (created_at DESC);

ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

-- Drop old and new policy names so we can recreate cleanly
DROP POLICY IF EXISTS "receipts_select"                 ON public.receipts;
DROP POLICY IF EXISTS "receipts_insert"                 ON public.receipts;
DROP POLICY IF EXISTS "receipts_update"                 ON public.receipts;
DROP POLICY IF EXISTS "receipts_delete"                 ON public.receipts;
DROP POLICY IF EXISTS "Users can view their own receipts"   ON public.receipts;
DROP POLICY IF EXISTS "Users can insert their own receipts" ON public.receipts;
DROP POLICY IF EXISTS "Users can update their own receipts" ON public.receipts;
DROP POLICY IF EXISTS "Users can delete their own receipts" ON public.receipts;

CREATE POLICY "receipts_select" ON public.receipts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "receipts_insert" ON public.receipts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "receipts_update" ON public.receipts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "receipts_delete" ON public.receipts
    FOR DELETE USING (auth.uid() = user_id);


-- ─────────────────────────────────────────────────────────────
-- 4. RECEIPT ITEMS TABLE
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.receipt_items (
    id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_id  UUID    NOT NULL REFERENCES public.receipts(id) ON DELETE CASCADE,
    item_name   TEXT    NOT NULL,
    quantity    INTEGER NOT NULL DEFAULT 1,
    unit_price  NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    category    TEXT
);

ALTER TABLE public.receipt_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "receipt_items_select" ON public.receipt_items;
DROP POLICY IF EXISTS "receipt_items_insert" ON public.receipt_items;
DROP POLICY IF EXISTS "receipt_items_update" ON public.receipt_items;
DROP POLICY IF EXISTS "receipt_items_delete" ON public.receipt_items;
DROP POLICY IF EXISTS "Users can view their own receipt items"   ON public.receipt_items;
DROP POLICY IF EXISTS "Users can insert their own receipt items" ON public.receipt_items;
DROP POLICY IF EXISTS "Users can update their own receipt items" ON public.receipt_items;
DROP POLICY IF EXISTS "Users can delete their own receipt items" ON public.receipt_items;

CREATE POLICY "receipt_items_select" ON public.receipt_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.receipts r
            WHERE r.id = receipt_id AND r.user_id = auth.uid()
        )
    );

CREATE POLICY "receipt_items_insert" ON public.receipt_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.receipts r
            WHERE r.id = receipt_id AND r.user_id = auth.uid()
        )
    );

CREATE POLICY "receipt_items_update" ON public.receipt_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.receipts r
            WHERE r.id = receipt_id AND r.user_id = auth.uid()
        )
    );

CREATE POLICY "receipt_items_delete" ON public.receipt_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.receipts r
            WHERE r.id = receipt_id AND r.user_id = auth.uid()
        )
    );


-- ─────────────────────────────────────────────────────────────
-- 5. BUDGETS TABLE
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.budgets (
    id              UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category        TEXT    NOT NULL,
    monthly_limit   NUMERIC(12, 2) NOT NULL,
    current_spent   NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    UNIQUE (user_id, category)
);

ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "budgets_select" ON public.budgets;
DROP POLICY IF EXISTS "budgets_insert" ON public.budgets;
DROP POLICY IF EXISTS "budgets_update" ON public.budgets;
DROP POLICY IF EXISTS "budgets_delete" ON public.budgets;
DROP POLICY IF EXISTS "Users can view their own budgets"  ON public.budgets;
DROP POLICY IF EXISTS "Users can insert their own budgets" ON public.budgets;
DROP POLICY IF EXISTS "Users can update their own budgets" ON public.budgets;
DROP POLICY IF EXISTS "Users can delete their own budgets" ON public.budgets;

CREATE POLICY "budgets_select" ON public.budgets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "budgets_insert" ON public.budgets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "budgets_update" ON public.budgets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "budgets_delete" ON public.budgets FOR DELETE USING (auth.uid() = user_id);


-- ─────────────────────────────────────────────────────────────
-- 6. AI INSIGHTS TABLE
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.ai_insights (
    id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL,
    type        TEXT    NOT NULL,
    priority    TEXT    NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "insights_select" ON public.ai_insights;
DROP POLICY IF EXISTS "insights_insert" ON public.ai_insights;
DROP POLICY IF EXISTS "insights_delete" ON public.ai_insights;
DROP POLICY IF EXISTS "Users can view their own insights"  ON public.ai_insights;
DROP POLICY IF EXISTS "Users can insert their own insights" ON public.ai_insights;
DROP POLICY IF EXISTS "Users can delete their own insights" ON public.ai_insights;

CREATE POLICY "insights_select" ON public.ai_insights FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insights_insert" ON public.ai_insights FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "insights_delete" ON public.ai_insights FOR DELETE USING (auth.uid() = user_id);


-- ─────────────────────────────────────────────────────────────
-- 7. CHAT HISTORY TABLE
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.chat_history (
    id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role        TEXT    NOT NULL CHECK (role IN ('user', 'assistant')),
    message     TEXT    NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "chat_select" ON public.chat_history;
DROP POLICY IF EXISTS "chat_insert" ON public.chat_history;
DROP POLICY IF EXISTS "chat_delete" ON public.chat_history;
DROP POLICY IF EXISTS "Users can view their own chat history"  ON public.chat_history;
DROP POLICY IF EXISTS "Users can insert their own chat history" ON public.chat_history;
DROP POLICY IF EXISTS "Users can delete their own chat history" ON public.chat_history;

CREATE POLICY "chat_select" ON public.chat_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "chat_insert" ON public.chat_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "chat_delete" ON public.chat_history FOR DELETE USING (auth.uid() = user_id);


-- ─────────────────────────────────────────────────────────────
-- 8. STORAGE BUCKET
--    public = true so getPublicUrl() works for displaying images.
-- ─────────────────────────────────────────────────────────────
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES (
--     'receipts',
--     'receipts',
--     true,
--     5242880,  -- 5 MB in bytes
--     ARRAY['image/jpeg', 'image/png', 'image/webp']
-- )
-- ON CONFLICT (id) DO UPDATE SET
--     public             = true,
--     file_size_limit    = 5242880,
--     allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];


-- -- ─────────────────────────────────────────────────────────────
-- -- 9. STORAGE RLS POLICIES
-- --
-- --    ROOT CAUSE OF THE ERROR:
-- --    The previous policy used storage.foldername(name)[1] which is
-- --    PostgreSQL 1-indexed. However, storage.foldername may not exist
-- --    or behave unexpectedly. We use string_to_array(name, '/')[1]
-- --    which is standard PostgreSQL and reliably extracts the first
-- --    path component (the user UUID folder).
-- --
-- --    File path structure: {user_id}/{timestamp}-{random}.{ext}
-- --    Example:             "abc123.../1737123456789-xyz.jpg"
-- --    string_to_array(..., '/')[1] = "abc123..."  = auth.uid()::text  ✓
-- -- ─────────────────────────────────────────────────────────────
-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- -- Drop all old policy names from migration 000001
-- DROP POLICY IF EXISTS "Users can upload receipt images"         ON storage.objects;
-- DROP POLICY IF EXISTS "Users can view their own receipt images" ON storage.objects;
-- DROP POLICY IF EXISTS "Users can update their own receipt images" ON storage.objects;
-- DROP POLICY IF EXISTS "Users can delete their own receipt images" ON storage.objects;

-- -- Drop new canonical names in case this script is re-run
-- DROP POLICY IF EXISTS "storage_receipts_insert" ON storage.objects;
-- DROP POLICY IF EXISTS "storage_receipts_select" ON storage.objects;
-- DROP POLICY IF EXISTS "storage_receipts_update" ON storage.objects;
-- DROP POLICY IF EXISTS "storage_receipts_delete" ON storage.objects;

-- CREATE POLICY "storage_receipts_insert" ON storage.objects
--     FOR INSERT TO authenticated
--     WITH CHECK (
--         bucket_id = 'receipts'
--         AND (string_to_array(name, '/'))[1] = auth.uid()::text
--     );

-- CREATE POLICY "storage_receipts_select" ON storage.objects
--     FOR SELECT TO authenticated
--     USING (
--         bucket_id = 'receipts'
--         AND (string_to_array(name, '/'))[1] = auth.uid()::text
--     );

-- -- Also allow public/anon reads so getPublicUrl() images render in <img> tags
-- CREATE POLICY "storage_receipts_public_read" ON storage.objects
--     FOR SELECT TO anon
--     USING (bucket_id = 'receipts');

-- CREATE POLICY "storage_receipts_update" ON storage.objects
--     FOR UPDATE TO authenticated
--     USING (
--         bucket_id = 'receipts'
--         AND (string_to_array(name, '/'))[1] = auth.uid()::text
--     );

-- CREATE POLICY "storage_receipts_delete" ON storage.objects
--     FOR DELETE TO authenticated
--     USING (
--         bucket_id = 'receipts'
--         AND (string_to_array(name, '/'))[1] = auth.uid()::text
--     );

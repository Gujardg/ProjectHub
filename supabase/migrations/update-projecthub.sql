-- ============================================================================
-- PROJECTHUB - Incremental Update Migration
-- Run this in Supabase SQL Editor on your EXISTING ProjectHub database.
-- Safe to run multiple times (idempotent).
-- ============================================================================

-- 1. Set Official Contact Email & Phone Number in site_content
INSERT INTO public.site_content (key, value, updated_at)
VALUES
  ('official_email', 'projecthub034@gmail.com', NOW()),
  ('contact_number', '+91 99603 79102', NOW())
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = NOW();

-- 2. Remove IoT category definition (does not delete user accounts or unrelated projects)
DELETE FROM public.project_categories
WHERE name = 'IoT Development';

-- Re-index remaining category display orders cleanly
UPDATE public.project_categories SET display_order = 9  WHERE name = 'Cybersecurity';
UPDATE public.project_categories SET display_order = 10 WHERE name = 'Database Projects';
UPDATE public.project_categories SET display_order = 11 WHERE name = 'Cloud Computing';

-- 3. Update handle_new_user() trigger to support Google OAuth metadata
--    (Google OAuth provides `name` / `avatar_url` / `picture` in raw_user_meta_data)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  meta JSONB;
BEGIN
  meta := COALESCE(NEW.raw_user_meta_data, '{}'::JSONB);

  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    mobile,
    profile_photo,
    age,
    education,
    college_name,
    branch,
    academic_year,
    city,
    role
  )
  VALUES (
    NEW.id,
    COALESCE(NULLIF(meta->>'full_name', ''), NULLIF(meta->>'name', ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    NULLIF(meta->>'mobile', ''),
    COALESCE(NULLIF(meta->>'profile_photo', ''), NULLIF(meta->>'avatar_url', ''), NULLIF(meta->>'picture', '')),
    CASE WHEN (meta->>'age') ~ '^[0-9]+$' THEN (meta->>'age')::INTEGER ELSE NULL END,
    NULLIF(meta->>'education', ''),
    NULLIF(meta->>'college_name', ''),
    NULLIF(meta->>'branch', ''),
    NULLIF(meta->>'academic_year', ''),
    NULLIF(meta->>'city', ''),
    'student'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

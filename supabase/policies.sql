-- ============================================================================
-- PROJECTHUB - Row Level Security (RLS) Policies & Access Control
-- Run this file AFTER schema.sql in the Supabase SQL Editor
-- ============================================================================

-- Helper function to check whether current authenticated user is an Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND account_status = 'active'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 1. PROFILES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Students can view own profile" ON public.profiles;
CREATE POLICY "Students can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Students can insert own profile" ON public.profiles;
CREATE POLICY "Students can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id AND role = 'student');

DROP POLICY IF EXISTS "Students can update own profile without escalating role" ON public.profiles;
CREATE POLICY "Students can update own profile without escalating role"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() = id
      AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
      AND account_status = (SELECT account_status FROM public.profiles WHERE id = auth.uid())
    )
  );

-- ============================================================================
-- 2. PROJECTS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage projects" ON public.projects;
CREATE POLICY "Admins can manage projects"
  ON public.projects FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 3. WISHLIST POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Students manage own wishlist" ON public.wishlist;
CREATE POLICY "Students manage own wishlist"
  ON public.wishlist FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- 4. ORDERS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Students view own orders" ON public.orders;
CREATE POLICY "Students view own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
CREATE POLICY "Admins manage orders"
  ON public.orders FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Note: Orders and paid status are created/updated by Edge Functions using service_role

-- ============================================================================
-- 5. CUSTOM REQUESTS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Students view own custom requests" ON public.custom_requests;
CREATE POLICY "Students view own custom requests"
  ON public.custom_requests FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Students insert own custom requests" ON public.custom_requests;
CREATE POLICY "Students insert own custom requests"
  ON public.custom_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Students can accept or reject quotation on own request" ON public.custom_requests;
CREATE POLICY "Students can accept or reject quotation on own request"
  ON public.custom_requests FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() = user_id
      AND approval_status IN ('pending', 'accepted', 'rejected')
      AND user_id = (SELECT cr.user_id FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND request_code = (SELECT cr.request_code FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND payment_status = (SELECT cr.payment_status FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND request_status = (SELECT cr.request_status FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND quotation IS NOT DISTINCT FROM (SELECT cr.quotation FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND admin_notes IS NOT DISTINCT FROM (SELECT cr.admin_notes FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND assigned_team_member IS NOT DISTINCT FROM (SELECT cr.assigned_team_member FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND delivery_source_path IS NOT DISTINCT FROM (SELECT cr.delivery_source_path FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND delivery_docs_path IS NOT DISTINCT FROM (SELECT cr.delivery_docs_path FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
      AND razorpay_order_id IS NOT DISTINCT FROM (SELECT cr.razorpay_order_id FROM public.custom_requests cr WHERE cr.id = custom_requests.id)
    )
  );

DROP POLICY IF EXISTS "Admins delete custom requests" ON public.custom_requests;
CREATE POLICY "Admins delete custom requests"
  ON public.custom_requests FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 6. PAYMENTS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Students view own payments" ON public.payments;
CREATE POLICY "Students view own payments"
  ON public.payments FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
CREATE POLICY "Admins manage payments"
  ON public.payments FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 7. CONTACT MESSAGES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins view and manage contact messages" ON public.contact_messages;
CREATE POLICY "Admins view and manage contact messages"
  ON public.contact_messages FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins update or delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins update or delete contact messages"
  ON public.contact_messages FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins delete contact messages"
  ON public.contact_messages FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 8. TEAM MEMBERS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Public view active team members" ON public.team_members;
CREATE POLICY "Public view active team members"
  ON public.team_members FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage team members" ON public.team_members;
CREATE POLICY "Admins manage team members"
  ON public.team_members FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 9. SERVICE REQUESTS, FAQS, CATEGORIES, SITE CONTENT POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Anyone can submit service requests" ON public.service_requests;
CREATE POLICY "Anyone can submit service requests"
  ON public.service_requests FOR INSERT
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users view own service requests" ON public.service_requests;
CREATE POLICY "Users view own service requests"
  ON public.service_requests FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage service requests" ON public.service_requests;
CREATE POLICY "Admins manage service requests"
  ON public.service_requests FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public view active FAQs" ON public.faqs;
CREATE POLICY "Public view active FAQs"
  ON public.faqs FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage FAQs" ON public.faqs;
CREATE POLICY "Admins manage FAQs"
  ON public.faqs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public view active categories" ON public.project_categories;
CREATE POLICY "Public view active categories"
  ON public.project_categories FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage categories" ON public.project_categories;
CREATE POLICY "Admins manage categories"
  ON public.project_categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public view site content" ON public.site_content;
CREATE POLICY "Public view site content"
  ON public.site_content FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins manage site content" ON public.site_content;
CREATE POLICY "Admins manage site content"
  ON public.site_content FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
CREATE POLICY "Public read avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Authenticated users upload own avatar" ON storage.objects;
CREATE POLICY "Authenticated users upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::TEXT = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Public read project media" ON storage.objects;
CREATE POLICY "Public read project media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'project-media');

DROP POLICY IF EXISTS "Admins manage project media and resources" ON storage.objects;
CREATE POLICY "Admins manage project media and resources"
  ON storage.objects FOR ALL
  USING (bucket_id IN ('project-media', 'project-resources') AND public.is_admin())
  WITH CHECK (bucket_id IN ('project-media', 'project-resources') AND public.is_admin());

DROP POLICY IF EXISTS "Students upload own custom reference files" ON storage.objects;
CREATE POLICY "Students upload own custom reference files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'custom-references' AND auth.uid()::TEXT = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Students and admins read custom reference files" ON storage.objects;
CREATE POLICY "Students and admins read custom reference files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'custom-references'
    AND (auth.uid()::TEXT = (storage.foldername(name))[1] OR public.is_admin())
  );

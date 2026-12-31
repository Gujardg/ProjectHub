-- ============================================================================
-- PROJECTHUB - Seed Team Members
-- Run this in Supabase SQL Editor if you also want them editable from Admin
-- Dashboard -> Team Management. Safe to run multiple times (idempotent).
-- ============================================================================

INSERT INTO public.team_members (name, designation, skills, photo_url, display_order, is_active)
SELECT v.name, v.designation, v.skills, v.photo_url, v.display_order, TRUE
FROM (
  VALUES
    ('Shubham Shinde', 'FDE Engg', 'Python, R, Data Modeling, SQL, Microsoft PowerPoint, Microsoft Power BI', 'assets/team/shubham-shinde.jpg', 1),
    ('Ayush Thokal', 'Application Developer', 'XML, JS, HTML, CSS, Firebase', '', 2),
    ('Vaishnavi Yadav', 'Web Developer', 'HTML, CSS, JS, Supabase', 'assets/team/vaishnavi-yadav.jpg', 3),
    ('Sayali Gujar', 'Android Developer', 'XML, Kotlin, JS, HTML, CSS, Supabase', '', 4),
    ('Diksha Lande', 'DevOps', 'Deployment, GitHub, Git, CMD, Version Control', '', 5)
) AS v(name, designation, skills, photo_url, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.team_members tm WHERE LOWER(tm.name) = LOWER(v.name)
);

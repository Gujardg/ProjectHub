-- ============================================================================
-- PROJECTHUB - Optional Seed Script for Showcase Projects
-- Run AFTER schema.sql and policies.sql if you want the 3 showcase projects
-- stored in Supabase with real UUIDs (so wishlisting & checkout work cleanly).
-- ============================================================================

INSERT INTO public.projects (
  title,
  category,
  description,
  full_description,
  introduction,
  problem_statement,
  objectives,
  features,
  image_url,
  technology,
  difficulty_level,
  project_type,
  price,
  demo_url,
  screenshots,
  is_published
) VALUES
(
  'LunaGuard_AI',
  'Web Application Development',
  'An AI-powered web application focused on intelligent lunar/space monitoring, surface analysis, and real-time insight generation.',
  'LunaGuard_AI is a modern web application that combines artificial intelligence with an interactive dashboard to analyze lunar surface imagery, highlight anomalies, and deliver actionable insights for academic research and space-tech demonstrations.',
  'Space exploration and lunar observation generate massive visual datasets that are difficult to inspect manually. LunaGuard_AI uses web-based AI tools to streamline monitoring and analysis through an accessible browser interface.',
  'Manual analysis of lunar imagery and surface hazards is time-consuming, error-prone, and lacks real-time visualization for students and researchers.',
  'Build an intuitive web interface for intelligent lunar/surface monitoring, provide interactive visual insights, and demonstrate end-to-end AI web deployment.',
  '["AI-assisted lunar surface monitoring and insight display","Interactive, responsive web dashboard","Fast cloud deployment with live demo preview","Clean, student-friendly interface for demonstrations"]'::JSONB,
  'assets/images/lunaguard-ai.png',
  'HTML5, CSS3, JavaScript, TypeScript, Supabase, AI/ML, Vercel',
  'Advanced',
  'Major Project',
  0,
  'https://luna-guard-ai-project.vercel.app/',
  '["assets/images/lunaguard-ai.png"]'::JSONB,
  TRUE
),
(
  'EcoSort AI',
  'Web Application Development',
  'An intelligent web application that helps users classify and sort waste into recyclable, organic, and general categories using AI.',
  'EcoSort AI is a sustainability-focused web application designed to promote smart waste segregation. It enables users to quickly identify waste categories and learn proper disposal methods through a clean, modern web experience.',
  'Improper waste segregation is a major barrier to effective recycling and environmental sustainability. EcoSort AI brings AI-assisted waste classification directly to the browser to make eco-friendly habits simple and accessible.',
  'Many people are unsure which bin different waste items belong in, leading to contaminated recycling streams and increased landfill waste.',
  'Provide quick, accurate waste sorting guidance, encourage responsible recycling practices, and demonstrate an impactful AI-for-good web project.',
  '["Smart AI-guided waste classification and sorting","Clear disposal and recycling recommendations","Responsive eco-themed web interface","Live web deployment ready for instant testing"]'::JSONB,
  'assets/images/ecosort-ai.jpg',
  'HTML5, CSS3, JavaScript, TypeScript, Supabase, AI/ML, Vercel',
  'Intermediate',
  'Major Project',
  0,
  'https://hack-fp5xf9lfl-sayali21.vercel.app/',
  '["assets/images/ecosort-ai.jpg"]'::JSONB,
  TRUE
),
(
  'QRGenerator',
  'Web Application Development',
  'A fast and lightweight web application that generates instant, downloadable QR codes from URLs, text, and contact details.',
  'QRGenerator is a practical utility web application that lets users create custom QR codes in seconds directly in the browser. It is ideal as a clean beginner-to-intermediate web development academic project.',
  'QR codes are widely used for sharing links, payments, contact info, and event details quickly. QRGenerator demonstrates dynamic client-side rendering and instant file export in a clean web UI.',
  'Users often rely on ad-heavy or slow third-party tools just to generate a simple QR code for links or text.',
  'Offer an instant, ad-free QR code generator with real-time preview, easy download support, and a responsive layout across mobile and desktop devices.',
  '["Instant QR code generation for text and URLs","One-click image download","Clean, responsive, mobile-friendly interface","Lightweight with zero heavy frameworks"]'::JSONB,
  'assets/images/qr-generator.png',
  'HTML5, CSS3, JavaScript',
  'Beginner',
  'Mini Project',
  0,
  NULL,
  '["assets/images/qr-generator.png"]'::JSONB,
  TRUE
);

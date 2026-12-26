/* ============================================================================
   PROJECTHUB - Local Projects Data
   ============================================================================
   Add real projects below or manage them through the Admin Dashboard
   (stored in the Supabase `projects` table).
   ============================================================================ */

const projects = [
  {
    id: "web-lunaguard-ai",
    title: "LunaGuard_AI",
    category: "Web Application Development",
    image_url: "assets/images/lunaguard-ai.png",
    description:
      "An AI-powered web application focused on intelligent lunar/space monitoring, surface analysis, and real-time insight generation.",
    full_description:
      "LunaGuard_AI is a modern web application that combines artificial intelligence with an interactive dashboard to analyze lunar surface imagery, highlight anomalies, and deliver actionable insights for academic research and space-tech demonstrations.",
    introduction:
      "Space exploration and lunar observation generate massive visual datasets that are difficult to inspect manually. LunaGuard_AI uses web-based AI tools to streamline monitoring and analysis through an accessible browser interface.",
    problem_statement:
      "Manual analysis of lunar imagery and surface hazards is time-consuming, error-prone, and lacks real-time visualization for students and researchers.",
    objectives:
      "Build an intuitive web interface for intelligent lunar/surface monitoring, provide interactive visual insights, and demonstrate end-to-end AI web deployment.",
    technology: "HTML5, CSS3, JavaScript, TypeScript, Supabase, AI/ML, Vercel",
    difficulty_level: "Advanced",
    project_type: "Major Project",
    price: 0,
    screenshots: ["assets/images/lunaguard-ai.png"],
    demo_video_url: "",
    demo_url: "https://luna-guard-ai-project.vercel.app/",
    features: [
      "AI-assisted lunar surface monitoring and insight display",
      "Interactive, responsive web dashboard",
      "Fast cloud deployment with live demo preview",
      "Clean, student-friendly interface for demonstrations"
    ]
  },
  {
    id: "web-ecosort-ai",
    title: "EcoSort AI",
    category: "Web Application Development",
    image_url: "assets/images/ecosort-ai.jpg",
    description:
      "An intelligent web application that helps users classify and sort waste into recyclable, organic, and general categories using AI.",
    full_description:
      "EcoSort AI is a sustainability-focused web application designed to promote smart waste segregation. It enables users to quickly identify waste categories and learn proper disposal methods through a clean, modern web experience.",
    introduction:
      "Improper waste segregation is a major barrier to effective recycling and environmental sustainability. EcoSort AI brings AI-assisted waste classification directly to the browser to make eco-friendly habits simple and accessible.",
    problem_statement:
      "Many people are unsure which bin different waste items belong in, leading to contaminated recycling streams and increased landfill waste.",
    objectives:
      "Provide quick, accurate waste sorting guidance, encourage responsible recycling practices, and demonstrate an impactful AI-for-good web project.",
    technology: "HTML5, CSS3, JavaScript, TypeScript, Supabase, AI/ML, Vercel",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: ["assets/images/ecosort-ai.jpg"],
    demo_video_url: "",
    demo_url: "https://hack-fp5xf9lfl-sayali21.vercel.app/",
    features: [
      "Smart AI-guided waste classification and sorting",
      "Clear disposal and recycling recommendations",
      "Responsive eco-themed web interface",
      "Live web deployment ready for instant testing"
    ]
  },
  {
    id: "web-qr-generator",
    title: "QRGenerator",
    category: "Web Application Development",
    image_url: "assets/images/qr-generator.png",
    description:
      "A fast and lightweight web application that generates instant, downloadable QR codes from URLs, text, and contact details.",
    full_description:
      "QRGenerator is a practical utility web application that lets users create custom QR codes in seconds directly in the browser. It is ideal as a clean beginner-to-intermediate web development academic project.",
    introduction:
      "QR codes are widely used for sharing links, payments, contact info, and event details quickly. QRGenerator demonstrates dynamic client-side rendering and instant file export in a clean web UI.",
    problem_statement:
      "Users often rely on ad-heavy or slow third-party tools just to generate a simple QR code for links or text.",
    objectives:
      "Offer an instant, ad-free QR code generator with real-time preview, easy download support, and a responsive layout across mobile and desktop devices.",
    technology: "HTML5, CSS3, JavaScript",
    difficulty_level: "Beginner",
    project_type: "Mini Project",
    price: 0,
    screenshots: ["assets/images/qr-generator.png"],
    demo_video_url: "",
    demo_url: "",
    features: [
      "Instant QR code generation for text and URLs",
      "One-click image download",
      "Clean, responsive, mobile-friendly interface",
      "Lightweight with zero heavy frameworks"
    ]
  }
];

window.LOCAL_PROJECTS_DATA = projects;

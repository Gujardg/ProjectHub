/* ============================================================================
   PROJECTHUB - Supabase Client & Global Helpers
   IMPORTANT: Only use your public SUPABASE_URL and SUPABASE_ANON_KEY here.
   NEVER put SUPABASE_SERVICE_ROLE_KEY or RAZORPAY_KEY_SECRET in frontend JS!
   ============================================================================ */

const SUPABASE_URL = "https://fhonlrseurdsetsjptfh.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_dbhsNhNnzC8cpOdXN5NxAg_xRrK-kz2";

// Editable Contact & Media Placeholders (Leave empty until you add your real info)
const SITE_CONTACT_CONFIG = {
  // <!-- ADD YOUR HERO IMAGE URL HERE -->
  heroImageUrl: "",
  // <!-- ADD YOUR CONTACT INFORMATION HERE -->
  officialEmail: "",
  whatsappNumber: "",
  contactNumber: "",
  instagramUrl: "",
  linkedinUrl: "",
  youtubeUrl: ""
};

// Initialize Supabase Client safely
let supabaseClient = null;
const isSupabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_PROJECT_REF") &&
  SUPABASE_ANON_KEY !== "" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_PUBLIC_ANON_KEY" &&
  !SUPABASE_ANON_KEY.startsWith("sb_secret_") &&
  typeof window.supabase !== "undefined";

if (typeof window.supabase !== "undefined" && isSupabaseConfigured) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

/**
 * Safely escape HTML to prevent XSS when rendering user or database text
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Display a floating toast notification
 */
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const iconMap = {
    success: "fa-circle-check",
    error: "fa-circle-exclamation",
    warning: "fa-triangle-exclamation",
    info: "fa-circle-info"
  };

  toast.innerHTML = `
    <i class="fa-solid ${iconMap[type] || iconMap.info}" style="margin-top:3px;color:var(--primary-purple);"></i>
    <div style="font-size:0.9rem;color:var(--dark-text);">${escapeHtml(message)}</div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 4200);
}

function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(num);
}

function formatDate(isoDate) {
  if (!isoDate) return "--";
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function ensureSupabaseReady() {
  if (!supabaseClient) {
    showToast(
      "Supabase is not configured yet. Add your SUPABASE_URL and SUPABASE_ANON_KEY in js/supabase-config.js.",
      "warning"
    );
    return false;
  }
  return true;
}

window.ProjectHub = {
  get supabase() {
    return supabaseClient;
  },
  isSupabaseConfigured,
  ensureSupabaseReady,
  SITE_CONTACT_CONFIG,
  escapeHtml,
  showToast,
  formatINR,
  formatDate
};

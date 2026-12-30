/* ============================================================================
   PROJECTHUB - Main UI Interactions, Navigation, Reveals & Site Content
   ============================================================================ */

function observeRevealElements() {
  const reveals = document.querySelectorAll(".reveal");
  if (!reveals.length) return;

  if (!("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach((el) => observer.observe(el));
}

window.observeRevealElements = observeRevealElements;

async function hydrateSiteContent() {
  const { SITE_CONTACT_CONFIG, supabase, escapeHtml } = window.ProjectHub;
  const content = {
    hero_image_url: SITE_CONTACT_CONFIG.heroImageUrl,
    official_email: SITE_CONTACT_CONFIG.officialEmail,
    whatsapp_number: SITE_CONTACT_CONFIG.whatsappNumber,
    contact_number: SITE_CONTACT_CONFIG.contactNumber,
    instagram_url: SITE_CONTACT_CONFIG.instagramUrl,
    linkedin_url: SITE_CONTACT_CONFIG.linkedinUrl,
    youtube_url: SITE_CONTACT_CONFIG.youtubeUrl
  };

  if (supabase) {
    const { data } = await supabase.from("site_content").select("key, value");
    if (data && data.length) {
      data.forEach((row) => {
        if (row.value) content[row.key] = row.value;
      });
    }
  }

  // Hydrate Hero Image if URL is provided
  const heroContainer = document.getElementById("heroImageContainer");
  const heroUrl = content.hero_image_url || heroContainer?.dataset.heroImageUrl || "";
  if (heroContainer && heroUrl) {
    heroContainer.classList.add("has-image");
    heroContainer.innerHTML = `<img src="${escapeHtml(heroUrl)}" alt="ProjectHub Hero Visual" />`;
  }

  // Hydrate Footer Contact Info (clickable mailto: and tel: links)
  document.querySelectorAll('[data-contact="email"]').forEach((emailEl) => {
    if (!content.official_email) return;
    const email = content.official_email.trim();
    emailEl.innerHTML = `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`;
  });

  document.querySelectorAll('[data-contact="phone"]').forEach((phoneEl) => {
    if (!content.contact_number) return;
    const phone = content.contact_number.trim();
    const telHref = phone.replace(/[^\d+]/g, "");
    phoneEl.innerHTML = `<a href="tel:${escapeHtml(telHref)}">${escapeHtml(phone)}</a>`;
  });

  document.querySelectorAll('[data-contact="whatsapp"]').forEach((waEl) => {
    if (!content.whatsapp_number) return;
    const wa = content.whatsapp_number.trim();
    const waDigits = wa.replace(/\D/g, "");
    waEl.innerHTML = `<a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener noreferrer">${escapeHtml(wa)}</a>`;
  });

  // Hydrate Social Links
  const socialMap = {
    instagram: content.instagram_url,
    linkedin: content.linkedin_url,
    youtube: content.youtube_url,
    whatsapp: content.whatsapp_number ? `https://wa.me/${content.whatsapp_number.replace(/\D/g, "")}` : ""
  };

  Object.entries(socialMap).forEach(([key, url]) => {
    const btn = document.querySelector(`[data-social="${key}"]`);
    if (btn && url) {
      btn.href = url;
      btn.target = "_blank";
      btn.rel = "noopener noreferrer";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Sticky header shadow
  const header = document.getElementById("siteHeader");
  window.addEventListener("scroll", () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  });

  // Mobile Hamburger Menu
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navMenu = document.getElementById("navMenu");
  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
      hamburgerBtn.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    });
  }

  // Profile Dropdown
  const profileTrigger = document.getElementById("profileDropdownTrigger");
  const profileWrapper = profileTrigger?.closest(".profile-menu-wrapper");
  if (profileTrigger && profileWrapper) {
    profileTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = profileWrapper.classList.toggle("open");
      profileTrigger.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      if (!profileWrapper.contains(e.target)) {
        profileWrapper.classList.remove("open");
        profileTrigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Footer Year
  const yearEl = document.getElementById("footerYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Legal Policy Modal (Privacy Policy & Terms)
  const legalModal = document.getElementById("legalModal");
  const legalTitle = document.getElementById("legalModalTitle");
  const legalBody = document.getElementById("legalModalBody");
  const closeLegal = document.getElementById("closeLegalModal");

  document.querySelectorAll("[data-legal]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      if (!legalModal) return;
      const type = link.dataset.legal;
      if (type === "privacy") {
        legalTitle.textContent = "Privacy Policy";
        legalBody.innerHTML = `
          <p style="margin-bottom:10px;">ProjectHub collects student registration and academic project details strictly to provide project delivery, technical support, and account management.</p>
          <p>All private records are protected by Supabase Row Level Security (RLS). Students can only access their own profiles, orders, and custom requests.</p>
        `;
      } else {
        legalTitle.textContent = "Terms and Conditions";
        legalBody.innerHTML = `
          <p style="margin-bottom:10px;">All ready-made and custom academic projects delivered through ProjectHub are intended for educational learning, reference, and academic submission guidance.</p>
          <p>Private source code and documentation become downloadable after verified Razorpay payment confirmation.</p>
        `;
      }
      legalModal.classList.add("open");
    });
  });

  if (closeLegal && legalModal) {
    closeLegal.addEventListener("click", () => legalModal.classList.remove("open"));
    legalModal.addEventListener("click", (e) => {
      if (e.target === legalModal) legalModal.classList.remove("open");
    });
  }

  observeRevealElements();
  hydrateSiteContent();
});

/* ============================================================================
   PROJECTHUB - Contact Us Form, Contact Placeholders & FAQ Accordion
   ============================================================================ */

document.addEventListener("DOMContentLoaded", async () => {
  const { supabase, SITE_CONTACT_CONFIG, escapeHtml, showToast } = window.ProjectHub;

  // Hydrate editable contact placeholders
  const contactData = {
    official_email: SITE_CONTACT_CONFIG.officialEmail,
    whatsapp_number: SITE_CONTACT_CONFIG.whatsappNumber,
    contact_number: SITE_CONTACT_CONFIG.contactNumber,
    instagram_url: SITE_CONTACT_CONFIG.instagramUrl,
    linkedin_url: SITE_CONTACT_CONFIG.linkedinUrl,
    youtube_url: SITE_CONTACT_CONFIG.youtubeUrl
  };

  if (supabase) {
    const { data: contentRows } = await supabase.from("site_content").select("key, value");
    (contentRows || []).forEach((r) => {
      if (r.value) contactData[r.key] = r.value;
    });
  }

  const emailEl = document.getElementById("contactEmailValue");
  const waEl = document.getElementById("contactWhatsappValue");
  const phoneEl = document.getElementById("contactPhoneValue");
  if (emailEl && contactData.official_email) {
    const email = contactData.official_email.trim();
    emailEl.innerHTML = `<a href="mailto:${escapeHtml(email)}" class="auth-link">${escapeHtml(email)}</a>`;
  }
  if (waEl && contactData.whatsapp_number) {
    const wa = contactData.whatsapp_number.trim();
    const waDigits = wa.replace(/\D/g, "");
    waEl.innerHTML = `<a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener noreferrer" class="auth-link">${escapeHtml(wa)}</a>`;
  }
  if (phoneEl && contactData.contact_number) {
    const phone = contactData.contact_number.trim();
    const telHref = phone.replace(/[^\d+]/g, "");
    phoneEl.innerHTML = `<a href="tel:${escapeHtml(telHref)}" class="auth-link">${escapeHtml(phone)}</a>`;
  }

  const setSocialBtn = (id, url, label) => {
    const el = document.getElementById(id);
    if (el && url) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
      el.innerHTML = `<i class="fa-brands fa-${label.toLowerCase()}"></i> ${label}`;
    }
  };
  setSocialBtn("contactInstagramLink", contactData.instagram_url, "Instagram");
  setSocialBtn("contactLinkedinLink", contactData.linkedin_url, "LinkedIn");
  setSocialBtn("contactYoutubeLink", contactData.youtube_url, "YouTube");

  // Contact Form Submission
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const { user, profile } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
    if (user) {
      document.getElementById("contactName").value = profile?.full_name || "";
      document.getElementById("contactEmail").value = profile?.email || user.email || "";
      document.getElementById("contactMobile").value = profile?.mobile || "";
    }

    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!window.ProjectHub.ensureSupabaseReady()) return;

      const btn = document.getElementById("contactSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Sending...";

      try {
        const { error } = await supabase.from("contact_messages").insert({
          user_id: user?.id || null,
          name: document.getElementById("contactName").value.trim(),
          email: document.getElementById("contactEmail").value.trim(),
          mobile: document.getElementById("contactMobile").value.trim(),
          subject: document.getElementById("contactSubject").value.trim(),
          message: document.getElementById("contactMessage").value.trim()
        });
        if (error) throw error;
        showToast("Message sent! Our team will get back to you.", "success");
        contactForm.reset();
      } catch (err) {
        showToast(err.message || "Could not send message.", "error");
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
      }
    });
  }

  // Expandable FAQ Accordion (Empty Placeholders Initially)
  const faqList = document.getElementById("faqAccordionList");
  if (faqList) {
    let faqs = [];
    if (supabase) {
      const { data } = await supabase.from("faqs").select("*").eq("is_active", true).order("display_order", { ascending: true });
      faqs = data || [];
    }

    if (faqs.length === 0) {
      // Empty FAQ Placeholders ready to be populated from Admin Dashboard
      faqList.innerHTML = [1, 2, 3]
        .map(
          (i) => `
          <div class="faq-item">
            <button type="button" class="faq-question">
              <span>FAQ Placeholder ${i} (Add Question in Admin Dashboard)</span>
              <i class="fa-solid fa-chevron-down"></i>
            </button>
            <div class="faq-answer">
              <p>This FAQ slot is empty. Add your real student questions and answers via Admin Dashboard &rarr; FAQ Management.</p>
            </div>
          </div>
        `
        )
        .join("");
    } else {
      faqList.innerHTML = faqs
        .map(
          (f) => `
          <div class="faq-item">
            <button type="button" class="faq-question">
              <span>${escapeHtml(f.question)}</span>
              <i class="fa-solid fa-chevron-down"></i>
            </button>
            <div class="faq-answer">
              <p>${escapeHtml(f.answer)}</p>
            </div>
          </div>
        `
        )
        .join("");
    }

    faqList.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.closest(".faq-item")?.classList.toggle("open");
      });
    });
  }
});

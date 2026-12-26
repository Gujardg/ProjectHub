/* ============================================================================
   PROJECTHUB - Our Services Page Logic
   ============================================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("serviceRequestModal");
  const closeBtn = document.getElementById("closeServiceModal");
  const titleEl = document.getElementById("serviceModalTitle");
  const typeInput = document.getElementById("serviceTypeInput");
  const form = document.getElementById("serviceRequestForm");

  if (!modal || !form) return;

  document.querySelectorAll(".open-service-modal").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const svc = btn.dataset.service;
      typeInput.value = svc;
      titleEl.textContent = `Request: ${svc}`;

      const { user, profile } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
      if (user) {
        document.getElementById("svcName").value = profile?.full_name || "";
        document.getElementById("svcEmail").value = profile?.email || user.email || "";
        document.getElementById("svcMobile").value = profile?.mobile || "";
      }
      modal.classList.add("open");
    });
  });

  closeBtn?.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!window.ProjectHub.ensureSupabaseReady()) return;

    const btn = document.getElementById("submitServiceBtn");
    btn.disabled = true;
    btn.textContent = "Submitting...";

    try {
      const { user } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
      const { error } = await window.ProjectHub.supabase.from("service_requests").insert({
        user_id: user?.id || null,
        service_type: typeInput.value,
        name: document.getElementById("svcName").value.trim(),
        email: document.getElementById("svcEmail").value.trim(),
        mobile: document.getElementById("svcMobile").value.trim(),
        topic: document.getElementById("svcTopic").value.trim(),
        details: document.getElementById("svcDetails").value.trim()
      });

      if (error) throw error;
      window.ProjectHub.showToast(`${typeInput.value} request submitted successfully!`, "success");
      form.reset();
      modal.classList.remove("open");
    } catch (err) {
      window.ProjectHub.showToast(err.message || "Could not submit service request.", "error");
    } finally {
      btn.disabled = false;
      btn.textContent = "Submit Request";
    }
  });
});

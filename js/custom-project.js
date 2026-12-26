/* ============================================================================
   PROJECTHUB - Custom Project Development Booking System
   ============================================================================ */

document.addEventListener("DOMContentLoaded", async () => {
  const authCheckBox = document.getElementById("customAuthCheck");
  const formCard = document.getElementById("customFormCard");
  const form = document.getElementById("customProjectForm");
  if (!authCheckBox || !formCard || !form) return;

  if (!window.ProjectHub.isSupabaseConfigured) {
    authCheckBox.innerHTML = `
      <div class="placeholder-icon-ring"><i class="fa-solid fa-database"></i></div>
      <h3>Supabase Configuration Required</h3>
      <p>Configure <code>js/supabase-config.js</code> to enable authentication and custom project submissions.</p>
      <a href="login.html" class="btn btn-primary">Go to Login</a>
    `;
    return;
  }

  // STEP 1: Check Authentication
  const { user, profile } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
  if (!user) {
    window.location.href = `login.html?redirect=${encodeURIComponent("custom-project.html")}`;
    return;
  }

  // STEP 2: Auto-fill Student Details
  authCheckBox.classList.add("hidden");
  formCard.classList.remove("hidden");

  document.getElementById("cpStudentName").value = profile?.full_name || user.user_metadata?.full_name || "";
  document.getElementById("cpEmail").value = profile?.email || user.email || "";
  document.getElementById("cpMobile").value = profile?.mobile || "";
  document.getElementById("cpCollege").value = profile?.college_name || "";
  document.getElementById("cpEducation").value = profile?.education || "";
  document.getElementById("cpBranch").value = profile?.branch || "";
  document.getElementById("cpAcademicYear").value = profile?.academic_year || "";

  // STEP 3: Submit Request
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("submitCustomProjectBtn");
    const successBanner = document.getElementById("customSuccessBanner");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;"></span> Submitting Request...';

    try {
      const supabase = window.ProjectHub.supabase;
      let referenceFilePath = null;
      const refFile = document.getElementById("cpRefFile").files?.[0];

      if (refFile) {
        if (refFile.size > 10 * 1024 * 1024) {
          throw new Error("Reference file size must be 10 MB or less.");
        }
        const safeName = refFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${user.id}/${Date.now()}_${safeName}`;
        const { error: uploadErr } = await supabase.storage.from("custom-references").upload(path, refFile);
        if (uploadErr) throw uploadErr;
        referenceFilePath = path;
      }

      const { data: inserted, error } = await supabase
        .from("custom_requests")
        .insert({
          user_id: user.id,
          student_name: document.getElementById("cpStudentName").value.trim(),
          email: document.getElementById("cpEmail").value.trim(),
          mobile: document.getElementById("cpMobile").value.trim(),
          college_name: document.getElementById("cpCollege").value.trim(),
          education: document.getElementById("cpEducation").value,
          branch: document.getElementById("cpBranch").value.trim(),
          academic_year: document.getElementById("cpAcademicYear").value,
          project_title: document.getElementById("cpProjectTitle").value.trim(),
          category: document.getElementById("cpCategory").value,
          project_type: document.getElementById("cpProjectType").value,
          description: document.getElementById("cpDescription").value.trim(),
          technology: document.getElementById("cpTech").value.trim(),
          required_features: document.getElementById("cpFeatures").value.trim(),
          budget: Number(document.getElementById("cpBudget").value),
          deadline: document.getElementById("cpDeadline").value,
          reference_file_path: referenceFilePath,
          request_status: "Request Submitted"
        })
        .select("request_code")
        .single();

      if (error) throw error;

      successBanner.innerHTML = `
        <i class="fa-solid fa-circle-check"></i>
        <span>Custom project request submitted! Unique Request ID: <strong>${window.ProjectHub.escapeHtml(inserted.request_code)}</strong>. Track it inside <a href="my-projects.html" style="text-decoration:underline;font-weight:700;">My Projects</a>.</span>
      `;
      successBanner.classList.remove("hidden");
      window.ProjectHub.showToast(`Request ${inserted.request_code} created!`, "success");
      form.reset();

      // Re-fill readonly profile details after reset
      document.getElementById("cpStudentName").value = profile?.full_name || "";
      document.getElementById("cpEmail").value = profile?.email || user.email || "";
    } catch (err) {
      window.ProjectHub.showToast(err.message || "Could not submit custom request.", "error");
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Custom Project Request';
    }
  });
});

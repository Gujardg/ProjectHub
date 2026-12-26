/* ============================================================================
   PROJECTHUB - Student Profile Page Logic
   ============================================================================ */

document.addEventListener("DOMContentLoaded", async () => {
  const loadingBox = document.getElementById("profileLoading");
  const contentBox = document.getElementById("profileContent");
  if (!loadingBox || !contentBox) return;

  if (!window.ProjectHub.isSupabaseConfigured) {
    loadingBox.innerHTML = `<h3>Supabase Not Configured</h3><p>Update <code>js/supabase-config.js</code> first.</p>`;
    return;
  }

  const { user, profile } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
  if (!user) {
    window.location.href = "login.html?redirect=profile.html";
    return;
  }

  loadingBox.classList.add("hidden");
  contentBox.classList.remove("hidden");

  const { escapeHtml, formatDate, supabase, showToast } = window.ProjectHub;

  function populateProfile(prof) {
    document.getElementById("profileSidebarName").textContent = prof?.full_name || user.email;
    document.getElementById("profileStudentId").textContent = prof?.student_id || "Pending";
    document.getElementById("infoRegDate").textContent = formatDate(prof?.created_at || user.created_at);
    document.getElementById("infoAccountStatus").textContent = (prof?.account_status || "active").toUpperCase();
    document.getElementById("infoEmailVerified").textContent = user.email_confirmed_at ? "Verified" : "Pending Verification";

    const photoBox = document.getElementById("profilePhotoBox");
    if (prof?.profile_photo) {
      photoBox.innerHTML = `<img src="${escapeHtml(prof.profile_photo)}" alt="${escapeHtml(prof.full_name)}" />`;
    }

    document.getElementById("profFullName").value = prof?.full_name || "";
    document.getElementById("profEmail").value = prof?.email || user.email || "";
    document.getElementById("profMobile").value = prof?.mobile || "";
    document.getElementById("profAge").value = prof?.age || "";
    document.getElementById("profCity").value = prof?.city || "";
    document.getElementById("profEducation").value = prof?.education || "";
    document.getElementById("profCollege").value = prof?.college_name || "";
    document.getElementById("profBranch").value = prof?.branch || "";
    document.getElementById("profYear").value = prof?.academic_year || "";
  }

  populateProfile(profile);

  const editBtn = document.getElementById("toggleEditProfileBtn");
  const saveBtn = document.getElementById("saveProfileChangesBtn");
  const editableIds = [
    "profFullName",
    "profMobile",
    "profAge",
    "profCity",
    "profEducation",
    "profCollege",
    "profBranch",
    "profYear"
  ];

  let isEditing = false;
  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;
    editableIds.forEach((id) => {
      document.getElementById(id).disabled = !isEditing;
    });
    saveBtn.classList.toggle("hidden", !isEditing);
    editBtn.innerHTML = isEditing
      ? '<i class="fa-solid fa-xmark"></i> Cancel'
      : '<i class="fa-solid fa-pen-to-square"></i> Edit Profile';
  });

  document.getElementById("profileUpdateForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    saveBtn.disabled = true;

    const updates = {
      full_name: document.getElementById("profFullName").value.trim(),
      mobile: document.getElementById("profMobile").value.trim(),
      age: Number(document.getElementById("profAge").value) || null,
      city: document.getElementById("profCity").value.trim(),
      education: document.getElementById("profEducation").value || null,
      college_name: document.getElementById("profCollege").value.trim(),
      branch: document.getElementById("profBranch").value.trim(),
      academic_year: document.getElementById("profYear").value || null,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select("*")
      .single();

    saveBtn.disabled = false;
    if (error) {
      showToast(error.message, "error");
      return;
    }

    populateProfile(data);
    window.ProjectHubAuth.syncHeaderAuthUI();
    editBtn.click();
    showToast("Profile updated successfully!", "success");
  });

  // Update Profile Photo
  document.getElementById("updatePhotoInput").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Photo must be under 2 MB.", "error");
      return;
    }

    const ext = file.name.split(".").pop();
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (uploadErr) {
      showToast(uploadErr.message, "error");
      return;
    }

    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    const { data: updated, error: dbErr } = await supabase
      .from("profiles")
      .update({ profile_photo: pub.publicUrl })
      .eq("id", user.id)
      .select("*")
      .single();

    if (dbErr) {
      showToast(dbErr.message, "error");
    } else {
      populateProfile(updated);
      window.ProjectHubAuth.syncHeaderAuthUI();
      showToast("Profile photo updated!", "success");
    }
  });

  // Change Password
  document.getElementById("changePasswordForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const p1 = document.getElementById("newAccountPassword").value;
    const p2 = document.getElementById("confirmAccountPassword").value;
    if (p1 !== p2) {
      showToast("Passwords do not match.", "error");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: p1 });
    if (error) {
      showToast(error.message, "error");
    } else {
      e.target.reset();
      showToast("Password changed successfully!", "success");
    }
  });
});

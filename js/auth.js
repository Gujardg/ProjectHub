/* ============================================================================
   PROJECTHUB - Authentication, Header Session & Student Registration
   ============================================================================ */

async function ensureUserProfile(user) {
  const { supabase } = window.ProjectHub;
  if (!supabase || !user?.id) return null;

  const meta = user.user_metadata || {};
  const metaName = (meta.full_name || meta.name || user.email?.split("@")[0] || "Student").trim();
  const metaPhoto = (meta.profile_photo || meta.avatar_url || meta.picture || "").trim();

  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!existing) {
    const insertPayload = {
      id: user.id,
      full_name: metaName,
      email: user.email,
      profile_photo: metaPhoto || null,
      mobile: meta.mobile || null,
      role: "student"
    };
    const { data: created, error } = await supabase
      .from("profiles")
      .insert(insertPayload)
      .select("*")
      .maybeSingle();
    if (!error && created) return created;

    // Fallback re-fetch in case the DB trigger inserted the row concurrently
    const { data: refetched } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    return refetched || null;
  }

  // Update missing display fields after OAuth login without overwriting user edits
  const updates = {};
  if (!existing.full_name && metaName) updates.full_name = metaName;
  if (!existing.profile_photo && metaPhoto) updates.profile_photo = metaPhoto;
  if (Object.keys(updates).length > 0) {
    updates.updated_at = new Date().toISOString();
    const { data: updated } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select("*")
      .maybeSingle();
    return updated || { ...existing, ...updates };
  }

  return existing;
}

async function getCurrentSessionAndProfile() {
  const { supabase } = window.ProjectHub;
  if (!supabase) return { user: null, profile: null };

  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return { user: null, profile: null };

  const profile = await ensureUserProfile(session.user);
  return { user: session.user, profile };
}

async function syncHeaderAuthUI() {
  const guestNav = document.getElementById("guestNavActions");
  const userNav = document.getElementById("userNavActions");
  const mobileSlot = document.getElementById("mobileAuthSlot");
  const nameEl = document.getElementById("headerUserName");
  const avatarEl = document.getElementById("headerUserAvatar");

  const { user, profile } = await getCurrentSessionAndProfile();

  if (user) {
    if (guestNav) guestNav.classList.add("hidden");
    if (userNav) userNav.classList.remove("hidden");

    const displayName =
      profile?.full_name ||
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email.split("@")[0];
    if (nameEl) nameEl.textContent = displayName;

    if (avatarEl) {
      const photoUrl =
        profile?.profile_photo ||
        user.user_metadata?.avatar_url ||
        user.user_metadata?.picture ||
        "";
      if (photoUrl) {
        avatarEl.innerHTML = `<img src="${window.ProjectHub.escapeHtml(photoUrl)}" alt="${window.ProjectHub.escapeHtml(displayName)}" referrerpolicy="no-referrer" />`;
      } else {
        avatarEl.textContent = displayName.charAt(0).toUpperCase();
      }
    }

    if (mobileSlot) {
      mobileSlot.classList.remove("hidden");
      mobileSlot.innerHTML = `
        <a href="dashboard.html" class="btn btn-secondary btn-sm" style="flex:1;">Dashboard</a>
        <a href="profile.html" class="btn btn-primary btn-sm" style="flex:1;">My Profile</a>
      `;
    }
  } else {
    if (guestNav) guestNav.classList.remove("hidden");
    if (userNav) userNav.classList.add("hidden");
    if (mobileSlot) {
      mobileSlot.classList.remove("hidden");
      mobileSlot.innerHTML = `
        <a href="login.html" class="btn btn-secondary btn-sm" style="flex:1;">Login</a>
        <a href="register.html" class="btn btn-primary btn-sm" style="flex:1;">Sign Up</a>
      `;
    }
  }
}

async function logoutUser() {
  const { supabase, showToast } = window.ProjectHub;
  if (!supabase) return;
  await supabase.auth.signOut();
  showToast("Logged out successfully.", "success");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 500);
}

function initPasswordToggles() {
  document.querySelectorAll(".password-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.toggleTarget);
      if (!target) return;
      const isPassword = target.type === "password";
      target.type = isPassword ? "text" : "password";
      btn.innerHTML = isPassword
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
    });
  });
}

function showInlineAlert(el, message, type = "danger") {
  if (!el) return;
  el.className = `alert-banner alert-${type}`;
  el.innerHTML = `<i class="fa-solid fa-circle-info"></i><span>${window.ProjectHub.escapeHtml(message)}</span>`;
  el.classList.remove("hidden");
}

function initRegisterPage() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  const photoInput = document.getElementById("regProfilePhoto");
  const photoPreview = document.getElementById("regAvatarPreview");
  const alertBox = document.getElementById("registerAlertBox");

  if (photoInput && photoPreview) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        window.ProjectHub.showToast("Profile photo must be smaller than 2 MB.", "error");
        photoInput.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        photoPreview.innerHTML = `<img src="${e.target.result}" alt="Preview" />`;
      };
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!window.ProjectHub.ensureSupabaseReady()) return;

    const fullName = document.getElementById("regFullName").value.trim();
    const mobile = document.getElementById("regMobile").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const age = Number(document.getElementById("regAge").value);
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("regConfirmPassword").value;
    const education = document.getElementById("regEducation").value;
    const academicYear = document.getElementById("regAcademicYear").value;
    const college = document.getElementById("regCollege").value.trim();
    const branch = document.getElementById("regBranch").value.trim();
    const city = document.getElementById("regCity").value.trim();

    if (password !== confirmPassword) {
      showInlineAlert(alertBox, "Password and Confirm Password do not match.", "danger");
      return;
    }

    if (password.length < 6) {
      showInlineAlert(alertBox, "Password must be at least 6 characters long.", "danger");
      return;
    }

    const submitBtn = document.getElementById("registerSubmitBtn");
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;"></span> Creating Account...';

    try {
      const supabase = window.ProjectHub.supabase;

      // 1. Create Supabase Auth Account (Trigger automatically inserts into profiles with unique Student ID)
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: new URL("dashboard.html", window.location.href).href,
          data: {
            full_name: fullName,
            mobile,
            age,
            education,
            college_name: college,
            branch,
            academic_year: academicYear,
            city
          }
        }
      });

      if (signUpError) throw signUpError;

      const newUser = signUpData.user;
      let uploadedPhotoUrl = "";

      // 2. Upload optional profile photo if session is immediately active
      const file = photoInput?.files?.[0];
      if (file && newUser && signUpData.session) {
        const ext = file.name.split(".").pop();
        const path = `${newUser.id}/avatar-${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
        if (!uploadErr) {
          const { data: pubUrl } = supabase.storage.from("avatars").getPublicUrl(path);
          uploadedPhotoUrl = pubUrl.publicUrl;
          await supabase.from("profiles").update({ profile_photo: uploadedPhotoUrl }).eq("id", newUser.id);
        }
      }

      if (signUpData.session) {
        window.ProjectHub.showToast("Registration successful! Redirecting to Student Dashboard...", "success");
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 900);
      } else {
        showInlineAlert(
          alertBox,
          "Account created! Please check your email inbox to verify your email address before logging in.",
          "success"
        );
        form.reset();
      }
    } catch (err) {
      showInlineAlert(alertBox, err.message || "Registration failed.", "danger");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Student Account';
    }
  });
}

function initLoginPage() {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  const alertBox = document.getElementById("loginAlertBox");
  const forgotModal = document.getElementById("forgotPasswordModal");
  const openForgotBtn = document.getElementById("openForgotModalBtn");
  const closeForgotBtn = document.getElementById("closeForgotModal");
  const forgotForm = document.getElementById("forgotPasswordForm");
  const resendBtn = document.getElementById("resendVerifyBtn");
  const resetForm = document.getElementById("resetPasswordForm");
  const googleLoginBtn = document.getElementById("googleLoginBtn");

  // Surface OAuth errors or cancelled login attempts from redirect query/hash
  const queryParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const oauthError =
    queryParams.get("error_description") ||
    hashParams.get("error_description") ||
    queryParams.get("error") ||
    hashParams.get("error");
  if (oauthError) {
    const cleanMsg = oauthError.toLowerCase().includes("cancel") || oauthError.toLowerCase().includes("access_denied")
      ? "Google sign-in was cancelled. You can try again or log in with your email and password."
      : `Google sign-in failed: ${oauthError}`;
    showInlineAlert(alertBox, cleanMsg, "danger");
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  // Detect password recovery callback
  if (window.location.hash.includes("type=recovery")) {
    loginForm.classList.add("hidden");
    resetForm?.classList.remove("hidden");
    showInlineAlert(alertBox, "Enter your new password below to complete recovery.", "info");
  }

  // Google OAuth Sign-In via Supabase Auth
  googleLoginBtn?.addEventListener("click", async () => {
    if (!window.ProjectHub.ensureSupabaseReady()) return;

    const originalHtml = googleLoginBtn.innerHTML;
    googleLoginBtn.disabled = true;
    googleLoginBtn.innerHTML =
      '<span class="spinner" style="width:18px;height:18px;border-width:2px;"></span><span>Redirecting to Google...</span>';

    try {
      const params = new URLSearchParams(window.location.search);
      const safeRedirect = params.get("redirect");
      const targetPath =
        safeRedirect && !safeRedirect.startsWith("http") && !safeRedirect.startsWith("//")
          ? safeRedirect.replace(/^\/+/, "")
          : "dashboard.html";
      const redirectTo = new URL(targetPath, window.location.href).href;

      const { error } = await window.ProjectHub.supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account"
          }
        }
      });

      if (error) throw error;
    } catch (err) {
      showInlineAlert(
        alertBox,
        err?.message || "Could not start Google sign-in. Please ensure Google OAuth is enabled in Supabase.",
        "danger"
      );
      googleLoginBtn.disabled = false;
      googleLoginBtn.innerHTML = originalHtml;
    }
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!window.ProjectHub.ensureSupabaseReady()) return;

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const submitBtn = document.getElementById("loginSubmitBtn");

    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in...";

    try {
      const { error } = await window.ProjectHub.supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      const params = new URLSearchParams(window.location.search);
      const redirectTo = params.get("redirect") || "dashboard.html";
      window.ProjectHub.showToast("Welcome back! Redirecting...", "success");
      setTimeout(() => {
        window.location.href = redirectTo;
      }, 650);
    } catch (err) {
      showInlineAlert(alertBox, err.message || "Invalid email or password.", "danger");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Login';
    }
  });

  if (openForgotBtn && forgotModal) {
    openForgotBtn.addEventListener("click", () => forgotModal.classList.add("open"));
    closeForgotBtn?.addEventListener("click", () => forgotModal.classList.remove("open"));
  }

  forgotForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!window.ProjectHub.ensureSupabaseReady()) return;
    const email = document.getElementById("forgotEmail").value.trim();
    const { error } = await window.ProjectHub.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: new URL("login.html", window.location.href).href
    });
    if (error) {
      window.ProjectHub.showToast(error.message, "error");
    } else {
      window.ProjectHub.showToast("Password reset link sent to your email.", "success");
      forgotModal.classList.remove("open");
    }
  });

  resendBtn?.addEventListener("click", async () => {
    if (!window.ProjectHub.ensureSupabaseReady()) return;
    const email = document.getElementById("loginEmail").value.trim();
    if (!email) {
      showInlineAlert(alertBox, "Enter your email address above first to resend verification.", "warning");
      return;
    }
    const { error } = await window.ProjectHub.supabase.auth.resend({ type: "signup", email });
    if (error) {
      showInlineAlert(alertBox, error.message, "danger");
    } else {
      showInlineAlert(alertBox, "Verification email resent. Please check your inbox.", "success");
    }
  });

  resetForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!window.ProjectHub.ensureSupabaseReady()) return;
    const newPassword = document.getElementById("newResetPassword").value;
    const { error } = await window.ProjectHub.supabase.auth.updateUser({ password: newPassword });
    if (error) {
      showInlineAlert(alertBox, error.message, "danger");
    } else {
      window.ProjectHub.showToast("Password updated! Please log in.", "success");
      window.location.href = "login.html";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initPasswordToggles();
  syncHeaderAuthUI();
  initRegisterPage();
  initLoginPage();

  const headerLogoutBtn = document.getElementById("headerLogoutBtn");
  headerLogoutBtn?.addEventListener("click", logoutUser);
});

window.ProjectHubAuth = {
  getCurrentSessionAndProfile,
  ensureUserProfile,
  syncHeaderAuthUI,
  logoutUser
};

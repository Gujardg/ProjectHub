/* ============================================================================
   PROJECTHUB - Student Dashboard & My Projects (5 Sub-sections)
   ============================================================================ */

const TRACKING_STEPS = [
  "Request Submitted",
  "Under Review",
  "Quotation Sent",
  "Payment Completed",
  "Project Assigned",
  "Development Started",
  "Testing",
  "Completed",
  "Delivered"
];

async function initStudentDashboardPage() {
  const gate = document.getElementById("dashboardGateMessage");
  const content = document.getElementById("dashboardContent");
  if (!gate || !content) return;

  if (!window.ProjectHub.isSupabaseConfigured) {
    gate.innerHTML = `<h3>Supabase Not Configured</h3><p>Add your Supabase keys in <code>js/supabase-config.js</code>.</p>`;
    return;
  }

  const { user, profile } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
  if (!user) {
    window.location.href = "login.html?redirect=dashboard.html";
    return;
  }

  gate.classList.add("hidden");
  content.classList.remove("hidden");

  document.getElementById("dashStudentId").textContent = profile?.student_id || "Generating...";
  document.getElementById("dashStudentName").textContent = profile?.full_name || user.email.split("@")[0];
  if (profile?.education || profile?.college_name) {
    document.getElementById("dashAcademicSubtitle").textContent = `${profile.education || ""} ${profile.branch ? "• " + profile.branch : ""} ${profile.college_name ? "• " + profile.college_name : ""}`;
  }

  const supabase = window.ProjectHub.supabase;
  const [ordersRes, wishRes, customRes, payRes] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("payment_status", "paid"),
    supabase.from("wishlist").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("custom_requests").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("payments").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("payment_status", "paid")
  ]);

  document.getElementById("statPurchasesCount").textContent = ordersRes.count || 0;
  document.getElementById("statWishlistCount").textContent = wishRes.count || 0;
  document.getElementById("statCustomCount").textContent = customRes.count || 0;
  document.getElementById("statPaymentsCount").textContent = payRes.count || 0;
}

async function initMyProjectsPage() {
  const loading = document.getElementById("myProjectsLoading");
  const content = document.getElementById("myProjectsContent");
  if (!loading || !content) return;

  if (!window.ProjectHub.isSupabaseConfigured) {
    loading.innerHTML = `<h3>Supabase Not Configured</h3><p>Update <code>js/supabase-config.js</code> to load your student projects.</p>`;
    return;
  }

  const { user } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
  if (!user) {
    window.location.href = "login.html?redirect=my-projects.html";
    return;
  }

  loading.classList.add("hidden");
  content.classList.remove("hidden");

  // Setup 5 Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add("active");
    });
  });

  await loadMyProjectsData(user);
}

async function loadMyProjectsData(user) {
  const { supabase, escapeHtml, formatDate, formatINR, showToast } = window.ProjectHub;

  // A. My Purchases (Initially EMPTY)
  const { data: orders } = await supabase
    .from("orders")
    .select("*, projects(id, title, category, technology)")
    .eq("user_id", user.id)
    .eq("payment_status", "paid")
    .order("created_at", { ascending: false });

  const purchasesEl = document.getElementById("purchasesList");
  if (!orders || orders.length === 0) {
    purchasesEl.innerHTML = `
      <div class="empty-state-box">
        <div class="placeholder-icon-ring"><i class="fa-solid fa-bag-shopping"></i></div>
        <h3>No Purchased Projects Yet</h3>
        <p>When you purchase a ready-made project, your source code, documentation, installation guide, and support options will appear here.</p>
        <a href="explore-projects.html" class="btn btn-primary">Explore Projects</a>
      </div>
    `;
  } else {
    purchasesEl.innerHTML = `
      <div class="table-card"><div class="table-responsive"><table class="data-table">
        <thead><tr><th>Project Name</th><th>Purchase Date</th><th>Payment Status</th><th>Resources &amp; Support</th></tr></thead>
        <tbody>
          ${orders
            .map(
              (o) => `
              <tr>
                <td><strong>${escapeHtml(o.projects?.title || "Project")}</strong><br><small style="color:var(--secondary-text);">${escapeHtml(o.projects?.category || "")}</small></td>
                <td>${formatDate(o.created_at)}</td>
                <td><span class="status-badge badge-success">${escapeHtml(o.payment_status.toUpperCase())}</span></td>
                <td>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;">
                    <button type="button" class="btn btn-primary btn-sm dl-btn" data-project="${o.project_id}" data-res="source_code"><i class="fa-solid fa-code"></i> Source Code</button>
                    <button type="button" class="btn btn-secondary btn-sm dl-btn" data-project="${o.project_id}" data-res="documentation"><i class="fa-solid fa-file-pdf"></i> Documentation</button>
                    <button type="button" class="btn btn-secondary btn-sm dl-btn" data-project="${o.project_id}" data-res="installation_guide"><i class="fa-solid fa-book"></i> Installation Guide</button>
                    <a href="services.html#support" class="btn btn-secondary btn-sm"><i class="fa-solid fa-headset"></i> Technical Support</a>
                  </div>
                </td>
              </tr>
            `
            )
            .join("")}
        </tbody>
      </table></div></div>
    `;

    purchasesEl.querySelectorAll(".dl-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.ProjectHubPayment.downloadProtectedResource({
          projectId: btn.dataset.project,
          resourceType: btn.dataset.res
        });
      });
    });
  }

  // B. My Wishlist
  const { data: wishlistRows } = await supabase
    .from("wishlist")
    .select("*, projects(id, title, category, price, technology)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const wishlistEl = document.getElementById("wishlistContainer");
  if (!wishlistRows || wishlistRows.length === 0) {
    wishlistEl.innerHTML = `
      <div class="empty-state-box">
        <div class="placeholder-icon-ring"><i class="fa-regular fa-heart"></i></div>
        <h3>Your Wishlist Is Empty</h3>
        <p>Save favourite projects while browsing Explore Projects to quickly revisit them later.</p>
        <a href="explore-projects.html" class="btn btn-secondary">Browse Projects</a>
      </div>
    `;
  } else {
    wishlistEl.innerHTML = `
      <div class="projects-grid">
        ${wishlistRows
          .map(
            (w) => `
            <article class="card">
              <span class="status-badge badge-purple" style="margin-bottom:10px;">${escapeHtml(w.projects?.category || "")}</span>
              <h3 class="card-title">${escapeHtml(w.projects?.title || "Project")}</h3>
              <p class="card-text" style="margin-bottom:14px;">${escapeHtml(w.projects?.technology || "")}</p>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="color:var(--primary-purple);font-size:1.15rem;">${formatINR(w.projects?.price)}</strong>
                <div style="display:flex;gap:8px;">
                  <a href="project-details.html?id=${encodeURIComponent(w.project_id)}" class="btn btn-primary btn-sm">View</a>
                  <button type="button" class="btn btn-secondary btn-sm remove-wish-btn" data-id="${w.id}"><i class="fa-solid fa-trash"></i></button>
                </div>
              </div>
            </article>
          `
          )
          .join("")}
      </div>
    `;

    wishlistEl.querySelectorAll(".remove-wish-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await supabase.from("wishlist").delete().eq("id", btn.dataset.id).eq("user_id", user.id);
        showToast("Removed from wishlist.", "info");
        loadMyProjectsData(user);
      });
    });
  }

  // C. Custom Requests & D. Project Tracking
  const { data: customReqs } = await supabase
    .from("custom_requests")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const customEl = document.getElementById("customRequestsContainer");
  const trackingEl = document.getElementById("projectTrackingContainer");

  if (!customReqs || customReqs.length === 0) {
    customEl.innerHTML = `
      <div class="empty-state-box">
        <div class="placeholder-icon-ring"><i class="fa-solid fa-code-branch"></i></div>
        <h3>No Custom Requests Yet</h3>
        <p>Submit your own project topic and requirements for a personalized quotation and custom build.</p>
        <a href="custom-project.html" class="btn btn-primary">Build My Project</a>
      </div>
    `;
    trackingEl.innerHTML = `
      <div class="empty-state-box">
        <div class="placeholder-icon-ring"><i class="fa-solid fa-timeline"></i></div>
        <h3>No Active Project Tracking</h3>
        <p>Once you submit a custom project request, its 9-stage development timeline will appear here.</p>
      </div>
    `;
  } else {
    customEl.innerHTML = `
      <div class="table-card"><div class="table-responsive"><table class="data-table">
        <thead><tr><th>Request ID</th><th>Project Name</th><th>Request Date</th><th>Quotation</th><th>Approval</th><th>Payment</th><th>Actions</th></tr></thead>
        <tbody>
          ${customReqs
            .map((req) => {
              const hasQuote = req.quotation !== null && req.quotation !== undefined;
              return `
              <tr>
                <td><strong>${escapeHtml(req.request_code)}</strong></td>
                <td>${escapeHtml(req.project_title)}<br><small style="color:var(--secondary-text);">${escapeHtml(req.project_type)}</small></td>
                <td>${formatDate(req.created_at)}</td>
                <td>${hasQuote ? `<strong>${formatINR(req.quotation)}</strong>` : "Awaiting Quote"}</td>
                <td><span class="status-badge ${req.approval_status === "accepted" ? "badge-success" : req.approval_status === "rejected" ? "badge-danger" : "badge-warning"}">${escapeHtml(req.approval_status.toUpperCase())}</span></td>
                <td><span class="status-badge ${req.payment_status === "paid" ? "badge-success" : "badge-purple"}">${escapeHtml(req.payment_status.toUpperCase())}</span></td>
                <td>
                  <div style="display:flex;flex-wrap:wrap;gap:6px;">
                    ${
                      hasQuote && req.approval_status === "pending"
                        ? `<button type="button" class="btn btn-primary btn-sm accept-quote-btn" data-id="${req.id}">Accept</button>
                           <button type="button" class="btn btn-secondary btn-sm reject-quote-btn" data-id="${req.id}">Reject</button>`
                        : ""
                    }
                    ${
                      hasQuote && req.approval_status === "accepted" && req.payment_status !== "paid"
                        ? `<button type="button" class="btn btn-primary btn-sm pay-custom-btn" data-id="${req.id}">Pay Now</button>`
                        : ""
                    }
                    ${
                      req.payment_status === "paid" && req.delivery_source_path
                        ? `<button type="button" class="btn btn-secondary btn-sm dl-custom-btn" data-id="${req.id}" data-res="source_code">Download Code</button>`
                        : ""
                    }
                  </div>
                </td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table></div></div>
    `;

    customEl.querySelectorAll(".accept-quote-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await supabase.from("custom_requests").update({ approval_status: "accepted" }).eq("id", btn.dataset.id).eq("user_id", user.id);
        showToast("Quotation accepted! You can now complete payment.", "success");
        loadMyProjectsData(user);
      });
    });

    customEl.querySelectorAll(".reject-quote-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await supabase.from("custom_requests").update({ approval_status: "rejected" }).eq("id", btn.dataset.id).eq("user_id", user.id);
        showToast("Quotation rejected.", "info");
        loadMyProjectsData(user);
      });
    });

    customEl.querySelectorAll(".pay-custom-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const reqObj = customReqs.find((r) => r.id === btn.dataset.id);
        if (reqObj) {
          window.ProjectHubPayment.initiateCustomPayment(reqObj, () => loadMyProjectsData(user));
        }
      });
    });

    customEl.querySelectorAll(".dl-custom-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.ProjectHubPayment.downloadProtectedResource({
          customRequestId: btn.dataset.id,
          resourceType: btn.dataset.res
        });
      });
    });

    // D. Project Tracking Visual Timeline
    trackingEl.innerHTML = customReqs
      .map((req) => {
        const activeIdx = Math.max(0, TRACKING_STEPS.indexOf(req.request_status));
        return `
          <div class="tracking-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div>
                <span class="status-badge badge-purple">${escapeHtml(req.request_code)}</span>
                <h3 style="margin-top:6px;">${escapeHtml(req.project_title)}</h3>
              </div>
              <span class="status-badge badge-success">${escapeHtml(req.request_status)}</span>
            </div>
            <div class="timeline-stepper">
              ${TRACKING_STEPS.map((step, i) => {
                const cls = i < activeIdx ? "completed" : i === activeIdx ? "current" : "";
                return `
                  <div class="timeline-step ${cls}">
                    <div class="timeline-dot">${i < activeIdx ? '<i class="fa-solid fa-check"></i>' : i + 1}</div>
                    <div class="timeline-label">${escapeHtml(step)}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      })
      .join("");
  }

  // E. Payment History
  const { data: payments } = await supabase
    .from("payments")
    .select("*, orders(projects(title)), custom_requests(project_title)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const paymentsEl = document.getElementById("paymentHistoryContainer");
  if (!payments || payments.length === 0) {
    paymentsEl.innerHTML = `
      <div class="empty-state-box">
        <div class="placeholder-icon-ring"><i class="fa-solid fa-receipt"></i></div>
        <h3>No Payment History</h3>
        <p>Verified Razorpay transactions for ready-made or custom projects will appear here.</p>
      </div>
    `;
  } else {
    paymentsEl.innerHTML = `
      <div class="table-card"><div class="table-responsive"><table class="data-table">
        <thead><tr><th>Transaction ID</th><th>Order ID</th><th>Project Name</th><th>Amount</th><th>Payment Date</th><th>Status</th></tr></thead>
        <tbody>
          ${payments
            .map(
              (p) => `
              <tr>
                <td><code>${escapeHtml(p.transaction_id)}</code></td>
                <td><code>${escapeHtml(p.razorpay_order_id || p.order_id || "--")}</code></td>
                <td>${escapeHtml(p.orders?.projects?.title || p.custom_requests?.project_title || "ProjectHub Order")}</td>
                <td><strong>${formatINR(p.amount)}</strong></td>
                <td>${formatDate(p.created_at)}</td>
                <td><span class="status-badge badge-success">${escapeHtml(p.payment_status.toUpperCase())}</span></td>
              </tr>
            `
            )
            .join("")}
        </tbody>
      </table></div></div>
    `;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initStudentDashboardPage();
  initMyProjectsPage();
});

/* ============================================================================
   PROJECTHUB - Razorpay Payment Gateway & Secure Signed Downloads
   IMPORTANT: Never simulates payments. Uses Supabase Edge Functions for
   order creation, HMAC signature verification, and signed file downloads.
   ============================================================================ */

async function initiateRazorpayFlow({ paymentType, projectId = null, customRequestId = null, itemTitle = "ProjectHub Order", onSuccess = null }) {
  if (!window.ProjectHub.ensureSupabaseReady()) return;

  const { user, profile } = await window.ProjectHubAuth.getCurrentSessionAndProfile();
  if (!user) {
    window.ProjectHub.showToast("Please log in to complete your purchase.", "warning");
    setTimeout(() => {
      window.location.href = `login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    }, 750);
    return;
  }

  if (typeof window.Razorpay === "undefined") {
    window.ProjectHub.showToast("Razorpay checkout script failed to load. Check internet connection.", "error");
    return;
  }

  const supabase = window.ProjectHub.supabase;

  try {
    window.ProjectHub.showToast("Creating secure payment order...", "info");

    const { data: orderData, error: fnError } = await supabase.functions.invoke("create-razorpay-order", {
      body: {
        payment_type: paymentType,
        project_id: projectId,
        custom_request_id: customRequestId
      }
    });

    if (fnError || !orderData?.razorpay_order_id) {
      throw new Error(orderData?.error || fnError?.message || "Payment order creation failed.");
    }

    const options = {
      key: orderData.razorpay_key_id,
      amount: orderData.amount,
      currency: orderData.currency || "INR",
      name: "PROJECTHUB",
      description: itemTitle,
      order_id: orderData.razorpay_order_id,
      prefill: {
        name: profile?.full_name || "",
        email: profile?.email || user.email || "",
        contact: profile?.mobile || ""
      },
      theme: {
        color: "#6C22C9"
      },
      handler: async function (response) {
        try {
          const { data: verifyData, error: verifyErr } = await supabase.functions.invoke("verify-razorpay-payment", {
            body: {
              payment_type: paymentType,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            }
          });

          if (verifyErr || !verifyData?.verified) {
            throw new Error(verifyData?.error || verifyErr?.message || "Payment signature verification failed.");
          }

          window.ProjectHub.showToast("Payment verified! Resources unlocked.", "success");
          if (typeof onSuccess === "function") {
            onSuccess();
          } else {
            setTimeout(() => {
              window.location.href = "my-projects.html";
            }, 900);
          }
        } catch (err) {
          window.ProjectHub.showToast(err.message || "Payment verification failed.", "error");
        }
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (resp) {
      window.ProjectHub.showToast(resp.error?.description || "Payment failed or cancelled.", "error");
    });
    rzp.open();
  } catch (err) {
    window.ProjectHub.showToast(err.message || "Could not initiate payment.", "error");
  }
}

async function downloadProtectedResource({ projectId = null, customRequestId = null, resourceType }) {
  if (!window.ProjectHub.ensureSupabaseReady()) return;

  try {
    const { data, error } = await window.ProjectHub.supabase.functions.invoke("get-signed-download", {
      body: {
        project_id: projectId,
        custom_request_id: customRequestId,
        resource_type: resourceType
      }
    });

    if (error || !data?.signed_url) {
      throw new Error(data?.error || error?.message || "Could not fetch protected file.");
    }

    window.open(data.signed_url, "_blank", "noopener,noreferrer");
  } catch (err) {
    window.ProjectHub.showToast(err.message || "Download denied.", "error");
  }
}

window.ProjectHubPayment = {
  initiateReadyMadePayment(project) {
    return initiateRazorpayFlow({
      paymentType: "ready_made",
      projectId: project.id,
      itemTitle: project.title
    });
  },
  initiateCustomPayment(customReq, onSuccess) {
    return initiateRazorpayFlow({
      paymentType: "custom",
      customRequestId: customReq.id,
      itemTitle: `${customReq.request_code}: ${customReq.project_title}`,
      onSuccess
    });
  },
  downloadProtectedResource
};

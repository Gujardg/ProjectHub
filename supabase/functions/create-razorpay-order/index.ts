// ============================================================================
// Supabase Edge Function: create-razorpay-order
// Creates a Razorpay order securely on the server using RAZORPAY_KEY_SECRET
// Supports both Ready-Made Project purchases and Custom Project quotations
// ============================================================================

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

function getCorsHeaders(req: Request): Record<string, string> {
  const allowedRaw = Deno.env.get("ALLOWED_ORIGIN") || "*";
  const allowedList = allowedRaw.split(",").map((o) => o.trim()).filter(Boolean);
  const reqOrigin = req.headers.get("Origin") || "";
  const origin = allowedList.includes("*")
    ? "*"
    : allowedList.includes(reqOrigin)
    ? reqOrigin
    : allowedList[0];

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Vary": "Origin",
  };
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const razorpayKeyId = Deno.env.get("RAZORPAY_KEY_ID");
    const razorpayKeySecret = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!razorpayKeyId || !razorpayKeySecret) {
      return new Response(JSON.stringify({ error: "Razorpay server credentials are not configured." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify authenticated user
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const { payment_type, project_id, custom_request_id } = await req.json();

    let amountInRupees = 0;
    let receipt = "";
    let recordId = "";

    if (payment_type === "ready_made") {
      if (!project_id) {
        return new Response(JSON.stringify({ error: "project_id is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: project, error: projError } = await adminClient
        .from("projects")
        .select("id, title, price, is_published")
        .eq("id", project_id)
        .eq("is_published", true)
        .single();

      if (projError || !project) {
        return new Response(JSON.stringify({ error: "Project not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Prevent duplicate purchases for already-paid ready-made projects
      const { data: existingPaidOrder } = await adminClient
        .from("orders")
        .select("id")
        .eq("user_id", user.id)
        .eq("project_id", project_id)
        .eq("payment_status", "paid")
        .limit(1)
        .maybeSingle();

      if (existingPaidOrder) {
        return new Response(JSON.stringify({ error: "You have already purchased this project." }), {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      amountInRupees = Number(project.price);
      receipt = `proj_${project.id.slice(0, 8)}_${Date.now()}`;
    } else if (payment_type === "custom") {
      if (!custom_request_id) {
        return new Response(JSON.stringify({ error: "custom_request_id is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: customReq, error: reqError } = await adminClient
        .from("custom_requests")
        .select("id, request_code, user_id, quotation, approval_status, payment_status")
        .eq("id", custom_request_id)
        .eq("user_id", user.id)
        .single();

      if (reqError || !customReq) {
        return new Response(JSON.stringify({ error: "Custom project request not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (customReq.payment_status === "paid") {
        return new Response(JSON.stringify({ error: "This custom project request is already paid." }), {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (customReq.approval_status !== "accepted" || !customReq.quotation) {
        return new Response(JSON.stringify({ error: "Quotation must be accepted before payment" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      amountInRupees = Number(customReq.quotation);
      receipt = `cust_${customReq.request_code}_${Date.now()}`;
    } else {
      return new Response(JSON.stringify({ error: "Invalid payment_type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (amountInRupees <= 0) {
      return new Response(JSON.stringify({ error: "Amount must be greater than zero" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create order on Razorpay API
    const basicAuth = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(amountInRupees * 100),
        currency: "INR",
        receipt,
        notes: {
          user_id: user.id,
          payment_type,
          project_id: project_id || "",
          custom_request_id: custom_request_id || "",
        },
      }),
    });

    const rzpOrder = await rzpRes.json();
    if (!rzpRes.ok) {
      return new Response(JSON.stringify({ error: rzpOrder.error?.description || "Razorpay order creation failed" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (payment_type === "ready_made") {
      const { data: orderRow, error: orderErr } = await adminClient
        .from("orders")
        .insert({
          user_id: user.id,
          project_id,
          amount: amountInRupees,
          razorpay_order_id: rzpOrder.id,
          payment_status: "pending",
          order_status: "created",
        })
        .select("id")
        .single();

      if (orderErr) throw orderErr;
      recordId = orderRow.id;
    } else {
      const { error: updateErr } = await adminClient
        .from("custom_requests")
        .update({
          razorpay_order_id: rzpOrder.id,
          payment_status: "pending",
        })
        .eq("id", custom_request_id)
        .eq("user_id", user.id);

      if (updateErr) throw updateErr;
      recordId = custom_request_id;
    }

    return new Response(
      JSON.stringify({
        razorpay_order_id: rzpOrder.id,
        razorpay_key_id: razorpayKeyId,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        record_id: recordId,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

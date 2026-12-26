// ============================================================================
// Supabase Edge Function: verify-razorpay-payment
// Verifies Razorpay HMAC-SHA256 signature on the server and unlocks resources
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

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function computeHmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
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

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const razorpayKeySecret = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey || !razorpayKeySecret) {
      return new Response(JSON.stringify({ error: "Server payment configuration is incomplete." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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

    const {
      payment_type,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return new Response(JSON.stringify({ error: "Incomplete Razorpay payment payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const expectedSignature = await computeHmacSha256Hex(
      razorpayKeySecret,
      `${razorpay_order_id}|${razorpay_payment_id}`
    );

    if (!timingSafeEqualHex(expectedSignature, razorpay_signature)) {
      return new Response(JSON.stringify({ error: "Invalid payment signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    if (payment_type === "ready_made") {
      const { data: orderRow, error: orderErr } = await adminClient
        .from("orders")
        .update({
          razorpay_payment_id,
          payment_status: "paid",
          order_status: "completed",
          updated_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", razorpay_order_id)
        .eq("user_id", user.id)
        .select("id, amount")
        .single();

      if (orderErr || !orderRow) {
        return new Response(JSON.stringify({ error: "Order not found for verification" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      await adminClient.from("payments").upsert(
        {
          user_id: user.id,
          order_id: orderRow.id,
          transaction_id: razorpay_payment_id,
          razorpay_order_id,
          razorpay_signature,
          amount: orderRow.amount,
          payment_type: "ready_made",
          payment_status: "paid",
        },
        { onConflict: "transaction_id" }
      );
    } else if (payment_type === "custom") {
      const { data: customRow, error: custErr } = await adminClient
        .from("custom_requests")
        .update({
          payment_status: "paid",
          request_status: "Payment Completed",
          updated_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", razorpay_order_id)
        .eq("user_id", user.id)
        .select("id, quotation")
        .single();

      if (custErr || !customRow) {
        return new Response(JSON.stringify({ error: "Custom request not found for verification" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      await adminClient.from("payments").upsert(
        {
          user_id: user.id,
          custom_request_id: customRow.id,
          transaction_id: razorpay_payment_id,
          razorpay_order_id,
          razorpay_signature,
          amount: customRow.quotation,
          payment_type: "custom",
          payment_status: "paid",
        },
        { onConflict: "transaction_id" }
      );
    }

    return new Response(JSON.stringify({ verified: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

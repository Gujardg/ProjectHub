// ============================================================================
// Supabase Edge Function: razorpay-webhook
// Server-to-server webhook verification for asynchronous Razorpay events
// ============================================================================

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function verifyWebhookSignature(body: string, signature: string, secret: string): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  const computed = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return computed === signature;
}

serve(async (req) => {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";
    const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET")!;

    const isValid = await verifyWebhookSignature(rawBody, signature, webhookSecret);
    if (!isValid) {
      return new Response(JSON.stringify({ error: "Invalid webhook signature" }), { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      const rzpOrderId = payment.order_id;
      const notes = payment.notes || {};

      if (notes.payment_type === "ready_made") {
        const { data: orderRow } = await adminClient
          .from("orders")
          .update({
            razorpay_payment_id: payment.id,
            payment_status: "paid",
            order_status: "completed",
          })
          .eq("razorpay_order_id", rzpOrderId)
          .select("id, user_id, amount")
          .single();

        if (orderRow) {
          await adminClient.from("payments").upsert(
            {
              user_id: orderRow.user_id,
              order_id: orderRow.id,
              transaction_id: payment.id,
              razorpay_order_id: rzpOrderId,
              amount: orderRow.amount,
              payment_type: "ready_made",
              payment_status: "paid",
            },
            { onConflict: "transaction_id" }
          );
        }
      } else if (notes.payment_type === "custom") {
        const { data: customRow } = await adminClient
          .from("custom_requests")
          .update({
            payment_status: "paid",
            request_status: "Payment Completed",
          })
          .eq("razorpay_order_id", rzpOrderId)
          .select("id, user_id, quotation")
          .single();

        if (customRow) {
          await adminClient.from("payments").upsert(
            {
              user_id: customRow.user_id,
              custom_request_id: customRow.id,
              transaction_id: payment.id,
              razorpay_order_id: rzpOrderId,
              amount: customRow.quotation,
              payment_type: "custom",
              payment_status: "paid",
            },
            { onConflict: "transaction_id" }
          );
        }
      }
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});

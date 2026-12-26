// ============================================================================
// Supabase Edge Function: get-signed-download
// Issues short-lived signed download URLs ONLY if the student has paid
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

    const { project_id, custom_request_id, resource_type } = await req.json();
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    let storagePath = "";

    if (project_id) {
      // Verify paid order for this student & project
      const { data: paidOrder } = await adminClient
        .from("orders")
        .select("id")
        .eq("user_id", user.id)
        .eq("project_id", project_id)
        .eq("payment_status", "paid")
        .limit(1)
        .maybeSingle();

      if (!paidOrder) {
        return new Response(JSON.stringify({ error: "Purchase required to access private resources." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: project } = await adminClient
        .from("projects")
        .select("source_code_path, documentation_path, installation_guide_path")
        .eq("id", project_id)
        .single();

      if (!project) {
        return new Response(JSON.stringify({ error: "Project not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (resource_type === "source_code") storagePath = project.source_code_path || "";
      if (resource_type === "documentation") storagePath = project.documentation_path || "";
      if (resource_type === "installation_guide") storagePath = project.installation_guide_path || "";
    } else if (custom_request_id) {
      const { data: customReq } = await adminClient
        .from("custom_requests")
        .select("delivery_source_path, delivery_docs_path, payment_status, request_status")
        .eq("id", custom_request_id)
        .eq("user_id", user.id)
        .single();

      if (!customReq || customReq.payment_status !== "paid") {
        return new Response(JSON.stringify({ error: "Verified payment required to download deliverables." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (resource_type === "source_code") storagePath = customReq.delivery_source_path || "";
      if (resource_type === "documentation") storagePath = customReq.delivery_docs_path || "";
    }

    if (!storagePath) {
      return new Response(JSON.stringify({ error: "Requested resource file is not uploaded yet." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: signedData, error: signedErr } = await adminClient.storage
      .from("project-resources")
      .createSignedUrl(storagePath, 120);

    if (signedErr || !signedData) {
      return new Response(JSON.stringify({ error: "Could not generate signed download link." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ signed_url: signedData.signedUrl }), {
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

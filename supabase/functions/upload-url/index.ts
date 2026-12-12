// Gives a signed upload URL to a logged-in admin of the site.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Only lesson material types: no html/js/svg, so nobody can host a page on the site.
const OK_EXT = new Set(["pdf", "ppt", "pptx", "pps", "ppsx", "doc", "docx", "mp4", "webm", "mov", "m4v", "png", "jpg", "jpeg", "webp", "gif"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { token, name } = await req.json();
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: ok } = await sb.rpc("fe_is_admin", { tok: String(token || "") });
    if (!ok) return new Response(JSON.stringify({ error: "denied" }), { status: 403, headers: { ...cors, "Content-Type": "application/json" } });
    const ext = (String(name || "").match(/\.([a-z0-9]{1,5})$/i)?.[1] || "").toLowerCase();
    if (!OK_EXT.has(ext)) return new Response(JSON.stringify({ error: "bad_type" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    const path = `u/${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { data, error } = await sb.storage.from("secure").createSignedUploadUrl(path);
    if (error) throw error;
    return new Response(JSON.stringify({ path, token: data.token }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});

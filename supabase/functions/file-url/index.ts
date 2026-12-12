// Gives a short-lived link to a lesson file, only to a signed-in, not blocked account.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { token, id } = await req.json();
    const fid = String(id || "");
    if (!fid || fid.length > 200 || fid.includes("..")) return json({ error: "bad_id" }, 400);
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    // a plain link only for admins, and for Word/PowerPoint (the Microsoft viewer needs one)
    const office = /\.(pptx?|ppsx?|docx?)$/i.test(fid);
    const { data: ok } = await sb.rpc(office ? "fe_file_ok" : "fe_is_admin", { tok: String(token || "") });
    if (!ok) return json({ error: "denied" }, 403);
    const path = fid.startsWith("u/") ? fid : "b/" + fid;
    const { data, error } = await sb.storage.from("secure").createSignedUrl(path, office ? 300 : 3600);
    if (error) return json({ error: "not_found" }, 404);
    return json({ url: data.signedUrl });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

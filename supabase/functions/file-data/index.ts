// Sends a lesson file encrypted (AES-CTR, a new key for every request) to a signed-in, not blocked account.
// There is no link to the file itself, so it cannot be opened or saved outside the site.
import { createClient } from "npm:@supabase/supabase-js@2";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "x-k, x-t",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { token, id } = await req.json();
    const fid = String(id || "");
    if (!fid || fid.length > 200 || fid.includes("..")) return json({ error: "bad_id" }, 400);
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: ok } = await sb.rpc("fe_file_ok", { tok: String(token || "") });
    if (!ok) return json({ error: "denied" }, 403);
    const path = fid.startsWith("u/") ? fid : "b/" + fid;
    const { data, error } = await sb.storage.from("secure").download(path);
    if (error || !data) return json({ error: "not_found" }, 404);
    const raw = crypto.getRandomValues(new Uint8Array(32));
    const key = await crypto.subtle.importKey("raw", raw, "AES-CTR", false, ["encrypt"]);
    const iv = new Uint8Array(16);
    const enc = await crypto.subtle.encrypt({ name: "AES-CTR", counter: iv, length: 64 }, key, await data.arrayBuffer());
    return new Response(enc, { headers: { ...cors, "Content-Type": "application/octet-stream", "Cache-Control": "no-store", "x-k": encodeBase64(raw), "x-t": data.type || "application/octet-stream" } });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

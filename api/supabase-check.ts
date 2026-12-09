import { createRequestSupabase } from "../server/supabase";

export default async function supabaseCheck(_req: any, res: any) {
  try {
    const supabase = createRequestSupabase();
    const { count, error } = await supabase.from("site_settings").select("key", { count: "exact", head: true });
    if (error) return res.status(502).json({ status: "error", source: "supabase", message: error.message });
    return res.status(200).json({ status: "ok", source: "supabase", siteSettings: count ?? 0 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur de connexion inconnue.";
    console.error("supabase-check failed:", message);
    return res.status(502).json({ status: "error", source: "supabase", message });
  }
}

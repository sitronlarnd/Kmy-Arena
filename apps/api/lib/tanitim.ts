import "server-only";
import { tanitimEpostasi, type TanitimAdimi, type TanitimAlici, type TanitimGonderen } from "@kmy/shared";
import { servisIstemcisi } from "./supabase";

/** Çıkış bağlantısının kökü: canlıda Vercel'in üretim adresi, yerelde istek adresi. */
const apiAdresi = (): string =>
  process.env.API_ADRESI ?? process.env.NEXT_PUBLIC_API_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3001");

interface Is { gonderim: number; adim: TanitimAdimi; aday: TanitimAlici & { eposta: string } }

/** Sıradaki tanıtım e-postalarını gönderir (hafta içi, mesai saatinde çalışan cron). */
export async function tanitimGonder(enCok = 5): Promise<{ gonderilen: number; hata: number; neden?: string }> {
  const anahtar = process.env.RESEND_API_KEY;
  // Anahtar yokken aday seçilmez; yoksa sınır boşa harcanır
  if (!anahtar) return { gonderilen: 0, hata: 0, neden: "RESEND_API_KEY yok" };
  const s = servisIstemcisi();
  const { data: ayar, error: e1 } = await s.from("tanitim_ayar").select("*").single();
  if (e1) throw e1;
  const { data, error } = await s.rpc("sistem_tanitim_sec", { p_adet: enCok });
  if (error) throw error;
  let gonderilen = 0, hata = 0;
  for (const x of (data ?? []) as Is[]) {
    const p = tanitimEpostasi(x.adim, ayar as TanitimGonderen, x.aday, apiAdresi());
    let sonuc: { ok: boolean; id: string | null; hata: string | null };
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${anahtar}`, "content-type": "application/json", "idempotency-key": `tanitim-${x.gonderim}` },
        body: JSON.stringify({
          from: process.env.TANITIM_GONDEREN ?? process.env.EPOSTA_GONDEREN ?? "KMY Arena <bildirim@kmyai.cloud>",
          to: [x.aday.eposta], reply_to: ayar.yanit_adresi, subject: p.konu, text: p.metin, html: p.html,
          headers: { "List-Unsubscribe": `<${p.cikis}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
        }),
      });
      const j = (await r.json().catch(() => ({}))) as { id?: string; message?: string };
      sonuc = { ok: r.ok, id: j.id ?? null, hata: r.ok ? null : `${r.status} ${j.message ?? ""}` };
    } catch (h) {
      sonuc = { ok: false, id: null, hata: h instanceof Error ? h.message : "bağlantı" };
    }
    await s.rpc("sistem_tanitim_sonuc", { p_gonderim: x.gonderim, p_basarili: sonuc.ok, p_hata: sonuc.hata, p_saglayici: sonuc.id });
    if (sonuc.ok) gonderilen++; else hata++;
    await new Promise((r) => setTimeout(r, 600)); // Resend: saniyede en çok 2 istek
  }
  return { gonderilen, hata };
}

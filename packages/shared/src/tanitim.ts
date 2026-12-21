/** Dershane tanıtım e-postası: kişiselleştirme ve HTML/metin çıktısı (API cron'u ve panel önizlemesi ortak kullanır). */

export interface TanitimAdimi { gun: number; konu: string; govde: string }
export interface TanitimGonderen { unvan: string; mersis: string; adres: string; telefon: string; yanit_adresi: string; imza: string; site: string }
export interface TanitimAlici { dershane_adi: string; sehir?: string | null; yetkili?: string | null; kod: string }

export const TANITIM_DEGISKENLERI = ["dershane", "sehir", "yetkili", "imza", "demo", "pilot"] as const;

const kacis = (x: string): string => x.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Metindeki tanınmayan {değişken} adları (yazım hatası yakalamak için). */
export function bilinmeyenDegiskenler(metin: string): string[] {
  return [...metin.matchAll(/\{(\w*)\}/g)].map((m) => m[1] as string).filter((x) => !(TANITIM_DEGISKENLERI as readonly string[]).includes(x));
}

export function tanitimEpostasi(a: Pick<TanitimAdimi, "konu" | "govde">, g: TanitimGonderen, k: TanitimAlici, apiAdresi: string): { konu: string; metin: string; html: string; cikis: string } {
  const site = g.site.replace(/\/+$/, "");
  const cikis = `${apiAdresi.replace(/\/+$/, "")}/api/tanitim/cikis?k=${encodeURIComponent(k.kod)}`;
  const d: Record<string, string> = {
    dershane: k.dershane_adi, sehir: k.sehir ?? "", yetkili: k.yetkili?.trim() || "Yetkili", imza: g.imza, demo: `${site}/demo`, pilot: `${site}/#teklif`,
  };
  const doldur = (x: string): string => x.replace(/\{(\w+)\}/g, (_, v: string) => d[v] ?? "");
  // Konu satırına satır sonu sızmasın
  const konu = doldur(a.konu).replace(/\s+/g, " ").trim();
  const govde = doldur(a.govde).trim();
  const kunye = [g.unvan, g.mersis && `MERSİS: ${g.mersis}`, g.adres, g.telefon, g.yanit_adresi].filter(Boolean).join(" · ");
  const metin = `${govde}\n\n—\n${kunye}\nBu iletileri almak istemiyorsanız: ${cikis}`;
  const paragraf = kacis(govde).split(/\n{2,}/).map((p) =>
    `<p style="margin:0 0 16px">${p.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#6246ea">$1</a>').replace(/\n/g, "<br>")}</p>`).join("");
  const html = `<!doctype html><html lang="tr"><body style="margin:0;background:#fff"><div style="max-width:600px;margin:0;padding:24px;font:16px/1.55 -apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1d1a33">${paragraf}<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid #e6e3f5;font-size:12px;line-height:1.5;color:#6a6788">${kacis(kunye)}<br><a href="${kacis(cikis)}" style="color:#6a6788">Bu iletileri almak istemiyorum</a></p></div></body></html>`;
  return { konu, metin, html, cikis };
}

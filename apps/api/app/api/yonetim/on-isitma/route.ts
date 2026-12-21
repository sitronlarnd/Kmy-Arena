import type { NextResponse } from "next/server";
import { mufredatGetir } from "@/lib/ayarlar";
import { govdeOku, guvenli, IstemciHatasi, json, onUcus } from "@/lib/http";
import { ciftleriDoldur, havuzDoldurIsi } from "@/lib/isler";
import { yonetimYetkisi } from "@/lib/yonetim-yetki";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
export const OPTIONS = onUcus;

/**
 * Havuz doldurma: seçilen kazanımların bantlarına şablondan soru üretir
 * (yapay zekâ çağrısı yok). `tumu: true` gece işini hemen çalıştırır.
 * Yetki: CRON_SECRET veya merkez.ai_yonet.
 * Gövde: { kazanimKodlari?: string[], dersKodu?: string, bantlar?: number[], adet?: number, tumu?: boolean }
 */
export async function POST(istek: Request): Promise<NextResponse> {
  return guvenli(async () => {
    await yonetimYetkisi(istek, "merkez.ai_yonet");
    const g = await govdeOku(istek);
    if (g.tumu === true) return json(await havuzDoldurIsi());
    const m = await mufredatGetir();
    let kazanimlar = [...m.kazanimlar.values()];
    if (Array.isArray(g.kazanimKodlari) && g.kazanimKodlari.length > 0) {
      const kodlar = new Set(g.kazanimKodlari.map(String));
      kazanimlar = kazanimlar.filter((k) => kodlar.has(k.kod));
    } else if (typeof g.dersKodu === "string") {
      const d = m.dersKodla.get(g.dersKodu);
      kazanimlar = d ? (m.derseGore.get(d.id) ?? []) : [];
    }
    const bantlar = Array.isArray(g.bantlar) ? g.bantlar.map(Number).filter((b) => b >= 1 && b <= 5) : [1, 2, 3];
    const adet = Math.min(20, Math.max(1, Number(g.adet) || 5));
    if (kazanimlar.length === 0) throw new IstemciHatasi("soru.kazanimYok", 404);
    const ciftler = kazanimlar.flatMap((k) => bantlar.map((bant) => ({ kazanim: k, bant, adet })));
    return json(await ciftleriDoldur(ciftler, 200_000));
  });
}

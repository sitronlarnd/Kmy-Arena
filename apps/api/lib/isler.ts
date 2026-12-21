import "server-only";
import { randomInt } from "node:crypto";
import { HAVUZ_AYARLARI, olculmusZorluk, type CevapSonucu } from "@kmy/shared";
import { sablondanUret, sablonZorlugu } from "@kmy/shared/sablon";
import { mufredatGetir, type MufredatKazanimi } from "./ayarlar";
import { bankaKayitlari, sorudanKayit, sorulariYaz, type SoruKaydi } from "./havuz";
import { servisIstemcisi } from "./supabase";

export interface UretimOzeti {
  /** Eksiği olan (kazanım, bant) sayısı */
  ciftSayisi: number;
  eklenen: number;
  bankadan: number;
  sureMs: number;
}

/** Verilen (kazanım, bant) çiftlerini şablonlardan toplu doldurur. */
export async function ciftleriDoldur(ciftler: ReadonlyArray<{ kazanim: MufredatKazanimi; bant: number; adet: number }>, butceMs: number): Promise<UretimOzeti> {
  const bas = Date.now();
  const bankadan = await sorulariYaz(await bankaKayitlari());
  let eklenen = 0;
  let islenen = 0;
  let kova: SoruKaydi[] = [];
  const bosalt = async () => {
    eklenen += await sorulariYaz(kova);
    kova = [];
  };
  for (const { kazanim: k, bant, adet } of ciftler) {
    if (Date.now() - bas > butceMs) break;
    // Bandın iki zorluğu: 1 → 1-2, 2 → 3-4, …
    for (const z of [bant * 2 - 1, bant * 2]) {
      kova.push(...sablondanUret(k.kod, k.sinav, z, Math.ceil(adet / 2), randomInt(2 ** 31)).map((q) => sorudanKayit(k, q)));
    }
    islenen++;
    if (kova.length >= 400) await bosalt();
  }
  await bosalt();
  return { ciftSayisi: islenen, eklenen, bankadan, sureMs: Date.now() - bas };
}

/**
 * Gece işi: müfredatın tamamında (kazanım, bant) başına en az `sogukHedef`,
 * son 7 günde çözülen kazanımlarda `aktifHedef` soru olsun. Dış API çağrısı yapmaz.
 */
export async function havuzDoldurIsi(butceMs = 200_000): Promise<UretimOzeti> {
  const { aktifHedef, sogukHedef } = HAVUZ_AYARLARI;
  const s = servisIstemcisi();
  const m = await mufredatGetir();
  const stok = new Map<string, number>();
  for (let i = 0; ; i += 1000) {
    const { data, error } = await s.rpc("sistem_havuz_durumu").range(i, i + 999);
    if (error) throw error;
    for (const r of (data ?? []) as Array<{ kazanim_id: string; zorluk_bandi: number; dogrulanmis: number }>) stok.set(`${r.kazanim_id}:${r.zorluk_bandi}`, Number(r.dogrulanmis));
    if ((data ?? []).length < 1000) break;
  }
  const aktif = await s.from("cevap").select("kazanim_id").gte("olusturma", new Date(Date.now() - 7 * 86_400_000).toISOString()).limit(10_000);
  const aktifler = new Set((aktif.data ?? []).map((r) => r.kazanim_id as string));
  const ciftler = [...m.kazanimlar.values()].flatMap((kazanim) =>
    [1, 2, 3, 4, 5].flatMap((bant) => {
      // Şablonu bu zorluğa çıkmayan kazanımda bant hiç dolmaz; her gece boşuna üretilmesin
      if (Math.abs(sablonZorlugu(kazanim.kod, bant * 2 - 0.5) - (bant * 2 - 0.5)) > 0.5) return [];
      const adet = (aktifler.has(kazanim.id) ? aktifHedef : sogukHedef) - (stok.get(`${kazanim.id}:${bant}`) ?? 0);
      return adet > 0 ? [{ kazanim, bant, adet, oncelik: adet + (aktifler.has(kazanim.id) ? 100 : 0) }] : [];
    }));
  ciftler.sort((a, b) => b.oncelik - a.oncelik);
  return ciftleriDoldur(ciftler, butceMs);
}

/** Cron: 20+ cevaplı soruların gerçek zorluğunu yeniden hesapla; çok hata bildirilenleri akıştan çek. */
export async function kalibrasyonIsi(): Promise<{ kalibre: number; cekilen: number }> {
  const s = servisIstemcisi();
  const { data: sorular, error } = await s
    .from("soru")
    .select("id, cevap_sayisi")
    .eq("durum", "dogrulandi")
    .gte("cevap_sayisi", 20)
    .order("son_gosterim", { ascending: false })
    .limit(400);
  if (error) throw error;
  let kalibre = 0;
  for (const sr of sorular ?? []) {
    const { data: cevaplar } = await s.from("cevap").select("theta_once, dogru_mu, secilen").eq("soru_id", sr.id).limit(2000);
    const veri = (cevaplar ?? [])
      .filter((c) => c.theta_once !== null)
      .map((c) => ({ theta: Number(c.theta_once), sonuc: (c.dogru_mu ? "dogru" : c.secilen ? "yanlis" : "bos") as CevapSonucu }));
    const k = olculmusZorluk(veri);
    if (k) {
      await s.from("soru").update({ olculmus_zorluk: Math.min(10, Math.max(1, k.zorluk)) }).eq("id", sr.id);
      kalibre++;
    }
  }
  // Hata bildirimi oranı eşiği aşan sorular incelemeye kadar akıştan çekilir
  const { data: supheli } = await s
    .from("soru")
    .select("id, hata_bildirim_sayisi, gosterim_sayisi")
    .eq("durum", "dogrulandi")
    .gte("hata_bildirim_sayisi", 3)
    .limit(200);
  let cekilen = 0;
  for (const sr of supheli ?? []) {
    if (sr.hata_bildirim_sayisi / Math.max(1, sr.gosterim_sayisi) >= HAVUZ_AYARLARI.hataOraniEsigi) {
      await s.from("soru").update({ durum: "emekli", red_nedeni: "hata bildirimi eşiği aşıldı; inceleme bekliyor" }).eq("id", sr.id);
      cekilen++;
    }
  }
  return { kalibre, cekilen };
}

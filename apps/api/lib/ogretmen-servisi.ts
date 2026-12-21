import "server-only";
import { randomInt } from "node:crypto";
import { FOTO_COZUM_V1, GORSEL_OKUMA_V1, jsonAyikla } from "@kmy/ai";
import { SIKLAR, sinirla, type Sik } from "@kmy/shared";
import { sablondanUret } from "@kmy/shared/sablon";
import { aiAyarlari, mufredatGetir } from "./ayarlar";
import { sorudanKayit } from "./havuz";
import { IstemciHatasi } from "./http";
import { kmyai, kmyaiErisilebilir } from "./kmyai";
import { servisIstemcisi } from "./supabase";

/** Öğretmen araçları: şablondan ödev/turnuva sorusu üretme (onaya düşer) ve fotoğraftan soru okuma. */
export interface Ogretmen { id: string; dershaneId: string }

export async function ogretmenGetir(kullaniciId: string, yetki: "soru.ai_uret" | "soru.yukle"): Promise<Ogretmen> {
  const s = servisIstemcisi();
  const [{ data: k }, { data: var_ }] = await Promise.all([
    s.from("kullanici").select("id, dershane_id, tur, silinme_talebi").eq("id", kullaniciId).maybeSingle(),
    s.rpc("sistem_yetkisi_var", { p_kullanici: kullaniciId, p_yetki: yetki }),
  ]);
  if (!k?.dershane_id || k.tur !== "personel" || k.silinme_talebi || var_ !== true) throw new IstemciHatasi("panel.yetkisiz", 403);
  return { id: k.id as string, dershaneId: k.dershane_id as string };
}

function aiHazir() {
  const istemci = kmyai();
  if (!istemci || !kmyaiErisilebilir()) throw new IstemciHatasi("asistan.mesgul", 503);
  return istemci;
}

/** Şablondan soru: yapay zekâ kullanmaz; sorular öğretmenin onayına düşer. */
export async function soruUrettir(o: Ogretmen, g: { kazanimId: string; zorluk: number; adet: number }): Promise<{ uretilen: number }> {
  const k = (await mufredatGetir()).kazanimlar.get(g.kazanimId);
  if (!k) throw new IstemciHatasi("soru.kazanimYok", 404);
  const s = servisIstemcisi();
  const { data: eski } = await s.from("soru").select("imza").eq("ogretmen_id", o.id).eq("kazanim_id", k.id).not("imza", "is", null).limit(1000);
  const gorulen = new Set((eski ?? []).map((x) => x.imza as string));
  const adet = sinirla(Math.round(g.adet), 1, 20);
  const kayitlar = sablondanUret(k.kod, k.sinav, sinirla(Math.round(g.zorluk), 1, 10), Math.min(200, gorulen.size + adet * 2), randomInt(2 ** 31))
    .map((q) => sorudanKayit(k, q))
    .filter((x) => !gorulen.has(x.imza))
    .slice(0, adet)
    .map((x) => ({ ...x, kaynak: "ogretmen", dershane_id: o.dershaneId, ogretmen_id: o.id, durum: "uretildi", paylasim: "kendim" }));
  if (kayitlar.length === 0) return { uretilen: 0 };
  const { error } = await s.from("soru").insert(kayitlar);
  if (error) throw error;
  return { uretilen: kayitlar.length };
}

/** Fotoğraf / PDF sayfası görüntüsünden soru metni, şıklar ve kazanım önerisi (kaydetmez; öğretmen düzeltip kaydeder). */
export async function fotograftanOku(o: Ogretmen, gorselBase64: string): Promise<Record<string, unknown>> {
  const istemci = aiHazir();
  const ayar = await aiAyarlari();
  const veri = gorselBase64.replace(/^data:image\/\w+;base64,/, "");
  if (!/^[A-Za-z0-9+/=\s]+$/.test(veri) || veri.length < 1000) throw new IstemciHatasi("fotograf.gecersiz");
  if ((veri.length * 3) / 4 > 4_000_000) throw new IstemciHatasi("fotograf.buyuk", 413);
  const m = await mufredatGetir();
  const dersler = [...m.dersKodla.values()];
  const baglam = { dershaneId: o.dershaneId, kullaniciId: o.id };
  let okuma: { soru_mu?: boolean; yuz_var?: boolean; kisisel_bilgi_var?: boolean; uygunsuz?: boolean; metin_md?: string; siklar?: Record<string, string>; ders_kod?: string | null };
  try {
    const r = await istemci.tamamla({
      gorev: "gorsel_okuma", ayar: ayar.gorevler.gorsel_okuma, jsonBekleniyor: true, promptSurumu: GORSEL_OKUMA_V1.surum, baglam,
      mesajlar: [
        { role: "system", content: GORSEL_OKUMA_V1.metin },
        { role: "user", content: [
          { type: "text", text: `Ders kodları: ${dersler.map((d) => `${d.kod} (${d.ad})`).join(", ")}` },
          { type: "image_url", image_url: { url: `data:image/jpeg;base64,${veri}` } },
        ] },
      ],
    });
    okuma = jsonAyikla(r.icerik) as typeof okuma;
  } catch {
    throw new IstemciHatasi("fotograf.okunamadi", 422);
  }
  if (okuma.yuz_var || okuma.kisisel_bilgi_var || okuma.uygunsuz) throw new IstemciHatasi("fotograf.uygunsuz", 422);
  if (!okuma.soru_mu || !okuma.metin_md) throw new IstemciHatasi("fotograf.soruDegil", 422);
  const siklar: Partial<Record<Sik, string>> = {};
  for (const h of SIKLAR) if (typeof okuma.siklar?.[h] === "string" && okuma.siklar[h]) siklar[h] = okuma.siklar[h].slice(0, 500);
  const ders = dersler.find((d) => d.kod === okuma.ders_kod);
  const kazanimlar = ders ? (m.derseGore.get(ders.id) ?? []) : [];
  let cozum: { kazanim_kod?: string | null; dogru_sik?: string | null; cozum_adimlari?: string[] } = {};
  try {
    const r = await istemci.tamamla({
      gorev: "asistan", ayar: { ...ayar.gorevler.asistan, maxToken: 1500, sicaklik: 0 }, jsonBekleniyor: true, promptSurumu: FOTO_COZUM_V1.surum, baglam,
      mesajlar: [
        { role: "system", content: FOTO_COZUM_V1.metin },
        { role: "user", content: [`SORU:\n${okuma.metin_md}`, `ŞIKLAR:\n${SIKLAR.filter((h) => siklar[h]).map((h) => `${h}) ${siklar[h]}`).join("\n")}`,
          `KAZANIMLAR:\n${kazanimlar.map((x) => `${x.kod}: ${x.aciklama}`).join("\n").slice(0, 9000)}`].join("\n\n") },
      ],
    });
    cozum = jsonAyikla(r.icerik) as typeof cozum;
  } catch {
    cozum = {};
  }
  const kz = cozum.kazanim_kod ? kazanimlar.find((x) => x.kod === cozum.kazanim_kod) : undefined;
  return {
    govde_md: okuma.metin_md.slice(0, 3000), siklar, ders_id: ders?.id ?? null, kazanim_id: kz?.id ?? null,
    dogru: SIKLAR.includes(cozum.dogru_sik as Sik) ? cozum.dogru_sik : null,
    cozum_adimlari: (cozum.cozum_adimlari ?? []).filter((x) => typeof x === "string").slice(0, 8),
  };
}

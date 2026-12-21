import "server-only";
import { createHash, randomInt } from "node:crypto";
import { HAVUZ_AYARLARI, sinirla, type SoruKaynagi } from "@kmy/shared";
import { DEMO_SORULAR } from "@kmy/shared/demo";
import { sablondanUret, sablonZorlugu, type UretilenSoru } from "@kmy/shared/sablon";
import { mufredatGetir, type MufredatKazanimi } from "./ayarlar";
import { servisIstemcisi } from "./supabase";

/**
 * Yapay zekâsız soru havuzu. Sorular kod tabanlı şablonlardan üretilir (milisaniyeler,
 * dış API çağrısı yok) ve elle yazılmış bankayla tamamlanır. Tekrarı veritabanındaki
 * tekil `imza` dizini engeller.
 */
export const SABLON_SURUMU = "sablon-v1";

export const imzaOzeti = (imza: string): string => createHash("sha256").update(imza).digest("hex").slice(0, 40);

export interface SoruKaydi {
  kaynak: SoruKaynagi;
  kazanim_id: string;
  imza: string;
  [alan: string]: unknown;
}

export function sorudanKayit(k: MufredatKazanimi, q: UretilenSoru): SoruKaydi {
  return {
    kaynak: "sablon", kazanim_id: k.id, sinav_turu: k.sinav, soru_tipi: q.tip, zorluk: sinirla(q.zorluk, 1, 10), tahmini_sure_sn: q.sureSn,
    govde_md: q.govde, siklar: q.siklar, dogru: q.dogru, cozum_adimlari: q.cozum, celdirici_notlari: q.celdirici, ipuclari: q.ipucu,
    prompt_surumu: SABLON_SURUMU, durum: "dogrulandi", imza: imzaOzeti(q.imza),
  };
}

/** Bankadaki (elle yazılmış) sorular; kazanımı müfredatta olmayanlar atlanır. */
export async function bankaKayitlari(): Promise<SoruKaydi[]> {
  const m = await mufredatGetir();
  return DEMO_SORULAR.flatMap((q) => {
    const k = m.kodla.get(q.kod);
    if (!k) return [];
    return [{
      kaynak: "banka" as const, kazanim_id: k.id, sinav_turu: k.sinav, soru_tipi: q.tip === "kavram" ? "yorum" : q.tip, zorluk: q.zorluk,
      tahmini_sure_sn: q.sureSn, govde_md: q.govde, siklar: q.siklar, dogru: q.dogru, cozum_adimlari: q.cozum, celdirici_notlari: q.celdirici,
      ipuclari: q.ipucu, prompt_surumu: "banka-v1", durum: "dogrulandi", imza: imzaOzeti(`${q.kod}|${q.govde}`),
    }];
  });
}

/** Tekrarları eleyerek toplu yazar; eklenen soru sayısını döner. */
export async function sorulariYaz(kayitlar: readonly SoruKaydi[]): Promise<number> {
  let eklenen = 0;
  for (let i = 0; i < kayitlar.length; i += 400) {
    const { data, error } = await servisIstemcisi().rpc("sistem_soru_ekle", { p: kayitlar.slice(i, i + 400) });
    if (error) throw error;
    eklenen += Number(data ?? 0);
  }
  return eklenen;
}

/** (kazanım, zorluk) için en çok `adet` yeni soru üretip yazar. Tablosu tükenen kazanımda 0 dönebilir. */
export async function havuzuDoldur(kazanimId: string, zorluk: number, adet: number): Promise<number> {
  const k = (await mufredatGetir()).kazanimlar.get(kazanimId);
  if (!k || adet <= 0) return 0;
  // Var olanlarla çakışanları veritabanı eler; bu yüzden biraz fazla üretilir
  const uretilen = sablondanUret(k.kod, k.sinav, zorluk, adet * 3, randomInt(2 ** 31));
  return sorulariYaz(uretilen.map((q) => sorudanKayit(k, q)));
}

/** Öğrencinin bu kazanım ve zorluk çevresinde görmediği soru sayısı ve eksiği tamamlayan iş. */
export async function ogrenciStogu(kullaniciId: string, kazanimId: string, hedef: number): Promise<{ stok: number; tamamla: () => Promise<number> }> {
  const k = (await mufredatGetir()).kazanimlar.get(kazanimId);
  const zorluk = k ? sablonZorlugu(k.kod, hedef) : hedef;
  const { data, error } = await servisIstemcisi().rpc("sistem_ogrenci_stok", { p_kullanici: kullaniciId, p_kazanim: kazanimId, p_zorluk: zorluk });
  if (error) throw error;
  const stok = Number(data ?? 0);
  return { stok, tamamla: () => havuzuDoldur(kazanimId, zorluk, HAVUZ_AYARLARI.ogrenciMinStok - stok) };
}

/** Derste düelloya uygun taze soru azsa, dersin rastgele kazanımlarından tamamlar. */
export async function derseDoldur(dersId: string, zorluk: number, enAz: number): Promise<number> {
  const { data, error } = await servisIstemcisi().rpc("sistem_ders_taze", { p_ders: dersId });
  if (error) throw error;
  const eksik = enAz - Number(data ?? 0);
  if (eksik <= 0) return 0;
  const m = await mufredatGetir();
  const liste = [...(m.derseGore.get(dersId) ?? [])].sort(() => Math.random() - 0.5).slice(0, 8);
  const pay = Math.ceil(eksik / Math.max(1, liste.length)) + 1;
  const kayitlar = liste.flatMap((k) => sablondanUret(k.kod, k.sinav, zorluk, pay * 2, randomInt(2 ** 31)).map((q) => sorudanKayit(k, q)));
  return sorulariYaz(kayitlar);
}

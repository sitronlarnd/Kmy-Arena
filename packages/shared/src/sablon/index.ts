/**
 * AI'sız soru üretimi: 'kazanım + zorluk + tohum' → hazır soru.
 * Mobil pakete girmemesi için ana dizinden değil "@kmy/shared/sablon"dan alınır.
 */
import type { SinavTuru } from "../tipler";
import { AYT_MATEMATIK, MATEMATIK, MATEMATIK_EK } from "./matematik";
import { FEN, KIMYA, SAYISAL_DIGER } from "./fen";
import { SOZEL_LGS } from "./sozel-lgs";
import { SOZEL_TYT } from "./sozel-tyt";
import { SOZEL_AYT } from "./sozel-ayt";
import { Rng, soruKur, type Sablon, type UretilenSoru } from "./cekirdek";

export { Rng, soruKur, type Sablon, type UretilenSoru } from "./cekirdek";

export const SABLONLAR: readonly Sablon[] = [...MATEMATIK, ...MATEMATIK_EK, ...AYT_MATEMATIK, ...FEN, ...KIMYA, ...SAYISAL_DIGER, ...SOZEL_LGS, ...SOZEL_TYT, ...SOZEL_AYT];

const HARITA = new Map<string, Sablon[]>();
for (const s of SABLONLAR) for (const k of s.kod) HARITA.set(k, [...(HARITA.get(k) ?? []), s]);

/** Bu kazanım için AI'sız soru üretilebilir mi? */
export const sablonVar = (kod: string): boolean => HARITA.has(kod);
export const sablonKodlari = (): string[] => [...HARITA.keys()].sort();

/**
 * İstenen zorluğa en yakın şablonlardan, birbirinden farklı en çok `adet` soru üretir.
 * Şablonun aralığı istenen zorluğu kapsamıyorsa soru, aralığın en yakın ucuyla etiketlenir.
 * Kısa tablolarda istenenden az soru dönebilir.
 */
export function sablondanUret(kod: string, sinav: SinavTuru, zorluk: number, adet: number, tohum: number, varOlan: ReadonlySet<string> = new Set()): UretilenSoru[] {
  const hepsi = HARITA.get(kod);
  if (!hepsi) return [];
  const r = new Rng(tohum);
  const uzak = (s: Sablon): number => Math.max(0, s.z[0] - zorluk, zorluk - s.z[1]);
  const sirali = r.karistir(hepsi).sort((a, b) => uzak(a) - uzak(b));
  const yakin = sirali.filter((s) => uzak(s) === uzak(sirali[0] as Sablon));
  const sonuc: UretilenSoru[] = [];
  const goruldu = new Set(varOlan);
  const cek = (havuz: Sablon[], deneme: number): void => {
    for (let i = 0; i < deneme && sonuc.length < adet; i++) {
      const s = havuz[i % havuz.length] as Sablon;
      const z = Math.min(s.z[1], Math.max(s.z[0], Math.round(zorluk)));
      const t = s.uret(r, z);
      const q = t && soruKur(t, kod, sinav, z, r);
      if (!q || goruldu.has(q.imza)) continue;
      goruldu.add(q.imza);
      sonuc.push(q);
    }
  };
  cek(yakin, adet * 12 + 40);
  if (sonuc.length < adet && yakin.length < hepsi.length) cek(sirali, adet * 12 + 40);
  return sonuc;
}

/** İstenen zorluğa en yakın, bu kazanımda şablonu olan zorluk (şablon yoksa aynısı). */
export function sablonZorlugu(kod: string, zorluk: number): number {
  const z = Math.round(zorluk);
  let en = Number.POSITIVE_INFINITY, sonuc = z;
  for (const s of HARITA.get(kod) ?? []) {
    const y = Math.min(s.z[1], Math.max(s.z[0], z));
    if (Math.abs(y - z) < en) { en = Math.abs(y - z); sonuc = y; }
  }
  return sonuc;
}

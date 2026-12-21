/**
 * AI'sız soru üretiminin çekirdeği.
 *
 * Şablon, rastgele sayılarla (ya da bilgi tablosundan) bir TASLAK üretir; cevap
 * her zaman kodla hesaplanır, yanlış şıklar tipik öğrenci hatalarından türetilir.
 * Çekirdek şıkları eler, sıralar, harfe yerleştirir ve tekrar imzasını çıkarır.
 * Dış istek yoktur: bir sorunun maliyeti sıfır, süresi milisaniyenin altındadır.
 */
import { sikSayisi, type Sik, type SinavTuru, type SoruTipi } from "../tipler";

/** Tohumlu rastgele sayı (mulberry32): aynı tohum aynı soruyu verir. */
export class Rng {
  #d: number;
  constructor(tohum: number) {
    this.#d = tohum >>> 0;
  }
  s(): number {
    this.#d = (this.#d + 0x6d2b79f5) >>> 0;
    let t = this.#d;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** [a, b] aralığında tam sayı */
  tam(a: number, b: number): number {
    return a + Math.floor(this.s() * (b - a + 1));
  }
  sec<T>(l: readonly T[]): T {
    return l[Math.floor(this.s() * l.length)] as T;
  }
  karistir<T>(l: readonly T[]): T[] {
    const k = [...l];
    for (let i = k.length - 1; i > 0; i--) {
      const j = Math.floor(this.s() * (i + 1));
      [k[i], k[j]] = [k[j] as T, k[i] as T];
    }
    return k;
  }
  /** Listeden farklı n öge */
  ornek<T>(l: readonly T[], n: number): T[] {
    return this.karistir(l).slice(0, n);
  }
}

export type Deger = number | string;

export interface Taslak {
  /** Soru metni (Markdown + $LaTeX$) */
  g: string;
  /** Doğru cevap */
  d: Deger;
  /** Çeldiriciler: [değer, bu şıkkı seçen öğrencinin olası hatası] */
  y: Array<[Deger, string]>;
  /** Çözüm adımları */
  c: string[];
  /** İpuçları (en fazla 3, genelden özele) */
  i: string[];
  /** Tahmini süre (sn) */
  sn: number;
  t?: SoruTipi;
  /** Negatif şıklar anlamlıysa true (varsayılan: cevap negatifse) */
  isaretli?: boolean;
  /** Tekrar imzasında kullanılacak metin (varsayılan: soru metni) */
  imza?: string;
}

export interface Sablon {
  kod: readonly string[];
  /** Şablonun anlamlı olduğu zorluk aralığı */
  z: readonly [number, number];
  uret: (r: Rng, z: number) => Taslak | null;
}

export interface UretilenSoru {
  kod: string;
  tip: SoruTipi;
  zorluk: number;
  sureSn: number;
  govde: string;
  siklar: Partial<Record<Sik, string>>;
  dogru: Sik;
  celdirici: Partial<Record<Sik, string>>;
  cozum: string[];
  ipucu: string[];
  /** Aynı sorunun havuza iki kez girmesini engelleyen metin */
  imza: string;
}

export const sab = (kod: string | readonly string[], z: readonly [number, number], uret: Sablon["uret"]): Sablon => ({
  kod: typeof kod === "string" ? [kod] : kod, z, uret,
});

// ── Yazım yardımcıları ──

const yuvarla = (x: number): number => Math.round(x * 1e6) / 1e6;
/** Düz metin sayı: 1234.5 → "1234,5" */
export const n = (x: number): string => String(yuvarla(x)).replace(".", ",").replace("-", "−");
/** LaTeX içinde sayı: 0.5 → "0{,}5" */
export const l = (x: number): string => String(yuvarla(x)).replace(".", "{,}");
export const ebob = (a: number, b: number): number => (b === 0 ? Math.abs(a) : ebob(b, a % b));
export const ekok = (a: number, b: number): number => Math.abs(a * b) / ebob(a, b);
/** Sadeleşmiş kesir ($…$); payda 1 ise düz sayı */
export function kesir(p: number, q: number): string {
  if (q < 0) { p = -p; q = -q; }
  const e = ebob(p, q) || 1;
  const a = p / e, b = q / e;
  if (b === 1) return n(a);
  return `$${a < 0 ? "-" : ""}\\dfrac{${Math.abs(a)}}{${b}}$`;
}
/** Katsayılı terim: terim(1,"x") → "x", terim(-3,"x") → "-3x", terim(0,…) → "" */
export const terim = (k: number, x: string): string => (k === 0 ? "" : k === 1 ? x : k === -1 ? `-${x}` : `${l(k)}${x}`);
/** Polinom yazımı: pol([[2,"x^{2}"],[-5,"x"],[3,""]]) → "2x^{2} - 5x + 3" */
export function pol(terimler: ReadonlyArray<readonly [number, string]>): string {
  let s = "";
  for (const [k, x] of terimler) {
    if (k === 0) continue;
    const m = x === "" ? l(Math.abs(k)) : terim(Math.abs(k), x);
    s += s === "" ? (k < 0 ? `-${m}` : m) : k < 0 ? ` - ${m}` : ` + ${m}`;
  }
  return s || "0";
}
export const kare = (x: number): number => x * x;
/** Kök dışına çıkar: 72 → [6, 2] */
export function kokSade(x: number): [number, number] {
  let a = 1;
  for (let i = Math.floor(Math.sqrt(x)); i > 1; i--) if (x % (i * i) === 0) { a = i; x /= i * i; break; }
  return [a, x];
}
export const kok = (x: number): string => {
  const [a, b] = kokSade(x);
  return b === 1 ? n(a) : `$${a === 1 ? "" : a}\\sqrt{${b}}$`;
};
export const fakt = (x: number): number => (x <= 1 ? 1 : x * fakt(x - 1));
export const komb = (a: number, b: number): number => fakt(a) / (fakt(b) * fakt(a - b));

type EkTuru = "in" | "e" | "i" | "den" | "dir";
const BIR: Record<EkTuru, readonly string[]> = {
  in: ["", "in", "nin", "ün", "ün", "in", "nın", "nin", "in", "un"],
  e: ["", "e", "ye", "e", "e", "e", "ya", "ye", "e", "a"],
  i: ["", "i", "yi", "ü", "ü", "i", "yı", "yi", "i", "u"],
  den: ["", "den", "den", "ten", "ten", "ten", "dan", "den", "den", "dan"],
  dir: ["", "dir", "dir", "tür", "tür", "tir", "dır", "dir", "dir", "dur"],
};
const ON: Record<EkTuru, readonly string[]> = {
  in: ["", "un", "nin", "un", "ın", "nin", "ın", "in", "in", "ın"],
  e: ["", "a", "ye", "a", "a", "ye", "a", "e", "e", "a"],
  i: ["", "u", "yi", "u", "ı", "yi", "ı", "i", "i", "ı"],
  den: ["", "dan", "den", "dan", "tan", "den", "tan", "ten", "den", "dan"],
  dir: ["", "dur", "dir", "dur", "tır", "dir", "tır", "tir", "dir", "dır"],
};
const SIFIR: Record<EkTuru, readonly [string, string, string]> = {
  in: ["ın", "ün", "in"], e: ["a", "e", "e"], i: ["ı", "ü", "i"], den: ["dan", "den", "den"], dir: ["dır", "dür", "dir"],
};
/** Sayıya gelen ek, okunuşuna göre: ek(3,"den") → "'ten", ek(40,"in") → "'ın" */
export function ek(sayi: number, tur: EkTuru): string {
  const x = Math.abs(Math.round(sayi));
  const e = x === 0 ? SIFIR[tur][0] : x % 10 ? BIR[tur][x % 10] : x % 100 ? ON[tur][(x / 10) % 10] : x % 1000 ? SIFIR[tur][1] : SIFIR[tur][2];
  return `'${e as string}`;
}

// ── Taslaktan soruya ──

const HARFLER: readonly Sik[] = ["A", "B", "C", "D", "E"];
const GENEL_NEDEN = "Bu sonuç verilen bilgileri sağlamıyor; adımları tek tek kontrol et.";

export function soruKur(t: Taslak, kod: string, sinav: SinavTuru, zorluk: number, r: Rng): UretilenSoru | null {
  const adet = sikSayisi(sinav);
  const yaz = (d: Deger): string => (typeof d === "number" ? n(d) : d);
  const dogru = yaz(t.d);
  const sayisal = typeof t.d === "number";
  if (sayisal && !Number.isFinite(t.d as number)) return null;
  const isaretli = t.isaretli ?? (sayisal && (t.d as number) <= 0);
  const secenekler = new Map<string, { neden: string | null; sayi: number }>([[dogru, { neden: null, sayi: sayisal ? (t.d as number) : Number.NaN }]]);
  const ondalik = (x: number): number => (String(yuvarla(x)).split(".")[1] ?? "").length;
  const uygun = (x: number): boolean =>
    Number.isFinite(x) && (isaretli || x > 0) && (Number.isInteger(t.d) ? Number.isInteger(yuvarla(x)) : ondalik(x) <= Math.max(2, ondalik(t.d as number)));
  for (const [d, neden] of t.y) {
    if (secenekler.size >= adet) break;
    if (typeof d === "number" && sayisal && !uygun(d)) continue;
    const m = yaz(d);
    if (!secenekler.has(m)) secenekler.set(m, { neden, sayi: typeof d === "number" ? d : Number.NaN });
  }
  if (sayisal) {
    // Eksik çeldirici: cevabın yakınındaki değerler
    const c = t.d as number;
    const adim = Number.isInteger(c) ? (Math.abs(c) >= 100 && c % 10 === 0 ? 10 : Math.abs(c) >= 40 ? 2 : 1) : 10 ** -ondalik(c);
    for (const k of r.karistir([-3, -2, -1, 1, 2, 3, 4])) {
      if (secenekler.size >= adet) break;
      const x = yuvarla(c + k * adim);
      if (uygun(x) && !secenekler.has(n(x))) secenekler.set(n(x), { neden: GENEL_NEDEN, sayi: x });
    }
  }
  if (secenekler.size < adet) return null;
  const liste = [...secenekler];
  const sirali = liste.every(([, v]) => !Number.isNaN(v.sayi)) ? liste.sort((a, b) => a[1].sayi - b[1].sayi) : r.karistir(liste);
  const siklar: UretilenSoru["siklar"] = {};
  const celdirici: UretilenSoru["celdirici"] = {};
  let harf: Sik = "A";
  sirali.forEach(([m, v], j) => {
    const h = HARFLER[j] as Sik;
    siklar[h] = m;
    if (v.neden === null) harf = h;
    else celdirici[h] = v.neden;
  });
  return {
    kod, tip: t.t ?? "islem", zorluk, sureSn: Math.min(240, Math.max(20, Math.round(t.sn))), govde: t.g, siklar, dogru: harf, celdirici,
    cozum: t.c, ipucu: t.i.slice(0, 3), imza: `${kod}|${t.imza ?? t.g}|${dogru}`,
  };
}

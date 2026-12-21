import { sab, type Rng, type Sablon, type Taslak } from "./cekirdek";

/**
 * Bilgi tablosundan soru üreten iki motor + elle yazılmış madde listesi.
 * Tablolar elle hazırlanır; motor yalnızca eşleştirir ve şıkları karıştırır,
 * bu yüzden cevabın doğruluğu tablonun doğruluğu kadardır.
 */
type Z = readonly [number, number];
type Kod = string | readonly string[];
const liste = (s: string): string[] => s.split(";").map((x) => x.trim()).filter(Boolean);

const ROMA = ["I", "II", "III"] as const;
const KUMELER = ["Yalnız I", "Yalnız II", "Yalnız III", "I ve II", "I ve III", "II ve III", "I, II ve III"] as const;
/**
 * Öncüllü soru: üç ifadeden hangileri doğru? Aynı tablodan çok sayıda farklı soru çıkarır.
 * `ifadeler`: [metin, doğru mu, açıklama]
 */
function onculler(r: Rng, ifadeler: ReadonlyArray<readonly [string, boolean, string]>, kok: string): Taslak | null {
  const dogrular = ifadeler.flatMap((x, j) => (x[1] ? [ROMA[j] as string] : []));
  if (ifadeler.length !== 3 || dogrular.length === 0) return null;
  const d = dogrular.length === 1 ? `Yalnız ${dogrular[0]}` : dogrular.length === 2 ? dogrular.join(" ve ") : "I, II ve III";
  const c = ifadeler.map((x, j) => `${ROMA[j]}. ${x[2]} (${x[1] ? "doğru" : "yanlış"})`);
  return { g: `${ifadeler.map((x, j) => `${ROMA[j]}. ${x[0]}`).join("\n\n")}\n\n${kok}`, d, y: r.karistir(KUMELER.filter((x) => x !== d)).map((x) => [x, "Her ifadeyi ayrı ayrı kontrol et; doğru olanların tamamını seçmelisin."]),
    c, i: ["Üç ifadeyi tek tek değerlendir, yanına D ya da Y yaz.", "Kesin yanlış bulduğun ifadeyi içeren şıkları ele."], sn: 55, t: "yorum" };
}

/**
 * Sınıflandırma: “Aşağıdakilerden hangisi {grup} …dir / değildir?”
 * Gruplar birbirini dışlamalıdır.
 */
export function kat(kod: Kod, z: Z, kalip: string, fiilEki: string, gruplar: Record<string, string>): Sablon {
  const G = Object.entries(gruplar).map(([ad, s]) => ({ ad, o: liste(s) }));
  return sab(kod, z, (r: Rng, zorluk: number): Taslak | null => {
    const g = r.sec(G);
    const diger = G.filter((x) => x !== g).flatMap((x) => x.o.map((o) => [o, x.ad] as const));
    if (r.s() < (zorluk >= 4 ? 0.55 : 0.25)) {
      const ds = r.tam(1, Math.min(3, g.o.length));
      const secilen = r.karistir([...r.karistir(g.o).slice(0, ds).map((o) => [o, true, g.ad] as const), ...r.karistir(diger).slice(0, 3 - ds).map(([o, a]) => [o, false, a] as const)]);
      const ad = kalip.replace("{}", `**${g.ad}**`);
      return onculler(r, secilen.map(([o, dogru, a]) => [o, dogru, `${o} → ${a}`]), fiilEki ? `Yukarıdakilerden hangileri ${ad}${fiilEki}?` : `Yukarıdakilerden hangileri için “${ad}” denebilir?`);
    }
    const olumsuz = g.o.length >= 4 && r.s() < 0.4;
    const ad = kalip.replace("{}", `**${g.ad}**`);
    if (olumsuz) {
      const d = r.sec(diger);
      return { g: fiilEki ? `Aşağıdakilerden hangisi ${ad} **değildir**?` : `Aşağıdakilerden hangisi için “${ad}” **denemez**?`, d: d[0], y: r.karistir(g.o).map((o) => [o, `Bu, “${g.ad}” grubundadır.`]),
        c: [`“${d[0]}” → ${d[1]}`, `Diğer seçenekler: ${g.ad}`], i: ["Soru kökü olumsuz: uymayanı arıyorsun.", `Önce hangilerinin “${g.ad}” olduğunu işaretle.`], sn: 35, t: "yorum" };
    }
    const d = r.sec(g.o);
    return { g: `Aşağıdakilerden hangisi ${ad}${fiilEki}?`, d, y: r.karistir(diger).map(([o, a]) => [o, `Bu, “${a}” grubundadır.`]),
      c: [`“${d}” → ${g.ad}`], i: [`“${g.ad}” ne demekti? Tanımını hatırla.`, "Uymayanları tek tek ele."], sn: 35, t: "yorum" };
  });
}

/** Eşleştirme: ileri kalıpta {} yerine sol, geri kalıpta sağ taraf gelir. */
export function es(kod: Kod, z: Z, ileri: string, geri: string | null, ciftler: string): Sablon {
  const C = liste(ciftler).map((x) => { const i = x.indexOf("="); return [x.slice(0, i).trim(), x.slice(i + 1).trim()] as const; });
  return sab(kod, z, (r: Rng, zorluk: number): Taslak | null => {
    if (C.length >= 4 && r.s() < (zorluk >= 4 ? 0.55 : 0.25)) {
      const ifadeler = r.karistir(C).slice(0, 3).map(([a, b]) => {
        const yanlis = r.karistir(C.filter((x) => x[1] !== b && !C.some((q) => q[0] === a && q[1] === x[1])))[0];
        const dogru = !yanlis || r.s() < 0.5;
        return [`${a} — ${dogru ? b : yanlis[1]}`, dogru, `${a} → ${b}`] as const;
      });
      return onculler(r, ifadeler, `“${ileri.replace("{}", "…").trim()}” sorusuna göre yukarıdaki eşleştirmelerden hangileri **doğrudur**?`);
    }
    const ters = geri !== null && r.s() < 0.5, c = r.sec(C), [s, h] = ters ? [1, 0] : [0, 1];
    const d = c[h] as string, soru = c[s] as string;
    // Aynı sorunun birden çok doğru cevabı olmasın: aynı "soru" tarafını paylaşan çiftler elenir
    const y = r.karistir(C.filter((x) => x[s] !== soru && x[h] !== d));
    return { g: (ters ? (geri as string) : ileri).replace("{}", `**${soru}**`), d, y: y.map((x) => [x[h] as string, `Bu, “${x[s]}” ile eşleşir.`]),
      c: [`${c[0]} → ${c[1]}`], i: ["Kesin bildiklerini ele.", "Anahtar kelimeyi bul ve hangi bilgiyle eşleştiğini düşün."], sn: 35, t: "yorum" };
  });
}

/** Elle yazılmış madde: [soru, doğru, yanlışlar (;), açıklama] */
export type Madde = readonly [string, string, string, string];
export function mad(kod: Kod, z: Z, kok: string, maddeler: readonly Madde[], tip: Taslak["t"] = "yorum", sn = 45): Sablon {
  return sab(kod, z, (r: Rng): Taslak => {
    const [g, d, y, c] = r.sec(maddeler);
    return { g: kok ? `${g}\n\n${kok}` : g, d, y: liste(y).map((x) => [x, c]), c: [c], i: ["Soru kökünü bir kez daha oku.", "Seçenekleri tek tek cümlede dene."], sn, t: tip };
  });
}

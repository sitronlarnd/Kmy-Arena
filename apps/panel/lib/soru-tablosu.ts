import "server-only";
import { createHash } from "node:crypto";
import { servis } from "./servis";
import { excelYaz, tabloOku } from "./tablo-oku";

const HARFLER = ["A", "B", "C", "D", "E"] as const;

export interface TabloSorusu {
  kazanim_id: string; sinav_turu: string; soru_tipi: string; zorluk: number; tahmini_sure_sn: number; govde_md: string;
  siklar: Record<string, string>; dogru: string; cozum_adimlari: string[]; celdirici_notlari: Record<string, string>; ipuclari: string[]; imza: string;
}

/** Excel/CSV'den sorular: Kazanım, Zorluk, Soru, A, B, C, D, E, Doğru, Çözüm, İpucu. Hatalı satırlar gerekçesiyle ayrılır. */
export async function soruTablosuOku(dosya: File): Promise<{ sorular: TabloSorusu[]; hatalar: string[] }> {
  if (dosya.size > 5_000_000) throw new Error("panel.dosyaGecersiz");
  const satirlar = (await tabloOku(dosya)).slice(0, 2000);
  const kodlar = [...new Set(satirlar.map((r) => r.kazanim?.trim()).filter((x): x is string => Boolean(x)))];
  const kazanimlar = new Map<string, { id: string; sinav: string }>();
  for (let i = 0; i < kodlar.length; i += 100) {
    const { data, error } = await servis().from("kazanim").select("id, kod, sinav_turu").in("kod", kodlar.slice(i, i + 100));
    if (error) throw error;
    for (const k of data) kazanimlar.set(k.kod as string, { id: k.id as string, sinav: k.sinav_turu as string });
  }
  const sorular: TabloSorusu[] = [], hatalar: string[] = [], imzalar = new Set<string>();
  satirlar.forEach((r, i) => {
    const hata = (m: string) => { hatalar.push(`${i + 2}. satır: ${m}`); };
    const kz = kazanimlar.get(r.kazanim ?? "");
    if (!kz) return hata(`kazanım kodu bulunamadı (${r.kazanim || "boş"})`);
    const govde = (r.soru ?? "").trim();
    if (govde.length < 10) return hata("soru metni çok kısa");
    const gerekli = kz.sinav === "LGS" ? 4 : 5;
    const siklar = Object.fromEntries(HARFLER.slice(0, gerekli).flatMap((h) => { const v = (r[h.toLowerCase()] ?? "").trim(); return v ? [[h, v.slice(0, 500)]] : []; }));
    if (Object.keys(siklar).length !== gerekli) return hata(`${kz.sinav} sorusunda ${gerekli} şık olmalı`);
    if (new Set(Object.values(siklar)).size !== gerekli) return hata("aynı şık iki kez yazılmış");
    const dogru = (r.dogru ?? r.cevap ?? "").trim().toUpperCase();
    if (!siklar[dogru]) return hata("doğru cevap bir şık harfi olmalı");
    const zorluk = Number((r.zorluk ?? "").replace(",", ".")) || 5;
    const imza = createHash("sha256").update(`${r.kazanim}|${govde}`).digest("hex").slice(0, 40);
    if (imzalar.has(imza)) return hata("aynı soru dosyada iki kez var");
    imzalar.add(imza);
    sorular.push({
      kazanim_id: kz.id, sinav_turu: kz.sinav, soru_tipi: "yorum", zorluk: Math.min(10, Math.max(1, Math.round(zorluk))), tahmini_sure_sn: 60,
      govde_md: govde.slice(0, 4000), siklar, dogru, cozum_adimlari: (r.cozum ?? "").split(/\n|\|/).map((x) => x.trim()).filter(Boolean).slice(0, 10),
      celdirici_notlari: {}, ipuclari: (r.ipucu ?? "").trim() ? [(r.ipucu as string).trim().slice(0, 500)] : [], imza,
    });
  });
  return { sorular, hatalar };
}

export const soruSablonu = () => excelYaz("Sorular", ["Kazanım", "Zorluk", "Soru", "A", "B", "C", "D", "E", "Doğru", "Çözüm", "İpucu"], [
  ["LGS.TR.02.04", 3, "“Olanak” sözcüğünün eş anlamlısı hangisidir?", "İmkân", "Engel", "Durum", "Sonuç", "", "A", "“Olanak” ve “imkân” aynı anlama gelir.", "Sözcüğü bir cümlede kullanıp yerine şıkları dene."],
  ["TYT.MAT.03.04", 5, "$2^{x} = 32$ ise $x$ kaçtır?", "3", "4", "5", "6", "7", "C", "$32 = 2^{5}$ | $x = 5$", "32'yi 2'nin kuvveti olarak yaz."],
]);

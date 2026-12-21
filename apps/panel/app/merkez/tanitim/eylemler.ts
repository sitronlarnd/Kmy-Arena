"use server";

import { bilinmeyenDegiskenler, tanitimEpostasi, type TanitimAdimi, type TanitimGonderen } from "@kmy/shared";
import { revalidatePath } from "next/cache";
import type { KayitSonucu } from "@/app/dershane/kayit/eylemler";
import { API_ADRESI } from "@/lib/api";
import { eposta } from "@/lib/hesap";
import { hataMetni } from "@/lib/panel";
import { denetle, servis } from "@/lib/servis";
import { tabloOku } from "@/lib/tablo-oku";
import { merkezYetkisi } from "@/lib/yetki";

const YOL = "/merkez/tanitim";
const EPOSTA = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const metin = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);

/** Sütun adları serbestçe yazılabilir; bilinen adlardan ilk dolu olan alınır. */
const ADLAR = {
  dershane_adi: ["dershaneadi", "dershane", "kurum", "kurumadi", "ad", "firma", "unvan"],
  eposta: ["eposta", "email", "mail", "epostaadresi"],
  sehir: ["sehir", "il"],
  yetkili: ["yetkili", "yetkiliadi", "mudur", "isim"],
  telefon: ["telefon", "tel", "gsm"],
  kaynak: ["kaynak", "web", "website", "websitesi"],
} as const;

export async function adayYukle(_o: KayitSonucu, f: FormData): Promise<KayitSonucu> {
  try {
    const k = await merkezYetkisi("merkez.satis");
    const kaynak = metin(f, "kaynak", 160);
    const dosya = f.get("dosya");
    const tekil = metin(f, "eposta", 160);
    let satirlar: Record<string, string>[];
    if (dosya instanceof File && dosya.size > 0) {
      if (dosya.size > 3_000_000) return { hata: "Dosya en çok 3 MB olabilir." };
      satirlar = await tabloOku(dosya);
    } else if (tekil) {
      satirlar = [{ dershaneadi: metin(f, "dershane", 160), eposta: tekil, sehir: metin(f, "sehir", 60), yetkili: metin(f, "yetkili", 120) }];
    } else return { hata: "Dosya seçin ya da bir adres yazın." };
    const al = (r: Record<string, string>, a: keyof typeof ADLAR) => (ADLAR[a].map((x) => r[x]).find((x) => x) ?? "").trim();
    const hatalar: string[] = [];
    const kayitlar = new Map<string, Record<string, string | null>>();
    satirlar.slice(0, 5000).forEach((r, i) => {
      const e = al(r, "eposta").toLowerCase(), ad = al(r, "dershane_adi").slice(0, 160), kay = (al(r, "kaynak") || kaynak).slice(0, 160);
      const no = `${i + 2}. satır`;
      if (!EPOSTA.test(e)) { hatalar.push(`${no}: e-posta geçersiz${e ? ` (${e})` : ""}`); return; }
      if (ad.length < 2) { hatalar.push(`${no}: dershane adı yok`); return; }
      if (!kay) { hatalar.push(`${no}: adresin kaynağı yok`); return; }
      if (kayitlar.has(e)) { hatalar.push(`${no}: aynı adres dosyada iki kez var (${e})`); return; }
      kayitlar.set(e, { eposta: e, dershane_adi: ad, sehir: al(r, "sehir").slice(0, 60) || null, yetkili: al(r, "yetkili").slice(0, 120) || null, telefon: al(r, "telefon").slice(0, 30) || null, kaynak: kay });
    });
    const liste = [...kayitlar.values()];
    let eklenen = 0;
    for (let i = 0; i < liste.length; i += 500) {
      const { data, error } = await servis().from("tanitim_aday").upsert(liste.slice(i, i + 500), { onConflict: "eposta", ignoreDuplicates: true }).select("id");
      if (error) throw error;
      eklenen += data.length;
    }
    await denetle(k, "tanitim.aday_ekle", "tanitim_aday", { eklenen, okunan: satirlar.length });
    revalidatePath(YOL);
    const atlanan = liste.length - eklenen;
    return { tamam: `${eklenen} dershane eklendi.${atlanan ? ` ${atlanan} adres zaten listede ya da daha önce çıkmış.` : ""}`, hatalar };
  } catch (e) { return { hata: hataMetni(e) }; }
}

export async function ayarKaydet(_o: KayitSonucu, f: FormData): Promise<KayitSonucu> {
  try {
    const k = await merkezYetkisi("merkez.satis");
    const kayit = {
      unvan: metin(f, "unvan"), mersis: metin(f, "mersis", 20), adres: metin(f, "adres", 300), telefon: metin(f, "telefon", 30),
      yanit_adresi: metin(f, "yanit_adresi", 160), imza: metin(f, "imza", 120) || "KMY Arena ekibi", site: metin(f, "site", 200).replace(/\/+$/, ""),
      gunluk_sinir: Math.min(500, Math.max(1, Number(f.get("gunluk_sinir")) || 30)), guncelleme: new Date().toISOString(),
    };
    if (kayit.yanit_adresi && !EPOSTA.test(kayit.yanit_adresi)) return { hata: "Yanıt adresi geçerli bir e-posta olmalı." };
    if (kayit.site && !/^https?:\/\//.test(kayit.site)) return { hata: "Site adresi https:// ile başlamalı." };
    const { error } = await servis().from("tanitim_ayar").update(kayit).eq("id", true);
    if (error) return { hata: error.message.includes("tanitim_ayar_gonderen") ? "Gönderim açıkken unvan, adres, yanıt adresi ve site boş bırakılamaz." : hataMetni(error) };
    await denetle(k, "tanitim.ayar", "tanitim_ayar", { sinir: kayit.gunluk_sinir });
    revalidatePath(YOL);
    return { tamam: "Gönderen bilgileri kaydedildi." };
  } catch (e) { return { hata: hataMetni(e) }; }
}

export async function adimlariKaydet(_o: KayitSonucu, f: FormData): Promise<KayitSonucu> {
  try {
    const k = await merkezYetkisi("merkez.satis");
    const adimlar: TanitimAdimi[] = [];
    for (let i = 0; i < 5; i++) {
      const konu = metin(f, `konu_${i}`, 150), govde = metin(f, `govde_${i}`, 5000).replace(/\r\n/g, "\n");
      if (!konu && !govde) continue;
      if (konu.length < 5 || govde.length < 30) return { hata: `${i + 1}. e-postanın konusu ya da metni çok kısa.` };
      const yanlis = bilinmeyenDegiskenler(konu + govde);
      if (yanlis.length) return { hata: `${i + 1}. e-postada tanınmayan alan var: {${yanlis[0]}}` };
      adimlar.push({ gun: i === 0 ? 0 : Math.min(60, Math.max(2, Number(f.get(`gun_${i}`)) || 4)), konu, govde });
    }
    if (!adimlar.length) return { hata: "En az bir e-posta metni gerekli." };
    const { error } = await servis().from("tanitim_ayar").update({ adimlar, guncelleme: new Date().toISOString() }).eq("id", true);
    if (error) throw error;
    await denetle(k, "tanitim.metin", "tanitim_ayar", { adim: adimlar.length });
    revalidatePath(YOL);
    return { tamam: "E-posta metinleri kaydedildi." };
  } catch (e) { return { hata: hataMetni(e) }; }
}

/** Metinleri örnek bir dershaneyle verilen adrese yollar (gönderen kendini görsün diye). */
export async function denemeGonder(_o: KayitSonucu, f: FormData): Promise<KayitSonucu> {
  try {
    await merkezYetkisi("merkez.satis");
    const kime = metin(f, "kime", 160);
    if (!EPOSTA.test(kime)) return { hata: "Geçerli bir adres yazın." };
    const { data: a, error } = await servis().from("tanitim_ayar").select("*").single();
    if (error) throw error;
    const adim = (a.adimlar as TanitimAdimi[])[Number(f.get("adim")) || 0];
    if (!adim) return { hata: "E-posta bulunamadı." };
    const p = tanitimEpostasi(adim, a as TanitimGonderen, { dershane_adi: "Örnek Dershanesi", yetkili: "Deneme Yetkilisi", kod: "00000000-0000-0000-0000-000000000000" }, API_ADRESI);
    return (await eposta(kime, `[DENEME] ${p.konu}`, p.metin, p.html)) ? { tamam: "Deneme e-postası gönderildi." } : { hata: "Gönderilemedi: panelde RESEND_API_KEY tanımlı mı, alan adı Resend'de doğrulandı mı kontrol edin." };
  } catch (e) { return { hata: hataMetni(e) }; }
}

/** Bekleyen adayları sıraya alır. İYS onayı olmadan hiçbir aday sıraya girmez. */
export async function sirayaAl(_o: KayitSonucu, f: FormData): Promise<KayitSonucu> {
  try {
    const k = await merkezYetkisi("merkez.satis");
    if (f.get("iys") !== "on") return { hata: "Önce adresleri İYS'ye tacir olarak kaydedip ret kontrolünü yapın, sonra kutuyu işaretleyin." };
    const sehir = metin(f, "sehir", 60), adet = Math.min(1000, Math.max(1, Number(f.get("adet")) || 100));
    let q = servis().from("tanitim_aday").select("id").eq("durum", "aday").order("olusturma").limit(adet);
    if (sehir) q = q.eq("sehir", sehir);
    const { data, error } = await q;
    if (error) throw error;
    const simdi = new Date().toISOString();
    const idler = (data ?? []).map((x) => x.id as string);
    for (let i = 0; i < idler.length; i += 100) {
      const r = await servis().from("tanitim_aday").update({ durum: "sirada", iys_kontrol: simdi, sonraki: simdi }).in("id", idler.slice(i, i + 100)).eq("durum", "aday");
      if (r.error) throw r.error;
    }
    await denetle(k, "tanitim.siraya_al", "tanitim_aday", { adet: idler.length, sehir: sehir || null, iysOnayi: true });
    revalidatePath(YOL);
    return idler.length ? { tamam: `${idler.length} dershane sıraya alındı.` } : { hata: "Sıraya alınacak bekleyen aday yok." };
  } catch (e) { return { hata: hataMetni(e) }; }
}

export async function gonderimAcKapat(ac: boolean): Promise<KayitSonucu> {
  try {
    const k = await merkezYetkisi("merkez.satis");
    const { error } = await servis().from("tanitim_ayar").update({ aktif: ac }).eq("id", true);
    if (error) return { hata: error.message.includes("tanitim_ayar_gonderen") ? "Önce unvan, adres, yanıt adresi ve site alanlarını doldurup kaydedin." : hataMetni(error) };
    await denetle(k, ac ? "tanitim.ac" : "tanitim.durdur", "tanitim_ayar");
    revalidatePath(YOL);
    return { tamam: ac ? "Gönderim açıldı: hafta içi 10.00–16.30 arasında çalışır." : "Gönderim durduruldu." };
  } catch (e) { return { hata: hataMetni(e) }; }
}

export async function adayDurum(id: string, durum: "yanitladi" | "cikti" | "aday"): Promise<KayitSonucu> {
  try {
    const k = await merkezYetkisi("merkez.satis");
    const s = servis();
    const { data, error } = await s.from("tanitim_aday").update({ durum, sonraki: null }).eq("id", id).select("eposta").single();
    if (error) throw error;
    if (durum === "cikti") await s.from("tanitim_engel").upsert({ eposta: data.eposta, neden: "elle" }, { onConflict: "eposta", ignoreDuplicates: true });
    await denetle(k, "tanitim.aday_durum", id, { durum });
    revalidatePath(YOL);
    return { tamam: "Güncellendi." };
  } catch (e) { return { hata: hataMetni(e) }; }
}

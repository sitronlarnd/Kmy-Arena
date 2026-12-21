import { tanitimEpostasi, type TanitimAdimi, type TanitimGonderen } from "@kmy/shared";
import { KayitDugmesi, KayitFormu } from "@/bilesenler/Kayit";
import { Kart, Metrik, Metrikler, PanelKabugu } from "@/bilesenler/PanelKabugu";
import { API_ADRESI } from "@/lib/api";
import { tarih } from "@/lib/panel";
import { servis } from "@/lib/servis";
import { merkezYetkisi, paneliKoru } from "@/lib/yetki";
import { adayDurum, adayYukle, adimlariKaydet, ayarKaydet, denemeGonder, gonderimAcKapat, sirayaAl } from "./eylemler";

export const dynamic = "force-dynamic";

const DURUM: Record<string, [string, string]> = {
  aday: ["Bekliyor", ""], sirada: ["Dizide", "vurgu"], tamamlandi: ["Dizi bitti", ""], yanitladi: ["Yanıtladı", "dogru"],
  cikti: ["Listeden çıktı", "yanlis"], hatali: ["Adres hatalı", "yanlis"], donustu: ["Form doldurdu", "dogru"],
};

interface Aday { id: string; dershane_adi: string; sehir: string | null; yetkili: string | null; eposta: string; durum: string; adim: number; sonraki: string | null; son_gonderim: string | null }

export default async function Tanitim({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  await paneliKoru("merkez");
  await merkezYetkisi("merkez.satis");
  const filtre = (await searchParams).durum;
  const s = servis();
  const say = (d: string) => s.from("tanitim_aday").select("id", { count: "exact", head: true }).eq("durum", d).then((r) => r.count ?? 0);
  const gunBasi = `${new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" })}T00:00:00+03:00`;
  let liste = s.from("tanitim_aday").select("id, dershane_adi, sehir, yetkili, eposta, durum, adim, sonraki, son_gonderim").order("son_gonderim", { ascending: false, nullsFirst: false }).order("olusturma", { ascending: false }).limit(200);
  if (filtre && filtre in DURUM) liste = liste.eq("durum", filtre);
  const [ayar, adaylar, bugun, toplam, hata, ...sayilar] = await Promise.all([
    s.from("tanitim_ayar").select("*").single(),
    liste,
    s.from("tanitim_gonderim").select("id", { count: "exact", head: true }).gte("zaman", new Date(gunBasi).toISOString()).then((r) => r.count ?? 0),
    s.from("tanitim_gonderim").select("id", { count: "exact", head: true }).eq("basarili", true).then((r) => r.count ?? 0),
    s.from("tanitim_gonderim").select("hata").eq("basarili", false).order("zaman", { ascending: false }).limit(1).maybeSingle(),
    ...Object.keys(DURUM).map(say),
  ]);
  const a = ayar.data as (TanitimGonderen & { aktif: boolean; gunluk_sinir: number; adimlar: TanitimAdimi[] }) | null;
  if (!a) throw new Error(ayar.error?.message ?? "tanitim_ayar yok");
  const adet: Record<string, number> = Object.fromEntries(Object.keys(DURUM).map((d, i) => [d, sayilar[i] ?? 0]));
  const topla = (...d: string[]) => d.reduce((t, x) => t + (adet[x] ?? 0), 0);
  const hazir = a.unvan.length >= 3 && a.adres.length >= 5 && a.yanit_adresi && a.site;
  const donus = toplam ? Math.round((topla("yanitladi", "donustu") / Math.max(1, topla("sirada", "tamamlandi", "yanitladi", "cikti", "donustu"))) * 100) : 0;
  const adimlar = [...a.adimlar, ...Array<TanitimAdimi>(Math.max(0, 3 - a.adimlar.length)).fill({ gun: 4, konu: "", govde: "" })];
  return (
    <PanelKabugu baslik="Tanıtım e-postası" panel="merkez" aktif="/merkez/tanitim"
      yol="Dershanelere kişiselleştirilmiş tanıtım dizisi. Yanıt veren, form dolduran ya da listeden çıkan dershaneye sonraki e-posta gitmez."
      sag={<KayitDugmesi key={String(a.aktif)} eylem={gonderimAcKapat.bind(null, !a.aktif)} etiket={a.aktif ? "Gönderimi durdur" : "Gönderimi aç"} tur={a.aktif ? "tehlike" : "dogru"} {...(a.aktif ? {} : { onay: "Gerçek e-posta gidecek, açılsın mı?" })} />}>
      <Metrikler sutun={4}>
        <Metrik deger={`${bugun} / ${a.gunluk_sinir}`} etiket="Bugün gönderilen / sınır" renk="#7c5cfa" ikon="mesaj" />
        <Metrik deger={adet.aday ?? 0} etiket="Sıraya alınmayı bekleyen" renk="#f5a400" ikon="saat" />
        <Metrik deger={(adet.yanitladi ?? 0) + (adet.donustu ?? 0)} etiket={`Dönüş · oran %${donus}`} renk="#12b76a" ikon="onay" />
        <Metrik deger={adet.cikti ?? 0} etiket="Listeden çıkan" renk="#e5354f" ikon="engel" />
      </Metrikler>

      {(!a.aktif || !process.env.RESEND_API_KEY || hata.data) && (
        <Kart genis baslik={a.aktif ? "Dikkat" : "Gönderim kapalı"}>
          <ul className="kucuk" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
            {!process.env.RESEND_API_KEY && <li>Panelde ve API&apos;de <code>RESEND_API_KEY</code> tanımlı değil; e-posta çıkmaz.</li>}
            {!hazir && <li>Unvan, adres, yanıt adresi ve site alanları boş; ticari iletide gönderen bilgisi zorunlu.</li>}
            {!a.aktif && <li>Metinleri kendinize deneyin, adayları sıraya alın, sonra sağ üstten gönderimi açın.</li>}
            {hata.data && <li>Son gönderim hatası: {String(hata.data.hata)}</li>}
          </ul>
        </Kart>
      )}

      <Kart genis baslik="1. Dershane listesi" aciklama="Excel ya da CSV: dershane, eposta, sehir, yetkili, telefon, kaynak. Yalnız kurumun herkese açık iş adreslerini ekleyin; öğrenci, veli ya da öğretmenin kişisel adresini eklemeyin.">
        <KayitFormu eylem={adayYukle} dugme="Listeye ekle" dosya>
          <input type="file" name="dosya" accept=".xlsx,.csv,.txt" className="alan" aria-label="Aday dosyası" />
          <input name="kaynak" placeholder="Adreslerin kaynağı (ör. kurumun web sitesi)" className="alan" style={{ minWidth: 260 }} />
          <span className="soluk kucuk">ya da tek tek:</span>
          <input name="dershane" placeholder="Dershane adı" className="alan" />
          <input name="eposta" type="email" placeholder="bilgi@dershane.com" className="alan" />
          <input name="sehir" placeholder="Şehir" className="alan" style={{ width: 110 }} />
          <input name="yetkili" placeholder="Yetkili" className="alan" style={{ width: 140 }} />
        </KayitFormu>
      </Kart>

      <Kart genis baslik="2. İYS kontrolü ve sıraya alma" aciklama="Tacirlere önceden onay almadan yazılabilir; ama adresin gönderimden önce İleti Yönetim Sistemi'ne tacir olarak kaydedilmesi ve ret listesinde olmadığının görülmesi gerekir.">
        <div className="form" style={{ marginBottom: 10 }}><a className="dugme ikincil kucuk" href="/merkez/tanitim/iys">İYS&apos;ye yüklenecek listeyi indir ({adet.aday})</a></div>
        <KayitFormu eylem={sirayaAl} dugme="Sıraya al">
          <input name="adet" type="number" min={1} max={1000} defaultValue={100} className="alan" style={{ width: 90 }} aria-label="Adet" />
          <input name="sehir" placeholder="Şehir (boşsa hepsi)" className="alan" />
          <label style={{ display: "flex", alignItems: "center" }}><input type="checkbox" name="iys" style={{ minHeight: 0 }} /> Bu adresleri İYS&apos;ye kaydettim ve ret verenleri çıkardım</label>
        </KayitFormu>
      </Kart>

      <Kart genis baslik="3. Gönderen bilgileri" aciklama="Her e-postanın altında yer alır.">
        <KayitFormu eylem={ayarKaydet} dugme="Kaydet">
          <div className="izgara-form">
            <label>Ticari unvan<input name="unvan" defaultValue={a.unvan} className="alan" /></label>
            <label>MERSİS no<input name="mersis" defaultValue={a.mersis} className="alan" /></label>
            <label>Adres<input name="adres" defaultValue={a.adres} className="alan" /></label>
            <label>Telefon<input name="telefon" defaultValue={a.telefon} className="alan" /></label>
            <label>Yanıtların geleceği adres<input name="yanit_adresi" type="email" defaultValue={a.yanit_adresi} className="alan" /></label>
            <label>İmza<input name="imza" defaultValue={a.imza} className="alan" /></label>
            <label>Tanıtım sitesi<input name="site" defaultValue={a.site} placeholder="https://" className="alan" /></label>
            <label>Günlük sınır<input name="gunluk_sinir" type="number" min={1} max={500} defaultValue={a.gunluk_sinir} className="alan" /></label>
          </div>
        </KayitFormu>
      </Kart>

      <Kart genis baslik="4. E-posta metinleri" aciklama="Alanlar: {dershane}, {sehir}, {yetkili}, {imza}, {demo}, {pilot}">
        <KayitFormu eylem={adimlariKaydet} dugme="Metinleri kaydet">
          <div style={{ display: "grid", gap: 18, width: "100%" }}>
            {adimlar.map((x, i) => (
              <div key={i} className="iki-sutun">
                <div className="dikey-alan">
                  <span>{i + 1}. e-posta{i > 0 && <> · öncekinden <input name={`gun_${i}`} type="number" min={2} max={60} defaultValue={x.gun} className="alan" style={{ width: 70, minHeight: 30, padding: "4px 8px" }} aria-label="Gün" /> gün sonra</>}</span>
                  <input name={`konu_${i}`} defaultValue={x.konu} className="alan" aria-label="Konu" />
                  <textarea name={`govde_${i}`} defaultValue={x.govde} rows={14} className="alan" style={{ fontFamily: "inherit" }} aria-label="Metin" />
                </div>
                {x.konu ? <Onizleme p={tanitimEpostasi(x, a, { dershane_adi: "Örnek Dershanesi", sehir: "Bursa", yetkili: "Ayşe Yılmaz", kod: "ornek" }, API_ADRESI)} /> : <div className="bos">Boş bırakılırsa bu adım atlanır.</div>}
              </div>
            ))}
          </div>
        </KayitFormu>
        <hr style={{ border: 0, borderTop: "1px solid var(--kenar)", margin: "16px 0" }} />
        <KayitFormu eylem={denemeGonder} dugme="Deneme gönder">
          <select name="adim" className="alan" aria-label="E-posta">{a.adimlar.map((_, i) => <option key={i} value={i}>{i + 1}. e-posta</option>)}</select>
          <input name="kime" type="email" required placeholder="kendi adresiniz" className="alan" />
        </KayitFormu>
      </Kart>

      <Kart genis baslik="Dershaneler">
        <div className="form" style={{ margin: "4px 0 12px" }}>
          <a className={`rozet ${filtre ? "" : "vurgu"}`} href="/merkez/tanitim">Hepsi</a>
          {Object.entries(DURUM).map(([d, [ad]]) => <a key={d} className={`rozet ${filtre === d ? "vurgu" : ""}`} href={`/merkez/tanitim?durum=${d}`}>{ad} {adet[d]}</a>)}
        </div>
        <div className="kaydir">
          <table className="tablo">
            <thead><tr><th>Dershane</th><th>İletişim</th><th>Durum</th><th>Son / sıradaki</th><th /></tr></thead>
            <tbody>
              {(adaylar.data ?? []).length === 0 && <tr><td colSpan={5} className="bos">Burada dershane yok.</td></tr>}
              {((adaylar.data ?? []) as Aday[]).map((x) => (
                <tr key={x.id}>
                  <td><b>{x.dershane_adi}</b><div className="soluk kucuk">{x.sehir ?? ""}</div></td>
                  <td>{x.yetkili ?? "—"}<div className="soluk kucuk">{x.eposta}</div></td>
                  <td><span className={`rozet ${DURUM[x.durum]?.[1] ?? ""}`}>{DURUM[x.durum]?.[0] ?? x.durum}</span>{x.adim > 0 && <div className="soluk kucuk">{x.adim}. e-posta gitti</div>}</td>
                  <td className="kucuk">{x.son_gonderim ? tarih(x.son_gonderim, true) : "—"}{x.sonraki && <div className="soluk">sırada: {tarih(x.sonraki)}</div>}</td>
                  <td>{["sirada", "tamamlandi"].includes(x.durum) && <div className="form"><KayitDugmesi eylem={adayDurum.bind(null, x.id, "yanitladi")} etiket="Yanıtladı" tur="ikincil" /><KayitDugmesi eylem={adayDurum.bind(null, x.id, "cikti")} etiket="Listeden çıkar" tur="ikincil" /></div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Kart>
    </PanelKabugu>
  );
}

function Onizleme({ p }: { p: { konu: string; html: string } }) {
  return (
    <div style={{ display: "grid", gridTemplateRows: "auto 1fr", gap: 6 }}>
      <span className="kucuk"><span className="soluk">Önizleme · Konu:</span> <b>{p.konu}</b></span>
      <iframe title="E-posta önizlemesi" srcDoc={p.html} sandbox="" style={{ width: "100%", minHeight: 360, height: "100%", border: "1px solid var(--kenar)", borderRadius: 14, background: "#fff" }} />
    </div>
  );
}

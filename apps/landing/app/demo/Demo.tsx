"use client";

import { ArrowRight, Building2, Check, Flame, GraduationCap, Heart, Lightbulb, RotateCcw, Swords, Target, Timer, TriangleAlert, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import veri from "./veri.json";

export interface DemoKart {
  konu: string; zorluk: number; govde: string; siklar: { h: string; m: string }[]; dogru: string;
  cozum: string[]; neden: Record<string, string>; ipucu: string[];
}
type Rol = "ogrenci" | "ogretmen" | "yonetici" | "veli";
type Cevap = { konu: string; zorluk: number; dogru: boolean; sn: number };

const ROLLER: { kod: Rol; ad: string; alt: string; ikon: typeof UserRound }[] = [
  { kod: "ogrenci", ad: "Öğrenci", alt: "Soru çözün, düello yapın", ikon: UserRound },
  { kod: "ogretmen", ad: "Öğretmen", alt: "8-A'nın durumunu görün", ikon: GraduationCap },
  { kod: "yonetici", ad: "Yönetici", alt: "Dershanenin haftasına bakın", ikon: Building2 },
  { kod: "veli", ad: "Veli", alt: "Çocuğunuzun özetini okuyun", ikon: Heart },
];
const sayi = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
const sirala = (l: string[]) => new Intl.ListFormat("tr").format(l);
const Md = ({ h, sinif }: { h: string; sinif?: string }) => <span className={sinif} dangerouslySetInnerHTML={{ __html: h }} />;

export function Demo({ lgs, tyt }: { lgs: DemoKart[]; tyt: DemoKart[] }) {
  const [rol, setRol] = useState<Rol>("ogrenci");
  const [cevaplar, setCevaplar] = useState<Cevap[]>([]);
  const git = (r: Rol) => { setRol(r); document.getElementById("demo-ust")?.scrollIntoView({ behavior: "smooth" }); };
  return (
    <>
      <div className="demo-baslik" id="demo-ust">
        <h1>Kuzey Fener Akademi&apos;yi gezin</h1>
        <p>2 şubeli, 96 öğrencili örnek bir dershane. Altı haftadır KMY Arena kullanıyor. Kayıt gerekmez; bir rol seçip deneyin.</p>
      </div>
      <div className="rol-sec" role="tablist" aria-label="Rol seçin">
        {ROLLER.map((r) => (
          <button key={r.kod} role="tab" aria-selected={rol === r.kod} aria-controls="rol-panel" id={`rol-${r.kod}`} className={rol === r.kod ? "secili" : ""} onClick={() => setRol(r.kod)}>
            <r.ikon size={22} aria-hidden /><span><b>{r.ad}</b><small>{r.alt}</small></span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="rol-panel" aria-labelledby={`rol-${rol}`}>
        {rol === "ogrenci" && <Ogrenci lgs={lgs} tyt={tyt} cevaplar={cevaplar} setCevaplar={setCevaplar} ogretmeneGit={() => git("ogretmen")} />}
        {rol === "ogretmen" && <Ogretmen cevaplar={cevaplar} />}
        {rol === "yonetici" && <Yonetici />}
        {rol === "veli" && <Veli />}
      </div>
      <section className="demo-son">
        <div><h2>Kendi dershanenizde 30 gün deneyin</h2><p>Tek şube, en fazla 50 öğrenci. Kurulumu biz yaparız, ücret alınmaz.</p></div>
        <a href="/#pilot" className="dugme altin">Ücretsiz pilotu başlat <ArrowRight size={18} aria-hidden /></a>
      </section>
    </>
  );
}

// ── Öğrenci ─────────────────────────────────────────────────────────

function Ogrenci({ lgs, tyt, cevaplar, setCevaplar, ogretmeneGit }: { lgs: DemoKart[]; tyt: DemoKart[]; cevaplar: Cevap[]; setCevaplar: (f: (c: Cevap[]) => Cevap[]) => void; ogretmeneGit: () => void }) {
  const [sinav, setSinav] = useState<"LGS" | "TYT">("LGS");
  const [mod, setMod] = useState<"antrenman" | "duello">("antrenman");
  const [tur, setTur] = useState(0);
  const havuz = sinav === "LGS" ? lgs : tyt;
  return (
    <>
      <div className="demo-araclar">
        <div className="parcali" role="group" aria-label="Sınav">
          {(["LGS", "TYT"] as const).map((s) => <button key={s} aria-pressed={sinav === s} onClick={() => { setSinav(s); setTur(tur + 1); }}>{s}</button>)}
        </div>
        <div className="parcali" role="group" aria-label="Mod">
          <button aria-pressed={mod === "antrenman"} onClick={() => setMod("antrenman")}><Target size={16} aria-hidden /> Antrenman</button>
          <button aria-pressed={mod === "duello"} onClick={() => setMod("duello")}><Swords size={16} aria-hidden /> Düello</button>
        </div>
      </div>
      {mod === "antrenman"
        ? <Antrenman key={`${sinav}${tur}`} havuz={havuz} kaydet={(c) => setCevaplar((l) => [...l, c])} yenile={() => setTur(tur + 1)} ogretmeneGit={ogretmeneGit} cozulen={cevaplar.length} />
        : <Duello key={`d${sinav}${tur}`} havuz={havuz} yenile={() => setTur(tur + 1)} />}
    </>
  );
}

const SORU_SAYISI = 5;

function sonrakiSoru(havuz: DemoKart[], gorulen: Set<string>, hedef: number): DemoKart {
  const kalan = havuz.filter((s) => !gorulen.has(s.govde));
  const aday = [...(kalan.length ? kalan : havuz)].sort((a, b) => Math.abs(a.zorluk - hedef) - Math.abs(b.zorluk - hedef));
  const enYakin = Math.abs((aday[0]?.zorluk ?? 0) - hedef);
  const esit = aday.filter((s) => Math.abs(s.zorluk - hedef) === enYakin);
  return esit[gorulen.size % esit.length] as DemoKart;
}

function Antrenman({ havuz, kaydet, yenile, ogretmeneGit, cozulen }: { havuz: DemoKart[]; kaydet: (c: Cevap) => void; yenile: () => void; ogretmeneGit: () => void; cozulen: number }) {
  const [soru, setSoru] = useState(() => sonrakiSoru(havuz, new Set(), 4));
  const [gorulen] = useState(() => new Set<string>([soru.govde]));
  const [liste, setListe] = useState<Cevap[]>([]);
  const [secilen, setSecilen] = useState<string | null>(null);
  const [ipucu, setIpucu] = useState(0);
  const bas = useRef(0);
  useEffect(() => { bas.current = Date.now(); }, [soru]);
  const xp = liste.reduce((a, c) => a + (c.dogru ? 10 + c.zorluk * 2 : 2), 0);
  const seviye = [4, ...liste.map((_, i) => liste.slice(0, i + 1).reduce((z, c) => Math.max(1, Math.min(10, z + (c.dogru ? 1 : -1))), 4))];
  const simdiki = seviye.at(-1) as number;
  const bitti = liste.length === SORU_SAYISI && secilen === null;

  function sec(h: string) {
    if (secilen) return;
    const c = { konu: soru.konu, zorluk: soru.zorluk, dogru: h === soru.dogru, sn: Math.round((Date.now() - bas.current) / 1000) };
    setSecilen(h);
    setListe((l) => [...l, c]);
    kaydet(c);
  }
  function ileri() {
    setSecilen(null);
    setIpucu(0);
    if (liste.length < SORU_SAYISI) {
      const s = sonrakiSoru(havuz, gorulen, simdiki);
      gorulen.add(s.govde);
      setSoru(s);
    }
  }
  const dogru = liste.filter((c) => c.dogru).length;
  const yanlisKonular = [...new Set(liste.filter((c) => !c.dogru).map((c) => c.konu))];

  return (
    <div className="demo-iki">
      <div className="soru-alani">
        <div className="soru-ust">
          <div className="ilerleme-cubugu" role="progressbar" aria-valuemin={0} aria-valuemax={SORU_SAYISI} aria-valuenow={liste.length} aria-label="Çözülen soru"><i style={{ width: `${(liste.length / SORU_SAYISI) * 100}%` }} /></div>
          <span className="xp-rozet">{xp} XP</span>
        </div>
        {bitti ? (
          <div className="tur-sonu">
            <h2>{dogru === SORU_SAYISI ? "Hepsi doğru!" : `${SORU_SAYISI} soruda ${dogru} doğru`}</h2>
            <p>{xp} XP kazandınız.{yanlisKonular.length > 0 ? ` ${sirala(yanlisKonular)} hata defterine eklendi; yarın, 3, 7 ve 21 gün sonra yeniden sorulacak.` : " Bir sonraki turda sorular daha zor gelir."}</p>
            <div className="demo-eylem"><button className="dugme ana" onClick={ogretmeneGit}>Öğretmen bunu nasıl görüyor? <ArrowRight size={18} aria-hidden /></button><button className="dugme cizgi" onClick={yenile}><RotateCcw size={17} aria-hidden /> Bir tur daha</button></div>
          </div>
        ) : (
          <SoruKarti soru={soru} secilen={secilen} sec={sec} ipucu={ipucu} setIpucu={setIpucu}>
            {secilen && <button className="dugme ana" onClick={ileri} autoFocus>{liste.length < SORU_SAYISI ? "Sıradaki soru" : "Sonucu gör"} <ArrowRight size={18} aria-hidden /></button>}
          </SoruKarti>
        )}
      </div>
      <aside className="arka-plan">
        <h3>Arka planda olan</h3>
        <SeviyeGrafigi seviye={seviye} />
        <ul>
          <li><Target size={18} aria-hidden /><span>{liste.length === 0 ? "İlk soru orta zorlukta geldi." : liste.at(-1)?.dogru ? `Doğru yaptınız; sıradaki soru ${simdiki}. zorlukta.` : `Zorlandınız; sıradaki soru ${simdiki}. zorluğa indi.`}</span></li>
          <li><RotateCcw size={18} aria-hidden /><span>{yanlisKonular.length ? `Hata defterinde: ${sirala(yanlisKonular)}` : "Yanlış yaptığınız soru hata defterine girer."}</span></li>
          <li><GraduationCap size={18} aria-hidden /><span>{cozulen ? `Öğretmen ekranına ${cozulen} çözüm işlendi.` : "Her çözüm öğretmenin ısı haritasına işlenir."}</span></li>
        </ul>
      </aside>
    </div>
  );
}

function SoruKarti({ soru, secilen, sec, ipucu, setIpucu, children, cozumsuz, acik = true }: { soru: DemoKart; secilen: string | null; sec: (h: string) => void; ipucu?: number; setIpucu?: (n: number) => void; children?: React.ReactNode; cozumsuz?: boolean; acik?: boolean }) {
  return (
    <div className="soru-govde">
      <div className="soru-etiket"><span>{soru.konu}</span><span>Zorluk {soru.zorluk}/10</span></div>
      <p className="soru-metni"><Md h={soru.govde} /></p>
      <div className="siklar">
        {soru.siklar.map((s) => {
          const durum = !secilen ? "" : s.h === soru.dogru && acik ? "dogru" : s.h === secilen ? "yanlis" : "sonuk";
          return (
            <button key={s.h} className={`sik-dugme ${durum}`} disabled={secilen !== null} onClick={() => sec(s.h)}>
              <b>{durum === "dogru" ? <Check size={17} aria-label="Doğru cevap" /> : durum === "yanlis" ? <X size={17} aria-label="Sizin cevabınız, yanlış" /> : s.h}</b><Md h={s.m} />
            </button>
          );
        })}
      </div>
      {!secilen && setIpucu && (ipucu ?? 0) > 0 && <div className="ipucu"><Lightbulb size={18} aria-hidden /><div>{soru.ipucu.slice(0, ipucu).map((i, n) => <Md key={n} h={i} sinif="ipucu-satir" />)}</div></div>}
      {!secilen && setIpucu && (ipucu ?? 0) < soru.ipucu.length && <button className="ipucu-dugme" onClick={() => setIpucu((ipucu ?? 0) + 1)}><Lightbulb size={16} aria-hidden /> {ipucu ? "Bir ipucu daha" : "İpucu al"}</button>}
      {secilen && !cozumsuz && (
        <div className={`cozum ${secilen === soru.dogru ? "iyi" : "kotu"}`} role="status">
          <b>{secilen === soru.dogru ? `Doğru! +${10 + soru.zorluk * 2} XP` : `Doğru cevap ${soru.dogru}`}</b>
          {secilen !== soru.dogru && soru.neden[secilen] && <p><Md h={soru.neden[secilen]} /></p>}
          <ol>{soru.cozum.map((c, i) => <li key={i}><Md h={c} /></li>)}</ol>
        </div>
      )}
      {children}
    </div>
  );
}

function SeviyeGrafigi({ seviye }: { seviye: number[] }) {
  const x = (i: number) => 24 + i * 50;
  const y = (z: number) => 100 - z * 8.5;
  return (
    <figure className="seviye-grafik">
      <figcaption>Sorunun zorluğu size göre ayarlanıyor</figcaption>
      <svg viewBox="0 0 300 118" role="img" aria-label={`Zorluk sırasıyla: ${seviye.join(", ")}`}>
        {[2, 6, 10].map((z) => <g key={z}><line x1={18} x2={292} y1={y(z)} y2={y(z)} /><text x={0} y={y(z) + 4}>{z}</text></g>)}
        <polyline points={seviye.map((z, i) => `${x(i)},${y(z)}`).join(" ")} />
        {seviye.map((z, i) => <circle key={i} cx={x(i)} cy={y(z)} r={i === seviye.length - 1 ? 6 : 4} />)}
      </svg>
    </figure>
  );
}

const RAKIP = "HızlıKalem";
const SURE = 45;

function Duello({ havuz, yenile }: { havuz: DemoKart[]; yenile: () => void }) {
  const [sorular] = useState(() => {
    const l = havuz.filter((s) => s.zorluk <= 5);
    const bas = Math.floor(l.length / 3);
    return Array.from({ length: 5 }, (_, i) => l[(bas + i * 5) % l.length] as DemoKart);
  });
  const [basladi, setBasladi] = useState(false);
  const [no, setNo] = useState(0);
  const [skor, setSkor] = useState({ ben: 0, rakip: 0 });
  const [kalan, setKalan] = useState(SURE);
  const [secilen, setSecilen] = useState<string | null>(null);
  const [sonuc, setSonuc] = useState<"ben" | "rakip" | "yok" | null>(null);
  const [rakipYanildi, setRakipYanildi] = useState(false);
  const plan = useRef({ sn: 20, dogru: true });
  const soru = sorular[no] as DemoKart;

  const turuBitir = (kim: "ben" | "rakip" | "yok") => {
    setSonuc(kim);
    if (kim !== "yok") setSkor((s) => ({ ...s, [kim]: s[kim] + 1 }));
  };
  function turBaslat(yeni: number) {
    plan.current = { sn: 14 + Math.round(Math.random() * 16), dogru: Math.random() < 0.6 };
    setNo(yeni); setSecilen(null); setSonuc(null); setRakipYanildi(false); setKalan(SURE); setBasladi(true);
  }
  useEffect(() => {
    if (!basladi || sonuc) return;
    const z = setTimeout(() => {
      const yeni = kalan - 1;
      setKalan(yeni);
      if (SURE - yeni === plan.current.sn) {
        if (plan.current.dogru) turuBitir("rakip");
        else { setRakipYanildi(true); if (secilen) turuBitir("yok"); }
      } else if (yeni <= 0) turuBitir("yok");
    }, 1000);
    return () => clearTimeout(z);
  }, [basladi, kalan, sonuc, secilen]);

  function sec(h: string) {
    if (secilen || sonuc) return;
    setSecilen(h);
    if (h === soru.dogru) turuBitir("ben");
    else if (rakipYanildi) turuBitir("yok");
  }
  const macBitti = sonuc !== null && (skor.ben === 3 || skor.rakip === 3 || no === 4);

  if (!basladi) {
    return (
      <div className="soru-alani duello-giris">
        <Swords size={40} aria-hidden />
        <h2>{RAKIP} ile düello</h2>
        <p>İki öğrenci aynı soruyu aynı anda görür. İlk doğru cevap turu alır; 3 tur alan kazanır. Burada rakibi bilgisayar oynuyor, uygulamada karşınızda aynı dershaneden bir öğrenci olur.</p>
        <button className="dugme altin" onClick={() => turBaslat(0)}>Maçı başlat</button>
      </div>
    );
  }
  return (
    <div className="soru-alani">
      <div className="duello-skor">
        <div><b>Siz</b><strong>{skor.ben}</strong></div>
        <div className={`sayac${kalan <= 10 ? " az" : ""}`}><Timer size={16} aria-hidden /> {kalan}</div>
        <div><strong>{skor.rakip}</strong><b>{RAKIP}</b></div>
      </div>
      <SoruKarti key={no} soru={soru} secilen={sonuc ? secilen ?? "-" : secilen} sec={sec} cozumsuz acik={sonuc !== null} />
      <div className="duello-durum" role="status">
        {!sonuc && secilen && <p>Yanlış. {RAKIP} hâlâ düşünüyor…</p>}
        {!sonuc && rakipYanildi && <p>{RAKIP} yanlış cevap verdi. Şans sizde!</p>}
        {sonuc && <p className="belirgin">{sonuc === "ben" ? "Turu aldınız!" : sonuc === "rakip" ? `${RAKIP} sizden önce doğru cevabı verdi.` : "Bu turu kimse alamadı."}</p>}
        {sonuc && !macBitti && <button className="dugme ana" autoFocus onClick={() => turBaslat(no + 1)}>Sıradaki tur <ArrowRight size={18} aria-hidden /></button>}
        {macBitti && <>
          <p className="belirgin">{skor.ben > skor.rakip ? `Maçı ${skor.ben}–${skor.rakip} kazandınız. +16 Kupa` : skor.ben === skor.rakip ? `Maç ${skor.ben}–${skor.rakip} berabere bitti.` : `Maçı ${RAKIP} ${skor.rakip}–${skor.ben} kazandı.`}</p>
          <button className="dugme cizgi" onClick={yenile}><RotateCcw size={17} aria-hidden /> Rövanş</button>
        </>}
      </div>
    </div>
  );
}

// ── Öğretmen ────────────────────────────────────────────────────────

const USTALIK: Record<string, string> = { altin: "Altın", gumus: "Gümüş", bronz: "Bronz", zayif: "Zayıf", yok: "Çalışılmadı" };
const S = veri.sinif;
const HUCRE = new Map(S.hucreler.map((h) => [`${h[0]}|${h[1]}`, { u: String(h[2]), oran: Number(h[3]), n: Number(h[4]) }]));
const hucreTuru = (o: number, k: number) => {
  const h = HUCRE.get(`${o}|${k}`);
  return !h ? "yok" : h.u === "kesfedilmedi" ? (h.oran < 50 ? "zayif" : "bronz") : h.u;
};

function Ogretmen({ cevaplar }: { cevaplar: Cevap[] }) {
  const [secili, setSecili] = useState<[number, number]>(() => {
    const i = S.hucreler.findIndex((h) => S.konular[Number(h[1])]?.ders === "Matematik" && hucreTuru(Number(h[0]), Number(h[1])) === "zayif");
    const h = S.hucreler[Math.max(0, i)] as (string | number)[];
    return [Number(h[0]), Number(h[1])];
  });
  const [odev, setOdev] = useState(false);
  const gruplar: { ders: string; n: number }[] = [];
  for (const k of S.konular) { const s = gruplar.at(-1); if (s?.ders === k.ders) s.n++; else gruplar.push({ ders: k.ders, n: 1 }); }
  const h = HUCRE.get(secili.join("|"));
  const tur = hucreTuru(...secili);
  return (
    <>
      <section className="pano">
        <div className="pano-ust">
          <div><h2>8-A konu ısı haritası</h2><p>Satırlar öğrenciler, sütunlar konular. Bir kareye dokunun.</p></div>
          <button className={`dugme ${odev ? "cizgi" : "ana"}`} onClick={() => setOdev(true)} disabled={odev}>{odev ? <><Check size={18} aria-hidden /> Ödev gönderildi</> : "Zayıf konulara ödev ver"}</button>
        </div>
        {odev && <p className="odev-bilgi" role="status">8-A&apos;daki 12 öğrenciye en zayıf 3 konudan 10 soruluk ödev gitti. Herkes kendi seviyesinde soru görecek; kim bitirdi, kim takıldı buradan izlenecek. (Demoda gerçekten gönderilmez.)</p>}
        <div className="lejant">{Object.entries(USTALIK).map(([k, ad]) => <span key={k}><i className={`isi ${k}`} />{ad}</span>)}</div>
        <div className="isi-kap">
          <table className="isi-harita">
            <thead><tr><th />{gruplar.map((g, i) => <th key={i} colSpan={g.n} title={g.ders}>{g.ders}</th>)}</tr></thead>
            <tbody>
              {S.ogrenciler.map((o, oi) => (
                <tr key={o.ad}>
                  <th scope="row">{o.ad}</th>
                  {S.konular.map((k, ki) => (
                    <td key={ki}><button className={`isi ${hucreTuru(oi, ki)}${secili[0] === oi && secili[1] === ki ? " secili" : ""}`} aria-label={`${o.ad}, ${k.ad}: ${USTALIK[hucreTuru(oi, ki)]}`} onClick={() => setSecili([oi, ki])} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="hucre-bilgi" role="status">
          <i className={`isi ${tur}`} />
          <div><b>{S.ogrenciler[secili[0]]?.ad} · {S.konular[secili[1]]?.ad}</b>
            <span>{h ? `${h.n} soru çözdü, %${h.oran} doğru. ${tur === "zayif" ? "Telafi ödevi önerilir." : tur === "altin" ? "Bu konuda ustalaştı." : "Pekiştirmeye devam ediyor."}` : "Bu konudan henüz soru çözmedi."}</span></div>
        </div>
      </section>
      <div className="demo-iki esit">
        <section className="pano">
          <h2>Sınıfın en çok takıldığı konular</h2>
          <ul className="yatay-cubuk">{S.zayif.map((z) => <li key={z.konu}><div><span>{z.konu}</span><b>%{z.yanlis} yanlış</b></div><i><i style={{ width: `${z.yanlis}%` }} /></i><small>{z.ders} · {z.cevap} cevap</small></li>)}</ul>
        </section>
        <section className="pano">
          <h2>Az önce çözdükleriniz</h2>
          {cevaplar.length === 0 ? <p>Öğrenci sekmesinde soru çözerseniz sonucu burada, öğretmenin gördüğü biçimde çıkar.</p> : (
            <ul className="son-cevaplar">{cevaplar.slice(-6).reverse().map((c, i) => <li key={i}>{c.dogru ? <Check size={18} className="iyi" aria-label="Doğru" /> : <X size={18} className="kotu" aria-label="Yanlış" />}<span>{c.konu}</span><small>zorluk {c.zorluk} · {c.sn} sn</small></li>)}</ul>
          )}
        </section>
      </div>
    </>
  );
}

// ── Yönetici ────────────────────────────────────────────────────────

const ONERI = ["Velisini bugün arayın; sebebi ders dışı olabilir.", "Rehberlik görüşmesi planlayın ve ödev yükünü azaltın.", "10 soruluk kolay bir tekrar ödeviyle geri çağırın."];

function Yonetici() {
  const o = veri.ozet;
  const [acik, setAcik] = useState(0);
  const trend = o.trend.filter((x) => x.soru > 0);
  const yuzde = (n: number) => `%${Math.round((n / o.ogrenci) * 100)}`;
  return (
    <>
      <div className="kpi-ler">
        {[
          [yuzde(o.aktif_bugun), "bugün soru çözdü", `${o.aktif_bugun} öğrenci`],
          [yuzde(o.aktif_hafta), "bu hafta aktif", `${o.aktif_hafta}/${o.ogrenci} öğrenci`],
          [sayi(o.soru_hafta), "soru, son 7 gün", `öğrenci başı ${Math.round(o.soru_hafta / o.aktif_hafta)}`],
          [String(veri.riskliler.length), "öğrenci dikkat istiyor", "erken uyarı listesi"],
        ].map(([d, e, a]) => <div key={e}><strong>{d}</strong><b>{e}</b><small>{a}</small></div>)}
      </div>
      <div className="demo-iki">
        <section className="pano"><h2>Haftalara göre çözülen soru</h2><Sutunlar veri={trend.map((x) => ({ ad: new Date(x.hafta).toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" }), n: x.soru }))} />
          <p className="not">Son sütun içinde bulunulan haftadır, henüz bitmedi.</p>
        </section>
        <section className="pano">
          <h2>Dikkat isteyen öğrenciler</h2>
          <ul className="risk-listesi">{veri.riskliler.slice(0, 4).map((r, i) => (
            <li key={r.ad}><button aria-expanded={acik === i} onClick={() => setAcik(acik === i ? -1 : i)}><TriangleAlert size={18} className={r.puan >= 60 ? "kotu" : "orta"} aria-hidden /><b>{r.ad}</b><small>risk {r.puan}</small></button>
              {acik === i && <div><p>{r.nedenler.join(" · ")}</p><p className="oneri">{ONERI[i % ONERI.length]}</p></div>}</li>
          ))}</ul>
        </section>
      </div>
      <section className="pano"><h2>Şubeler, son 7 gün</h2>
        <table className="sade"><thead><tr><th>Şube</th><th>Aktif</th><th>Soru</th><th>Doğruluk</th></tr></thead>
          <tbody>{o.subeler.map((s) => <tr key={s.ad}><td>{s.ad}</td><td>{s.aktif}/{s.ogrenci}</td><td>{sayi(s.soru)}</td><td>%{s.dogruluk}</td></tr>)}</tbody></table>
      </section>
    </>
  );
}

function Sutunlar({ veri: v }: { veri: { ad: string; n: number }[] }) {
  const enCok = Math.max(...v.map((x) => x.n));
  return (
    <div className="sutunlar" role="img" aria-label={v.map((x) => `${x.ad}: ${x.n}`).join(", ")}>
      {v.map((x, i) => <div key={x.ad} title={`${x.ad}: ${sayi(x.n)} soru`}><b>{sayi(x.n)}</b><i className={i === v.length - 1 ? "suren" : ""} style={{ height: `${(x.n / enCok) * 160}px` }} /><span>{x.ad}</span></div>)}
    </div>
  );
}

// ── Veli ────────────────────────────────────────────────────────────

function Veli() {
  const v = veri.veli;
  const net = veri.gelisim.denemeler.map((d) => ({ ad: new Date(d.tarih).toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" }), net: Number(d.net) }));
  return (
    <div className="demo-iki">
      <section className="pano">
        <h2>{v.ad}&apos;in haftası</h2>
        <div className="veli-sayilar"><div><strong>{sayi(v.hafta_soru)}</strong><span>soru</span></div><div><strong>%{v.dogruluk}</strong><span>doğru</span></div><div><strong>{sayi(v.hafta_dk)}</strong><span>dakika</span></div><div><strong className="ates"><Flame size={22} aria-hidden /> {v.seri}</strong><span>gün seri</span></div></div>
        <h3>İyi gittiği konular</h3><ul className="noktali">{v.guclu.map((k) => <li key={k}>{k.replace(/\.$/, "")}</li>)}</ul>
        <h3>Desteklenebilecek konular</h3><ul className="noktali">{v.gelisecek.map((k) => <li key={k}>{k.replace(/\.$/, "")}</li>)}</ul>
        <p className="not">Veli yalnızca özeti görür; düello, klan ve sohbet içerikleri gösterilmez.</p>
      </section>
      <section className="pano"><h2>Deneme netleri</h2>
        <ul className="net-listesi">{net.map((n, i) => <li key={n.ad}><span>{n.ad}</span><i><i style={{ width: `${(n.net / 90) * 100}%` }} /></i><b>{sayi(n.net)}</b>{i > 0 && <small>{n.net >= (net[i - 1]?.net ?? 0) ? "+" : ""}{sayi(n.net - (net[i - 1]?.net ?? 0))}</small>}</li>)}</ul>
        <p className="not">LGS denemesi, 90 soru üzerinden toplam net.</p>
        <h3>Ödevler</h3>
        <ul className="son-cevaplar">{v.odevler.slice(0, 5).map((o) => <li key={o.baslik}>{o.bitti ? <Check size={18} className="iyi" aria-label="Bitti" /> : <Timer size={18} className="orta" aria-label="Sürüyor" />}<span>{o.baslik.replace(" — ", ": ")}</span><small>{o.cozulen}/{o.soru_sayisi}</small></li>)}</ul>
      </section>
    </div>
  );
}

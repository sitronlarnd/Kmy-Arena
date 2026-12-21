import { t } from "@kmy/shared/i18n";
import type { CSSProperties, ReactNode } from "react";
import { Hareketsizlik } from "./Hareketsizlik";
import { Ikon, type IkonAdi } from "./Ikon";
import { PanelBantlari } from "./PanelBantlari";

type PanelAdi = "ogretmen" | "dershane" | "merkez";

const MENU: Record<PanelAdi, Array<{ yol: string; ad: string; ikon: IkonAdi } | { bolum: string }>> = {
  ogretmen: [
    { bolum: "Öğretmen" },
    { yol: "/ogretmen", ad: "Sınıflarım", ikon: "sinif" },
    { yol: "/ogretmen/odevler", ad: "Ödevler", ikon: "odev" },
    { yol: "/ogretmen/sorular", ad: "Soru arşivim", ikon: "arsiv" },
    { yol: "/ogretmen/konu", ad: "Konu anlatımları", ikon: "anlatim" },
    { yol: "/ogretmen/turnuva", ad: "Sınıf turnuvası", ikon: "turnuva" },
    { yol: "/ogretmen/canli", ad: "Canlı yarışma", ikon: "canli" },
    { yol: "/ogretmen/bekleyenler", ad: "Bekleyenler", ikon: "bayrak" },
    { yol: "/ogretmen/duyuru", ad: "Duyuru", ikon: "duyuru" },
  ],
  dershane: [
    { bolum: "Dershane" },
    { yol: "/dershane", ad: "Genel bakış", ikon: "genel" },
    { yol: "/dershane/ogrenciler", ad: "Öğrenciler", ikon: "kisi" },
    { yol: "/dershane/ogretmenler", ad: "Öğretmenler", ikon: "ekip" },
    { bolum: "Kayıt ve ekip" },
    { yol: "/dershane/kayit", ad: "Öğrenci kaydı ve davet", ikon: "ekle" },
    { yol: "/dershane/veliler", ad: "Veliler", ikon: "kalp" },
    { yol: "/dershane/ekip", ad: "Ekip ve roller", ikon: "ekip" },
    { yol: "/dershane/yapi", ad: "Şubeler ve sınıflar", ikon: "bina" },
    { yol: "/dershane/toplu", ad: "Toplu işlemler", ikon: "odev" },
    { bolum: "Raporlar ve etkinlik" },
    { yol: "/dershane/deneme", ad: "Deneme sınavları", ikon: "liste" },
    { yol: "/dershane/etki", ad: "Etki raporu", ikon: "artis" },
    { yol: "/dershane/odul", ad: "Etkinlik ve ödüller", ikon: "turnuva" },
    { yol: "/dershane/destek", ad: "Destek ve faturalar", ikon: "destek" },
    { yol: "/dershane/rehberlik", ad: "Rehberlik", ikon: "rehber" },
    { yol: "/dershane/ayarlar", ad: "Ayarlar ve duyuru", ikon: "ayar" },
    { bolum: "Sınıflar" },
    { yol: "/ogretmen", ad: "Sınıf analizi", ikon: "sinif" },
    { yol: "/ogretmen/bekleyenler", ad: "Bekleyenler", ikon: "bayrak" },
  ],
  merkez: [
    { bolum: "Merkez" },
    { yol: "/merkez", ad: "Genel bakış", ikon: "genel" },
    { yol: "/merkez/ai", ad: "Soru havuzu", ikon: "yildizlar" },
    { yol: "/merkez/bayraklar", ad: "Özellik bayrakları", ikon: "bayrak" },
    { yol: "/merkez/sistem", ad: "Sistem ve sürüm", ikon: "ayar" },
    { bolum: "Dershaneler" },
    { yol: "/merkez/dershaneler", ad: "Dershaneler", ikon: "bina" },
    { yol: "/merkez/paketler", ad: "Paketler", ikon: "paket" },
    { yol: "/merkez/destek", ad: "Destek talepleri", ikon: "destek" },
    { yol: "/merkez/duyuru", ad: "Duyuru ve e-posta", ikon: "duyuru" },
    { bolum: "İçerik" },
    { yol: "/merkez/mufredat", ad: "Müfredat", ikon: "arsiv" },
    { yol: "/merkez/ekonomi", ad: "Oyun ekonomisi", ikon: "altin" },
    { yol: "/merkez/takvim", ad: "Etkinlik takvimi", ikon: "takvim" },
    { yol: "/merkez/moderasyon", ad: "Moderasyon", ikon: "moderasyon" },
    { bolum: "Satış ve finans" },
    { yol: "/merkez/tanitim", ad: "Tanıtım e-postası", ikon: "gonder" },
    { yol: "/merkez/teklifler", ad: "Teklifler ve pilotlar", ikon: "telefon" },
    { yol: "/merkez/finans", ad: "Faturalar", ikon: "para" },
    { bolum: "Yönetim" },
    { yol: "/merkez/ekip", ad: "Merkez ekibi", ikon: "ekip" },
    { yol: "/merkez/denetim", ad: "Denetim kayıtları", ikon: "arsiv" },
  ],
};

export function PanelKabugu({ baslik, children, panel, aktif, yol, sag }: { baslik: string; children: ReactNode; panel?: PanelAdi; aktif?: string; yol?: ReactNode; sag?: ReactNode }) {
  const p: PanelAdi = panel ?? (baslik === t("panel.merkez") ? "merkez" : "ogretmen");
  // Kısa metin yer bilgisidir (başlığın üstünde); uzun metin sayfa açıklamasıdır (altında)
  const uzun = typeof yol === "string" && yol.length > 60;
  return (
    <div className="kabuk">
      <nav className="yan" aria-label="Panel menüsü">
        <div className="logo"><img src="/icon.png" alt="" width={36} height={36} />{t("uygulama.ad")}</div>
        {MENU[p].map((m, i) =>
          "bolum" in m ? (
            <div key={i} className="bolum">{m.bolum}</div>
          ) : (
            <a key={m.yol} href={m.yol} className={aktif === m.yol ? "aktif" : undefined}><Ikon ad={m.ikon} />{m.ad}</a>
          ),
        )}
        <div className="alt"><a href="/cikis"><Ikon ad="cikis" boyut={16} />{t("giris.cikisYap")}</a></div>
      </nav>
      <div className="ana">
        <header className="ust">
          <div style={{ flex: 1 }}>
            {yol && !uzun && <div className="yol">{yol}</div>}
            <h1>{baslik}</h1>
            {uzun && <div className="yol aciklama">{yol}</div>}
          </div>
          {sag}
        </header>
        {p !== "merkez" && <PanelBantlari />}
        {p === "merkez" && <Hareketsizlik />}
        <main className="icerik">{children}</main>
      </div>
    </div>
  );
}

export function Kart({ baslik, aciklama, children, genis, vurgu }: { baslik?: string; aciklama?: string; children?: ReactNode; genis?: boolean; vurgu?: boolean }) {
  return (
    <section className={`kart${genis ? " genis" : ""}${vurgu ? " vurgu" : ""}`}>
      {baslik && <h3>{baslik}</h3>}
      {aciklama && <p>{aciklama}</p>}
      {children}
    </section>
  );
}

/** Üst sıradaki sayı kartları: kaç tane olursa olsun satırı boşluksuz doldurur. */
export function Metrikler({ children, sutun = 4 }: { children: ReactNode; sutun?: number }) {
  return <div className="metrik-izgara" style={{ "--sutun": sutun } as CSSProperties}>{children}</div>;
}

export function Metrik({ deger, etiket, renk, ikon, alt, yol }: { deger: string | number; etiket: string; renk: string; ikon: IkonAdi; alt?: ReactNode; yol?: string }) {
  const ic = (
    <div className="metrik">
      <div className="ikon" style={{ background: `${renk}1f`, color: renk }}><Ikon ad={ikon} boyut={22} /></div>
      <div>
        <strong>{deger}</strong>
        <span>{etiket}</span>
        {alt}
      </div>
    </div>
  );
  return yol ? <a href={yol} className="kart tik">{ic}</a> : <section className="kart">{ic}</section>;
}

/** Önceki döneme göre değişim: ok + metin (renk tek başına anlam taşımaz). */
export function Degisim({ simdi, once, metin = "geçen haftaya göre" }: { simdi: number; once: number; metin?: string }) {
  if (!once) return null;
  const y = Math.round(((simdi - once) / once) * 100);
  if (y === 0) return <span className="degisim">değişmedi, {metin}</span>;
  return <span className={`degisim ${y > 0 ? "yukari" : "asagi"}`}><b>{y > 0 ? "▲" : "▼"} %{Math.abs(y)}</b> {metin}</span>;
}

export function Risk({ puan }: { puan: number }) {
  return <span className={`risk ${puan >= 60 ? "y" : puan >= 30 ? "o" : "d"}`} title="Risk skoru">{puan}</span>;
}

export function Cubuk({ oran }: { oran: number }) {
  return <div className="cubuk"><i style={{ width: `${Math.round(Math.min(1, Math.max(0, oran)) * 100)}%` }} /></div>;
}

const bicim = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 1 });

/** Eksen için yuvarlak üst sınır (1, 2, 2,5, 5 × 10ⁿ) */
function yuvarlakUst(v: number): number {
  if (v <= 0) return 1;
  const us = 10 ** Math.floor(Math.log10(v));
  return ([1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].find((k) => k * us >= v) ?? 10) * us;
}

/**
 * Çizgi grafiği (SVG). `surenSon`: son nokta henüz bitmemiş dönemdir (ör. içinde bulunulan hafta);
 * kesik çizgiyle ve açık renkle gösterilir ki düşüş sanılmasın. `alt`/`ust`: eksen aralığı (net grafiği sıfırdan başlamak zorunda değil).
 */
export function CizgiGrafik({ veri, etiketler, yukseklik = 220, genislik = 960, surenSon = false, alt = 0, ust, birim = "", ad = "Haftalık eğilim grafiği" }: {
  veri: number[]; etiketler: string[]; yukseklik?: number; genislik?: number; surenSon?: boolean; alt?: number; ust?: number; birim?: string; ad?: string;
}) {
  const g = genislik;
  const [sol, sag, tepe, dip] = [52, 24, 26, 34];
  const enUst = ust ?? yuvarlakUst(Math.max(1, ...veri));
  const x = (i: number) => sol + 18 + (i * (g - sol - sag - 36)) / Math.max(1, veri.length - 1);
  const y = (v: number) => yukseklik - dip - ((v - alt) / Math.max(1e-9, enUst - alt)) * (yukseklik - dip - tepe);
  const kesin = surenSon && veri.length > 1 ? veri.slice(0, -1) : veri;
  const yolD = kesin.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const n = veri.length - 1;
  return (
    <div className="grafik-kap">
      <svg className="grafik" viewBox={`0 0 ${g} ${yukseklik}`} role="img" aria-label={`${ad}: ${veri.map((v, i) => `${etiketler[i]} ${bicim(v)}`).join(", ")}`}>
        {[0, 0.5, 1].map((o) => {
          const v = alt + (enUst - alt) * o;
          return <g key={o}><line className="izgara" x1={sol} x2={g - sag} y1={y(v)} y2={y(v)} /><text x={sol - 10} y={y(v) + 4} textAnchor="end">{bicim(v)}</text></g>;
        })}
        <path className="alan-dolgu" d={`${yolD} L${x(kesin.length - 1)},${y(alt)} L${x(0)},${y(alt)} Z`} />
        <path className="cizgi" d={yolD} />
        {surenSon && n > 0 && <path className="cizgi-suren" d={`M${x(n - 1)},${y(veri[n - 1] ?? 0)} L${x(n)},${y(veri[n] ?? 0)}`} />}
        {veri.map((v, i) => (
          <g key={i} className="nokta">
            <title>{`${etiketler[i]}: ${bicim(v)}${birim}${surenSon && i === n ? " (sürüyor)" : ""}`}</title>
            <rect x={x(i) - 40} y={0} width={80} height={yukseklik} fill="transparent" />
            <circle cx={x(i)} cy={y(v)} r={5} className={surenSon && i === n ? "suren" : undefined} />
            <text className="deger" x={x(i)} y={y(v) - 12} textAnchor="middle">{bicim(v)}</text>
            <text x={x(i)} y={yukseklik - 10} textAnchor="middle">{surenSon && i === n ? "bu hafta" : etiketler[i]}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function CubukGrafik({ veri, etiketler, yukseklik = 180, birim = " soru", ad = "Günlük çalışma grafiği" }: { veri: number[]; etiketler: string[]; yukseklik?: number; birim?: string; ad?: string }) {
  const g = 960;
  const sol = 52;
  const enUst = yuvarlakUst(Math.max(1, ...veri));
  const w = (g - sol - 12) / Math.max(1, veri.length);
  const boy = (v: number) => (v / enUst) * (yukseklik - 48);
  const atla = Math.ceil(veri.length / 12);
  return (
    <div className="grafik-kap">
      <svg className="grafik" viewBox={`0 0 ${g} ${yukseklik}`} role="img" aria-label={ad}>
        {[0, 0.5, 1].map((o) => <g key={o}><line className="izgara" x1={sol} x2={g - 8} y1={yukseklik - 28 - boy(enUst * o)} y2={yukseklik - 28 - boy(enUst * o)} /><text x={sol - 10} y={yukseklik - 24 - boy(enUst * o)} textAnchor="end">{bicim(enUst * o)}</text></g>)}
        {veri.map((v, i) => {
          const h = boy(v), en = Math.min(28, w * 0.72), bx = sol + i * w + (w - en) / 2, by = yukseklik - 28, r = Math.min(4, h, en / 2);
          return (
            <g key={i} className="nokta">
              <title>{`${etiketler[i]}: ${bicim(v)}${birim}`}</title>
              <rect x={sol + i * w} y={0} width={w} height={yukseklik} fill="transparent" />
              {h > 0 && <path className="cubuk-g" style={{ animationDelay: `${i * 15}ms` }} d={`M${bx},${by} V${by - h + r} Q${bx},${by - h} ${bx + r},${by - h} H${bx + en - r} Q${bx + en},${by - h} ${bx + en},${by - h + r} V${by} Z`} />}
              {i % atla === 0 && <text x={sol + i * w + w / 2} y={yukseklik - 8} textAnchor="middle">{etiketler[i]}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

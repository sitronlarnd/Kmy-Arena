import { DEMO_SORULAR } from "@kmy/shared/demo";
import "katex/dist/katex.min.css";
import { Demo, type DemoKart } from "./Demo";
import "./demo.css";
import { html } from "./md";

export const metadata = {
  title: "Canlı demo — KMY Arena",
  description: "Kayıt olmadan deneyin: öğrenci gibi soru çözün, öğretmen gibi sınıfınızı görün, yönetici gibi dershanenizin haftasına bakın.",
};

/** Her sınavda zorluğa göre dengeli bir seçki; bütün banka tarayıcıya gönderilmez. */
function sec(sinav: "LGS" | "TYT"): DemoKart[] {
  const l = DEMO_SORULAR.filter((s) => s.sinav === sinav);
  const secilen = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((z) => l.filter((s) => s.zorluk === z).slice(0, 4));
  return secilen.map((s) => ({
    konu: s.konu,
    zorluk: s.zorluk,
    govde: html(s.govde),
    siklar: Object.entries(s.siklar).map(([h, m]) => ({ h, m: html(m ?? "") })),
    dogru: s.dogru,
    cozum: s.cozum.map(html),
    neden: Object.fromEntries(Object.entries(s.celdirici).map(([h, m]) => [h, html(m ?? "")])),
    ipucu: s.ipucu.map(html),
  }));
}

export default function DemoSayfasi() {
  return (
    <>
      <header className="ust">
        <div className="kap">
          <a href="/" className="logo"><img src="/logo.svg" alt="" width={36} height={36} />KMY Arena</a>
          <nav aria-label="Bölümler"><a href="/#ozellikler">Özellikler</a><a href="/#sss">SSS</a></nav>
          <a href="/#pilot" className="dugme ana kucuk">30 gün ücretsiz dene</a>
        </div>
      </header>
      <main className="kap demo">
        <Demo lgs={sec("LGS")} tyt={sec("TYT")} />
      </main>
      <footer><div className="kap"><span>Kuzey Fener Akademi kurgusal bir dershanedir; adlar ve sonuçlar tanıtım için hazırlanmıştır.</span><span><a href="/">Ana sayfa</a> · <a href="/gizlilik">Gizlilik ve KVKK</a></span></div></footer>
    </>
  );
}

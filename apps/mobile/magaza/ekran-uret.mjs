/**
 * App Store ekran görüntüleri (6,9" iPhone, 1320×2868). Yerel yığın + örnek dershane açıkken:
 *   node apps/mobile/magaza/ekran-uret.mjs [yalnızca bu numaralar…]
 * Uygulamanın web derlemesini açar, gerçek ekranların görüntüsünü alıp başlıklı çerçeveye yerleştirir.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const UYG = process.env.UYGULAMA ?? "http://localhost:8081";
const API = process.env.API ?? "http://localhost:3001";
const PG = process.env.PG ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
const SIFRE = process.env.SIFRE ?? "KmyDemo!2026";
const KLASOR = new URL("./ekran/tr/", import.meta.url).pathname;
const env = Object.fromEntries(readFileSync(new URL("../../../.env.yerel", import.meta.url), "utf8").trim().split("\n").map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const sql = (s) => execFileSync("psql", [PG, "-Atc", s], { encoding: "utf8" }).trim();
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const DURUM = 54; // iPhone durum çubuğu yüksekliği (web derlemesinde yok, çerçevede çizilir)

const tarayici = await chromium.launch();
async function telefon(mail) {
  const b = await tarayici.newContext({ viewport: { width: 440, height: 956 - DURUM }, deviceScaleFactor: 3, locale: "tr-TR", timezoneId: "Europe/Istanbul", colorScheme: "light" });
  const s = await b.newPage();
  await s.goto(`${UYG}/giris`);
  await s.locator("input").nth(0).fill(`${mail}@kuzeyfener.demo`);
  await s.locator("input").nth(1).fill(SIFRE);
  await s.keyboard.press("Enter");
  await s.waitForURL((u) => !u.pathname.includes("giris"), { timeout: 20000 });
  await bekle(1500);
  return s;
}
async function jeton(mail) {
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: env.SUPABASE_ANON_KEY, "content-type": "application/json" }, body: JSON.stringify({ email: `${mail}@kuzeyfener.demo`, password: SIFRE }) });
  return (await r.json()).access_token;
}
const istek = async (t, yol, govde) => (await fetch(`${API}/api/${yol}`, { method: "POST", headers: { authorization: `Bearer ${t}`, "content-type": "application/json" }, body: JSON.stringify(govde) })).json();
const git = async (s, yol, ms = 3000) => { await s.goto(UYG + yol); await bekle(ms); };

const EKRANLAR = [
  { no: 1, baslik: "Seviyene göre\nsoru çöz", alt: "Doğru yaptıkça zorlaşır, takılınca kolaylaşır", async cek(s) {
    let soru;
    s.on("response", async (r) => { if (r.url().includes("soru/siradaki") && r.request().method() === "POST") soru = (await r.json().catch(() => null))?.soru ?? soru; });
    await git(s, "/soru?mod=antrenman&kazanimKodu=LGS.MAT.03.05", 3500);
    const dogru = sql(`select dogru from public.soru where id = '${soru.id}'`);
    await s.getByLabel(`${dogru} şıkkı`).click();
    await bekle(400);
    const onay = s.getByRole("button", { name: /onayla|cevapla|kontrol/i });
    if (await onay.count()) await onay.first().click();
    await bekle(1900);
  } },
  { no: 2, baslik: "Arkadaşınla aynı\nsoruda yarış", alt: "İlk doğru cevap turu alır", async cek(s) {
    const [a, b] = [await jeton("ogrenci"), await jeton("ogrenci02")];
    const d = await istek(a, "duello/davet", { dersKodu: "lgs_matematik" });
    await istek(b, "duello/katil", { kod: d.davetKodu ?? d.kod });
    await s.goto(`${UYG}/duello/${d.duelloId}`);
    for (const kim of [a, b, a, null]) {
      for (let i = 0; i < 40; i++) {
        const y = await istek(a, "duello/durum", { id: d.duelloId });
        const t = y.turlar?.find((x) => x.sira === y.gecerli_tur);
        if (t?.soru && !t.kapandi && Date.parse(t.acilis) < Date.now()) {
          if (kim) await istek(kim, "duello/cevap", { id: d.duelloId, sira: t.sira, secilen: sql(`select dogru from public.soru where id = '${t.soru.id}'`), rttMs: 0 });
          break;
        }
        await bekle(500);
      }
      await bekle(1500);
    }
    await bekle(3000);
  } },
  { no: 3, baslik: "Klanınla\nboss'u yen", alt: "Klanın gücü çözdüğünüz sorulardan gelir", yol: "/klan" },
  { no: 4, baslik: "Her gün\nyeni görevler", alt: "Serini koru, Altın ve XP kazan", yol: "/" },
  { no: 5, baslik: "Ne kadar\nilerlediğini gör", alt: "Haftalık soru, doğruluk ve deneme netlerin", yol: "/gelisim" },
  { no: 6, baslik: "Konu konu\nustalaş", alt: "Bronz, gümüş ve altın konuların haritada", yol: "/harita" },
  { no: 7, baslik: "Haftalık ligde\nyüksel", alt: "Herkes takma adla yarışır", yol: "/lig" },
  { no: 8, baslik: "Karakterini\ngeliştir", alt: "Seviye atla, görünüm ve rozet topla", yol: "/profil" },
];

const RENK = ["#5b3fd6", "#c2410c", "#0f766e", "#5b3fd6", "#1d4ed8", "#0f766e", "#b45309", "#5b3fd6"];
async function cercevele(e, png) {
  const s = await tarayici.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 });
  // Durum çubuğu, ekranın üst kenar rengiyle devam eder.
  await s.setContent(`<html lang="tr"><style>
    @font-face{font-family:N;font-weight:900;src:url(data:font/ttf;base64,${readFileSync(new URL("../../../node_modules/@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf", import.meta.url)).toString("base64")})}
    @font-face{font-family:N;font-weight:700;src:url(data:font/ttf;base64,${readFileSync(new URL("../../../node_modules/@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf", import.meta.url)).toString("base64")})}
    *{box-sizing:border-box;margin:0}body{width:440px;height:956px;overflow:hidden;background:${RENK[e.no - 1]};font-family:N;color:#fff;text-align:center}
    h1{font-weight:900;font-size:42px;line-height:1.06;letter-spacing:-.02em;white-space:pre-line;padding-top:36px}
    p{font-weight:700;font-size:18.5px;opacity:.92;margin-top:12px}
    .t{width:336px;margin:26px auto 0;padding:8px;border-radius:52px;background:#0c0d18;box-shadow:0 26px 60px #0007}
    .e{border-radius:44px;overflow:hidden;position:relative;background:#fff}
    .d{position:relative;height:${(DURUM * 320) / 440}px;font-weight:900;font-size:14.5px;overflow:hidden}
    .d canvas{position:absolute;inset:0;width:100%;height:100%}
    .d b{position:absolute;left:34px;top:13px}.d i{position:absolute;left:50%;top:10px;width:98px;height:27px;margin-left:-49px;border-radius:14px;background:#000}
    .d svg{position:absolute;right:26px;top:16px}
    .e img{display:block;width:320px}</style>
    <h1>${e.baslik}</h1><p>${e.alt}</p>
    <div class="t"><div class="e"><div class="d"><canvas width="320" height="1"></canvas><b>9:41</b><i></i>
    <svg width="46" height="14" viewBox="0 0 46 14" fill="currentColor"><rect x="0" y="8" width="3" height="5" rx="1"/><rect x="4.500" y="5.500" width="3" height="7.500" rx="1"/><rect x="9" y="3" width="3" height="10" rx="1"/><rect x="13.500" y="0.500" width="3" height="12.500" rx="1"/><rect x="21.500" y="1.500" width="21" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="23.500" y="3.500" width="17" height="7" rx="1.500"/><rect x="43.500" y="5" width="1.500" height="4" rx=".7"/></svg></div>
    <img src="data:image/png;base64,${png.toString("base64")}"></div></div></html>`);
  await s.evaluate(async () => {
    await document.fonts.ready;
    const g = document.querySelector("img"); await g.decode();
    const c = document.querySelector("canvas").getContext("2d");
    c.drawImage(g, 0, 0, g.naturalWidth, 1, 0, 0, 320, 1);
    const p = c.getImageData(160, 0, 1, 1).data;
    document.querySelector(".d").style.color = p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11 > 150 ? "#111" : "#fff";
  });
  await s.screenshot({ path: `${KLASOR}${String(e.no).padStart(2, "0")}.png` });
  await s.close();
}

const secili = process.argv.slice(2).map(Number);
mkdirSync(KLASOR, { recursive: true });
await Promise.all(EKRANLAR.filter((e) => !secili.length || secili.includes(e.no)).map(async (e) => {
  const s = await telefon("ogrenci");
  if (e.cek) await e.cek(s); else await git(s, e.yol);
  await cercevele(e, await s.screenshot());
  console.log("✔", e.no, e.baslik.replace("\n", " "));
}));
await tarayici.close();

/**
 * Zamanlanmış işler. Listeyi apps/api/vercel.json'daki "crons" bölümünden okur (saatler UTC),
 * dakikada bir bakar, zamanı gelen işi API'de çağırır. Bir iş sürerken aynısı ikinci kez başlamaz.
 */
import { readFileSync } from "node:fs";

const API = process.env.API_IC ?? "http://api:3000";
const SIR = process.env.CRON_SECRET;

/** Cron alanı: yıldız, 5, 1-5, 7-13, yıldız/5, 1-30/10 ve virgüllü listeler. */
export function alanUyar(alan, deger, enAz) {
  return alan.split(",").some((p) => {
    const [aralik, adim] = p.split("/");
    if (aralik === "*") return (deger - enAz) % Number(adim ?? 1) === 0;
    const [bas, son] = aralik.split("-").map(Number);
    if (son === undefined && adim === undefined) return deger === bas;
    return deger >= bas && deger <= (son ?? Infinity) && (deger - bas) % Number(adim ?? 1) === 0;
  });
}

export function zamaniMi(ifade, t) {
  const [dk, sa, gun, ay, hafta] = ifade.trim().split(/\s+/);
  const g = alanUyar(gun, t.getUTCDate(), 1);
  const h = alanUyar(hafta.replace(/\b7\b/g, "0"), t.getUTCDay(), 0);
  // Standart cron: gün ve haftanın günü birlikte kısıtlıysa biri yeter.
  const gunTamam = gun !== "*" && hafta !== "*" ? g || h : g && h;
  return alanUyar(dk, t.getUTCMinutes(), 0) && alanUyar(sa, t.getUTCHours(), 0) && alanUyar(ay, t.getUTCMonth() + 1, 1) && gunTamam;
}

const suren = new Set();
async function calistir(yol) {
  if (suren.has(yol)) return console.log(`atlandı (sürüyor) ${yol}`);
  suren.add(yol);
  const t0 = Date.now();
  try {
    const r = await fetch(API + yol, { headers: { authorization: `Bearer ${SIR}` }, signal: AbortSignal.timeout(10 * 60_000) });
    console.log(`${r.status} ${yol} ${Date.now() - t0} ms ${(await r.text()).slice(0, 300)}`);
  } catch (h) {
    console.error(`HATA ${yol} ${h instanceof Error ? h.message : h}`);
  } finally {
    suren.delete(yol);
  }
}

if (import.meta.filename === process.argv[1]) {
  if (!SIR) { console.error("CRON_SECRET tanımlı değil"); process.exit(1); }
  const isler = JSON.parse(readFileSync(new URL("./isler.json", import.meta.url), "utf8")).crons;
  console.log(`${isler.length} zamanlanmış iş yüklendi`);
  const bekle = () => setTimeout(() => {
    const simdi = new Date();
    for (const i of isler) if (zamaniMi(i.schedule, simdi)) void calistir(i.path);
    bekle();
  }, 60_000 - (Date.now() % 60_000) + 250);
  bekle();
  // İlk kurulumda havuz boştur; açılışta bir kez doldurulur (doluysa hiçbir şey yapmaz)
  setTimeout(() => void calistir("/api/cron/havuz-doldur"), 20_000);
  for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => process.exit(0));
}

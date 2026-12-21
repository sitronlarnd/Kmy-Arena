import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { Rng, SABLONLAR, sablondanUret, sablonKodlari, soruKur, type UretilenSoru } from "../src/sablon";
import type { SinavTuru } from "../src/tipler";

const kazanimlar = new Map<string, SinavTuru>();
for (const f of ["lgs", "tyt", "ayt", "ydt"]) {
  const m = JSON.parse(readFileSync(new URL(`../../../seed/mufredat/${f}.json`, import.meta.url), "utf8")) as
    { sinav_turu: SinavTuru; dersler: { uniteler: { kazanimlar: { kod: string }[] }[] }[] };
  for (const d of m.dersler) for (const u of d.uniteler) for (const k of u.kazanimlar) kazanimlar.set(k.kod, m.sinav_turu);
}

function denetle(q: UretilenSoru, sinav: SinavTuru): void {
  const h = Object.keys(q.siklar), m = `${q.kod}: ${q.govde} ${JSON.stringify(q.siklar)}`;
  assert.equal(h.length, sinav === "LGS" ? 4 : 5, m);
  assert.equal(new Set(Object.values(q.siklar)).size, h.length, `aynı şık: ${m}`);
  assert.ok(h.includes(q.dogru) && !(q.dogru in q.celdirici), m);
  assert.equal(Object.keys(q.celdirici).length, h.length - 1, m);
  const metinler = [q.govde, ...Object.values(q.siklar), ...Object.values(q.celdirici), ...q.cozum, ...q.ipucu];
  for (const x of metinler) {
    assert.ok(x.trim().length > 0, m);
    assert.equal((x.match(/\$/g) ?? []).length % 2, 0, `LaTeX kapanmamış: ${x} | ${m}`);
    assert.equal((x.match(/\*\*/g) ?? []).length % 2, 0, `kalın kapanmamış: ${x} | ${m}`);
    let d = 0;
    for (const c of x) { if (c === "{") d++; if (c === "}") d--; assert.ok(d >= 0, x); }
    assert.equal(d, 0, `süslü parantez: ${x}`);
    assert.doesNotMatch(x, /undefined|\bNaN\b|Infinity|\[object|\{\}|\$\{|%[abTk]\b/, m);
    assert.doesNotMatch(x, /\+ -|- -|\t/, `işaret: ${x} | ${m}`);
  }
}

describe("AI'sız soru üretimi", () => {
  it("bütün kodlar müfredatta var ve her kazanımın şablonu var", () => {
    const eksik = sablonKodlari().filter((k) => !kazanimlar.has(k));
    assert.deepEqual(eksik, []);
    assert.deepEqual([...kazanimlar.keys()].filter((k) => !sablonKodlari().includes(k)), [], "şablonsuz kazanım");
  });
  it("her şablonun her kazanımı geçerli soru üretir", () => {
    const hatalar: string[] = [];
    for (const [i, s] of SABLONLAR.entries()) for (const kod of s.kod) {
      const sinav = kazanimlar.get(kod) as SinavTuru, r = new Rng(i * 7919 + 1);
      let n = 0;
      for (let j = 0; j < 150; j++) {
        const z = r.tam(s.z[0], s.z[1]), t = s.uret(r, z), q = t && soruKur(t, kod, sinav, z, r);
        if (q) { try { denetle(q, sinav); } catch (e) { hatalar.push(`${kod} #${i}: ${(e as Error).message.slice(0, 260)}`); break; } n++; }
      }
      if (n < 12) hatalar.push(`${kod} (şablon ${i}): yalnız ${n}/150 geçerli`);
    }
    assert.equal(hatalar.length, 0, hatalar.join("\n"));
  });
  it("istenen sayıda, tekrarsız ve tohuma bağlı üretir", () => {
    const a = sablondanUret("LGS.MAT.07.01", "LGS", 4, 30, 5);
    assert.equal(a.length, 30);
    assert.equal(new Set(a.map((x) => x.imza)).size, 30);
    assert.deepEqual(sablondanUret("LGS.MAT.07.01", "LGS", 4, 30, 5), a);
    const b = sablondanUret("LGS.MAT.07.01", "LGS", 4, 30, 5, new Set(a.map((x) => x.imza)));
    assert.ok(b.every((x) => !a.some((y) => y.imza === x.imza)));
    assert.deepEqual(sablondanUret("YOK.1", "LGS", 4, 5, 1), []);
  });
  it("doğru cevap harflere dengeli dağılır", () => {
    const say: Record<string, number> = {};
    let n = 0;
    for (const kod of sablonKodlari().filter((k) => kazanimlar.get(k) === "LGS")) for (const q of sablondanUret(kod, "LGS", 4, 20, 11)) { say[q.dogru] = (say[q.dogru] ?? 0) + 1; n++; }
    for (const v of Object.values(say)) assert.ok(v / n > 0.15 && v / n < 0.38, JSON.stringify(say));
  });
});

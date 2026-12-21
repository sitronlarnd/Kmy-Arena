import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { DEMO_SORULAR } from "../src/demo-sorular";

describe("Demo soru bankası", () => {
  it("şıklar, doğru cevap ve açıklamalar eksiksiz", () => {
    assert.ok(DEMO_SORULAR.length >= 50);
    for (const s of DEMO_SORULAR) {
      const harfler = Object.keys(s.siklar);
      assert.equal(harfler.length, s.sinav === "LGS" ? 4 : 5, s.govde);
      assert.equal(new Set(Object.values(s.siklar)).size, harfler.length, `tekrar eden şık: ${s.govde}`);
      assert.ok(harfler.includes(s.dogru), s.govde);
      assert.equal(Object.keys(s.celdirici).length, harfler.length - 1, s.govde);
      assert.equal(s.ipucu.length, 3, s.govde);
      assert.ok(s.cozum.length >= 1, s.govde);
      assert.equal((s.govde.match(/\$/g) ?? []).length % 2, 0, `kapanmamış LaTeX: ${s.govde}`);
    }
  });
  it("doğru cevap tek harfte yığılmaz", () => {
    const say: Record<string, number> = {};
    for (const s of DEMO_SORULAR) say[s.dogru] = (say[s.dogru] ?? 0) + 1;
    for (const n of Object.values(say)) assert.ok(n < DEMO_SORULAR.length * 0.45, JSON.stringify(say));
  });
  it("kazanım kodları müfredatta var", () => {
    const yol = new URL("../../../supabase/seed/01_mufredat.sql", import.meta.url);
    assert.ok(existsSync(yol));
    const sql = readFileSync(yol, "utf8");
    for (const s of DEMO_SORULAR) assert.ok(sql.includes(`'${s.kod}'`), s.kod);
  });
});

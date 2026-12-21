import assert from "node:assert/strict";
import { test } from "node:test";
import { bilinmeyenDegiskenler, tanitimEpostasi } from "../src/tanitim";

const g = { unvan: "Örnek Yazılım Ltd.", mersis: "0123", adres: "Ankara", telefon: "", yanit_adresi: "a@b.co", imza: "Ekip", site: "https://site.test/" };
test("tanıtım e-postası kişiselleştirilir, kaçışlanır ve çıkış bağlantısı taşır", () => {
  const e = tanitimEpostasi({ konu: "{dershane}\nmerhaba", govde: "Sayın {yetkili},\n\n{demo} & {bilinmeyen}" }, g, { dershane_adi: "<b>Bilgi</b>", kod: "k1" }, "https://api.test/");
  assert.equal(e.konu, "<b>Bilgi</b> merhaba");
  assert.match(e.metin, /^Sayın Yetkili,/);
  assert.match(e.metin, /https:\/\/site\.test\/demo/);
  assert.match(e.metin, /https:\/\/api\.test\/api\/tanitim\/cikis\?k=k1/);
  assert.match(e.metin, /Örnek Yazılım Ltd\. · MERSİS: 0123 · Ankara · a@b\.co/);
  assert.ok(!e.html.includes("<b>Bilgi"));
  assert.match(e.html, /href="https:\/\/site\.test\/demo"/);
  assert.deepEqual(bilinmeyenDegiskenler("{dershane} {ad}"), ["ad"]);
});

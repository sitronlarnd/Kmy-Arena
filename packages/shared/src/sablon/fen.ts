import { l, n, sab, type Rng, type Sablon } from "./cekirdek";

const G = "g = 10 m/s²";

/** Kaldıraç ve makara gibi hesaplı basit makine soruları (LGS + AYT) */
const makine = (r: Rng) => {
  const t = r.tam(0, 2);
  if (t === 0) {
    const a = r.tam(1, 4), k = r.sec([2, 3, 4, 5]), F = r.tam(2, 20) * 5;
    return { g: `Desteğe **${a} m** uzaklıktaki **${F * k} N**'luk yük, desteğin diğer tarafında **${a * k} m** uzaktan uygulanan kuvvetle dengeleniyor. Kaldıracın ağırlığı önemsizse kuvvet kaç N'dur?`, d: F,
      y: [[F * k, "Kuvveti yüke eşit aldın."], [F * k * k, "Kolu uzatınca kuvvet azalır, artmaz."], [F + a, "Moment dengesini kur: kuvvet × kol."], [(F * k) / a, "Yalnızca yük kolunu kullandın."]] as Array<[number, string]>,
      c: ["Kuvvet × kuvvet kolu = yük × yük kolu", `$F\\cdot ${a * k} = ${F * k}\\cdot ${a}$`, `$F = ${F}$ N`], i: ["Denge koşulunu yaz.", "Kuvvet kolu kaç kat uzun?"], sn: 60 };
  }
  if (t === 1) {
    const m = r.sec([2, 4, 6]), F = r.tam(2, 25) * 5, P = F * m;
    return { g: `Yükü **${m} ip** taşıyan sürtünmesiz ve ağırlıksız bir palangayla **${P} N**'luk yük dengeleniyor. Uygulanan kuvvet kaç N'dur?`, d: F,
      y: [[P, "Palanga kuvvetten kazandırır."], [P / 2, "Tek hareketli makara gibi düşündün."], [P * m, "Bölmek yerine çarptın."], [F + m, "İp sayısını ekledin."]] as Array<[number, string]>,
      c: ["Yükü taşıyan ipler ağırlığı eşit paylaşır", `$${P} \\div ${m} = ${F}$ N`], i: ["Yükü kaç ip taşıyor?", "Her ip eşit kuvvet taşır."], sn: 45 };
  }
  const h = r.tam(1, 5), k = r.sec([2, 3, 4, 5]), F = r.tam(3, 20) * 10;
  return { g: `**${F * k} N** ağırlığındaki sandık, uzunluğu **${h * k} m**, yüksekliği **${h} m** olan sürtünmesiz eğik düzlemde sabit hızla çıkarılıyor. Uygulanan kuvvet kaç N'dur?`, d: F,
    y: [[F * k, "Kuvveti ağırlığa eşit aldın."], [F * k * h, "Yapılan işi hesapladın."], [(F * k) / h, "Uzunluk yerine yüksekliğe böldün."], [F * 2, "Oranı kontrol et."]] as Array<[number, string]>,
    c: [`İş aynı: $F\\cdot ${h * k} = ${F * k}\\cdot ${h}$`, `$F = ${F}$ N`], i: ["İşten kazanç yoktur.", "Kuvvet × yol = ağırlık × yükseklik"], sn: 60 };
};

const kepce = (r: Rng) => {
  const m = r.tam(1, 10) * 100, c = r.sec([1, 2, 4]), dT = r.tam(1, 8) * 10, Q = (m * c * dT);
  return { m, c, dT, Q };
};

export const FEN: Sablon[] = [
  sab(["LGS.FEN.05.01", "LGS.FEN.05.02", "AYT.FIZ.01.09"], [2, 7], makine),
  sab("LGS.FEN.02.04", [2, 6], (r) => {
    const [oz, B, b] = r.sec([["bezelyelerde sarı tohum (S), yeşil tohuma (s)", "S", "s"], ["bezelyelerde uzun gövde (U), kısa gövdeye (u)", "U", "u"], ["bezelyelerde düzgün tohum (D), buruşuk tohuma (d)", "D", "d"], ["farelerde siyah kürk (K), beyaz kürke (k)", "K", "k"]] as const);
    const cap = r.sec([[1, 1], [1, 0], [2, 1]] as const), ad = (x: number) => (x === 2 ? B + B : x === 1 ? B + b : b + b), say = [0, 0, 0];
    const gam = (x: number): readonly number[] => (x === 2 ? [1, 1] : x === 1 ? [1, 0] : [0, 0]);
    for (const x of gam(cap[0])) for (const y of gam(cap[1])) say[x + y] = (say[x + y] as number) + 1;
    const hedef = r.sec([["çekinik fenotipli", say[0] as number], ["heterozigot", say[1] as number], ["homozigot baskın", say[2] as number]] as const), Y = hedef[1] * 25;
    return { g: `${oz[0]?.toUpperCase()}${oz.slice(1)} baskındır. **${ad(cap[0])} × ${ad(cap[1])}** çaprazlamasından oluşacak bir yavrunun **${hedef[0]}** olma olasılığı kaçtır?`, d: `%${Y}`,
      y: [0, 25, 50, 75, 100].filter((x) => x !== Y).sort((p, q) => Math.abs(p - Y) - Math.abs(q - Y)).map((x) => [`%${x}`, "Punnett karesini çizip dört kutuyu yeniden say."]),
      c: [`Olası yavrular: ${say[2]} ${B + B}, ${say[1]} ${B + b}, ${say[0]} ${b + b} (4 kutuda)`, `${hedef[0]}: 4 kutuda ${hedef[1]} → %${Y}`], i: ["Her ebeveynin iki gametini yaz.", "2×2 Punnett karesi çiz.", "İstenen kutuları say."], sn: 60 };
  }),
  sab(["LGS.FEN.02.01", "LGS.FEN.02.02", "AYT.BIO.03.01"], [2, 7], (r) => {
    const N = r.tam(8, 40) * 100, A = r.tam(2, N / 200 - 1) * 50, T = A, GC = N / 2 - A;
    if (GC <= 0 || GC === A) return null;
    return { g: `Toplam **${N}** nükleotitten oluşan bir DNA molekülünde **${A}** adenin nükleotit bulunuyor. Bu DNA'da kaç **guanin** nükleotit vardır?`, d: GC,
      y: [[A, "Guanin adenine değil, sitozine eşittir."], [N - A, "Yalnızca adenini çıkardın."], [N - 2 * A, "Guanin ile sitozinin toplamını buldun."], [N / 2, "Bir zincirdeki nükleotit sayısını yazdın."]],
      c: [`$A = T = ${T}$ → $A + T = ${2 * A}$`, `$G + C = ${N} - ${2 * A} = ${N - 2 * A}$`, `$G = C = ${GC}$`], i: ["Adenin timinle, guanin sitozinle eşleşir.", "A + G, toplamın yarısıdır."], sn: 60 };
  }),
  sab(["LGS.FEN.03.01", "TYT.FIZ.06.01"], [2, 6], (r) => {
    const S = r.sec([2, 4, 5, 10, 20]), P = r.tam(2, 30) * 10, F = P * S;
    return { g: `Ağırlığı **${F} N** olan bir küpün yere temas eden yüzey alanı **${S} m²**'dir. Yere uyguladığı **basınç** kaç Pa'dır?`, d: P, y: [[F * S, "Bölmek yerine çarptın."], [F, "Ağırlığı yazdın."], [F + S, "Değerleri topladın."], [P * 2, "Yüzeyi yarıya böldün."]],
      c: ["Basınç = kuvvet / yüzey alanı", `$${F} \\div ${S} = ${P}$ Pa`], i: ["Basınç birim yüzeye düşen kuvvettir.", "$P = F / S$"], sn: 40 };
  }),
  sab(["LGS.FEN.03.02", "TYT.FIZ.06.01"], [3, 7], (r) => {
    const d = r.sec([1000, 800, 1200]), h = r.tam(1, 9), P = d * 10 * h, ad = d === 1000 ? "su" : d === 800 ? "alkol" : "tuzlu su";
    return { g: `İçinde **${ad}** (d = ${d} kg/m³) bulunan bir havuzda, yüzeyden **${h} m** derinlikteki **sıvı basıncı** kaç Pa'dır? (${G})`, d: P, y: [[d * h, "Yer çekimi ivmesiyle çarpmadın."], [d * 10, "Derinliği hesaba katmadın."], [P * 10, "Fazladan 10 ile çarptın."], [P / 2, "Fazladan 2'ye böldün."]],
      c: ["$P = h\\cdot d\\cdot g$", `$${h}\\cdot ${d}\\cdot 10 = ${P}$ Pa`], i: ["Sıvı basıncı derinlik, yoğunluk ve g'ye bağlıdır.", "Birimler zaten uygun, çarp."], sn: 45 };
  }),
  sab("LGS.FEN.04.03", [1, 6], (r) => {
    const a = r.tam(4, 60), b = r.tam(3, 50), k = r.tam(1, Math.min(a, b) - 1), x = a + b - k;
    if (a === b) return null;
    return { g: `Kapalı bir kapta **${a} g** X ile **${b} g** Y tepkimeye sokuluyor. Tepkime sonunda **${k} g** Y artıyor (X tamamen harcanıyor). Oluşan ürünün kütlesi kaç gramdır?`, d: x, y: [[a + b, "Artan maddeyi çıkarmadın."], [b - k, "Yalnızca harcanan Y'yi buldun."], [a, "Yalnızca X'in kütlesini yazdın."], [a + b + k, "Artan maddeyi ekledin."]],
      c: [`Harcanan Y: $${b} - ${k} = ${b - k}$ g`, `Kütle korunur: $${a} + ${b - k} = ${x}$ g`], i: ["Kapalı kapta toplam kütle değişmez.", "Tepkimeye giren kütleyi bul."], sn: 50 };
  }),
  sab(["LGS.FEN.04.05", "TYT.FIZ.04.02"], [3, 7], (r) => {
    const { m, c, dT, Q } = kepce(r), t1 = r.tam(1, 4) * 5, tur = r.s() < 0.5;
    if (tur) return { g: `Kütlesi **${m} g**, öz ısısı **${l(c)} J/g°C** olan bir maddeye **${Q} J** ısı verilince sıcaklığı kaç °C **artar**? (hâl değişmiyor)`, d: dT, y: [[Q / m, c === 1 ? "Birimi kontrol et." : "Öz ısıyı hesaba katmadın."], [Q / (m * c) + t1, "Başlangıç sıcaklığı verilmedi; eklenmez."], [dT * c, "Öz ısıyla çarptın."], [dT / 2, "Fazladan 2'ye böldün."]],
      c: ["$Q = m\\cdot c\\cdot \\Delta t$", `$\\Delta t = ${Q} \\div (${m}\\cdot ${c}) = ${dT}$ °C`], i: ["$Q = mc\\Delta t$ bağıntısını yaz.", "Δt'yi yalnız bırak."], sn: 55 };
    return { g: `Öz ısısı **${l(c)} J/g°C** olan **${m} g** maddenin sıcaklığını **${t1}°C**'den **${t1 + dT}°C**'ye çıkarmak için kaç J ısı gerekir?`, d: Q, y: [[m * c * (t1 + dT), "Sıcaklık farkı yerine son sıcaklığı kullandın."], [m * dT * (c === 1 ? 2 : 1), "Öz ısıyı yanlış kullandın."], [m * c, "Sıcaklık farkını hesaba katmadın."], [Q / 10, "Bir sıfırı eksik yazdın."]],
      c: [`$\\Delta t = ${t1 + dT} - ${t1} = ${dT}$`, `$Q = ${m}\\cdot ${c}\\cdot ${dT} = ${Q}$ J`], i: ["Önce sıcaklık farkını bul.", "$Q = mc\\Delta t$"], sn: 55 };
  }),
  sab("LGS.FEN.06.01", [2, 6], (r) => {
    const u = r.tam(2, 9) * 10000, k = r.tam(1, 3), ad = ["birincil tüketiciye", "ikincil tüketiciye", "üçüncül tüketiciye"][k - 1] as string;
    return { g: `Bir besin zincirinde üreticilerdeki enerji **${u} kJ**'dür. Her basamakta enerjinin **%10**'u aktarıldığına göre **${ad}** kaç kJ enerji ulaşır?`, d: u / 10 ** k, y: [[u / 10 ** (k - 1), "Bir basamak eksik hesapladın."], [u / 10 ** (k + 1), "Bir basamak fazla hesapladın."], [(u * (100 - 10 * k)) / 100, "%10'u çıkardın; yalnızca %10'u aktarılır."], [(u * k) / 10, "Basamak sayısıyla çarptın."]],
      c: ["Her basamakta enerji 10'a bölünür", `$${u} \\div 10^{${k}} = ${u / 10 ** k}$ kJ`], i: ["Her basamağa enerjinin onda biri geçer.", "Kaç basamak var?"], sn: 45 };
  }),
  sab(["LGS.FEN.07.05", "TYT.FIZ.05.04"], [2, 6], (r) => {
    const P = r.sec([1000, 2000, 500, 1500, 100, 200]), t = r.tam(2, 10), gun = r.sec([1, 5, 10, 20, 30]), E = (P * t * gun) / 1000;
    if (!Number.isInteger(E)) return null;
    return { g: `Gücü **${P} W** olan bir araç günde **${t} saat** çalıştırılıyor. **${gun} günde** kaç **kWh** elektrik enerjisi harcar?`, d: E, y: [[E * 1000, "Watt'ı kilowatt'a çevirmedin."], [(P * t) / 1000, gun === 1 ? "Birimi kontrol et." : "Yalnızca bir günlük tüketimi buldun."], [(P * gun) / 1000, "Günlük çalışma süresini hesaba katmadın."], [E * 10, "Birim çevirirken 100'e böldün."]],
      c: [`$${P}$ W $= ${l(P / 1000)}$ kW`, `$${l(P / 1000)}\\cdot ${t}\\cdot ${gun} = ${E}$ kWh`], i: ["Önce gücü kW'a çevir.", "Enerji = güç × zaman"], sn: 50, t: "yeni_nesil" };
  }),
  // ── TYT fizik ──
  sab("TYT.FIZ.01.02", [2, 6], (r) => {
    const V = r.tam(2, 25) * 4, d = r.sec([0.5, 0.8, 2, 2.5, 3, 8]), m = V * d;
    if (!Number.isInteger(m)) return null;
    return { g: `Kütlesi **${m} g**, hacmi **${V} cm³** olan bir cismin **özkütlesi** kaç g/cm³'tür?`, d, y: [[n(V / m) === n(d) ? d * 2 : Math.round((V / m) * 100) / 100, "Hacmi kütleye böldün."], [d * 2, "Hacmi yarıya böldün."], [d / 2, "Hacmi iki kat aldın."], [d + 1, "Bölmeyi kontrol et."], [d * 10, "Virgülü kaydırdın."], [d * 4, "Bölmeyi kontrol et."]],
      c: ["Özkütle = kütle / hacim", `$${m} \\div ${V} = ${l(d)}$ g/cm³`], i: ["$d = m / V$", "Birim g/cm³: gramı cm³'e böl."], sn: 35 };
  }),
  sab("TYT.FIZ.02.01", [2, 6], (r) => {
    const [p, q, h] = r.sec([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]] as const), k = r.sec([1, 10, 100]), t = r.sec(["kuzeye", "güneye"]);
    const yol = r.s() < 0.4;
    return { g: `Bir yürüyüşçü önce **${p * k} m** doğuya, sonra **${q * k} m** ${t} yürüyor. Yürüyüşçünün **${yol ? "aldığı yol" : "yer değiştirmesinin büyüklüğü"}** kaç metredir?`, d: (yol ? p + q : h) * k, y: [[(yol ? h : p + q) * k, yol ? "Yer değiştirmeyi buldun." : "Aldığı yolu buldun; yer değiştirme en kısa uzaklıktır."], [(q - p) * k, "Uzunlukları çıkardın."], [q * k, "Yalnızca ikinci kısmı aldın."], [p * k, "Yalnızca ilk kısmı aldın."]],
      c: yol ? [`$${p * k} + ${q * k} = ${(p + q) * k}$ m`] : ["Yollar birbirine dik → Pisagor", `$\\sqrt{${p * k}^{2} + ${q * k}^{2}} = ${h * k}$ m`], i: ["Yol, yürünen toplam uzunluktur; yer değiştirme başlangıçtan sona çizilen oktur.", "Şekli çiz."], sn: 45 };
  }),
  sab(["TYT.FIZ.02.02", "AYT.FIZ.01.04"], [2, 8], (r, z) => {
    const v0 = z > 4 ? r.tam(1, 6) * 2 : 0, a = r.tam(1, 5) * 2, t = r.tam(2, 8), x = v0 * t + (a * t * t) / 2, yol = r.s() < 0.6;
    return { g: `${v0 ? `İlk hızı **${v0} m/s** olan` : "Durgun hâlden harekete geçen"} bir araç **${a} m/s²** sabit ivmeyle hızlanıyor. **${t} s** sonunda ${yol ? "aldığı **yol** kaç metredir" : "**hızı** kaç m/s olur"}?`, d: yol ? x : v0 + a * t, y: [[yol ? v0 + a * t : x, yol ? "Hızı hesapladın." : "Yolu hesapladın."], [yol ? v0 * t + a * t * t : a * t, yol ? "$\\frac{1}{2}$ çarpanını unuttun." : "İlk hızı eklemedin."], [yol ? (a * t * t) / 2 : v0 + a, yol ? "İlk hızı eklemedin." : "Süreyle çarpmadın."], [yol ? (v0 + a) * t : v0 * t + a, "Bağıntıyı kontrol et."], [yol ? x + a : v0 + a * t + 2, "İşlemi kontrol et."]],
      c: yol ? ["$x = v_0t + \\dfrac{1}{2}at^{2}$", `$${v0}\\cdot ${t} + \\dfrac{1}{2}\\cdot ${a}\\cdot ${t * t} = ${x}$ m`] : ["$v = v_0 + at$", `$${v0} + ${a}\\cdot ${t} = ${v0 + a * t}$ m/s`], i: ["Sabit ivmeli hareket bağıntılarını yaz.", yol ? "$t^{2}$ ve $\\frac{1}{2}$'yi unutma." : "Her saniye hız a kadar artar."], sn: 60 };
  }),
  sab(["TYT.FIZ.02.03", "AYT.FIZ.01.03", "TYT.FIZ.02.04"], [2, 8], (r) => {
    const m = r.tam(2, 10), a = r.tam(1, 6), k = r.sec([0, 0.1, 0.2, 0.3, 0.4, 0.5]), fs = k * m * 10, F = m * a + fs;
    return { g: k ? `Kütlesi **${m} kg** olan cisim, sürtünme katsayısı **${n(k)}** olan yatay düzlemde **${n(F)} N**'luk yatay kuvvetle çekiliyor. Cismin **ivmesi** kaç m/s²'dir? (${G})` : `Sürtünmesiz yatay düzlemdeki **${m} kg**'lık cisme **${F} N**'luk yatay net kuvvet uygulanıyor. **İvmesi** kaç m/s²'dir?`, d: a,
      y: [[Math.round(F / m), k ? "Sürtünme kuvvetini çıkarmadın." : "Bölmeyi kontrol et."], [Math.round((F + fs) / m), "Sürtünmeyi çıkarmak yerine ekledin."], [F * m, "Bölmek yerine çarptın."], [a + 1, "Bölmeyi kontrol et."], [a + 2, "Bölmeyi kontrol et."]],
      c: k ? [`Sürtünme: $${l(k)}\\cdot ${m}\\cdot 10 = ${l(fs)}$ N`, `Net kuvvet: $${l(F)} - ${l(fs)} = ${m * a}$ N`, `$a = ${m * a} \\div ${m} = ${a}$ m/s²`] : ["$F = ma$", `$a = ${F} \\div ${m} = ${a}$ m/s²`], i: ["Önce net kuvveti bul.", "$F_{net} = ma$"], sn: 65 };
  }),
  sab("TYT.FIZ.03.01", [2, 6], (r) => {
    const F = r.tam(2, 20) * 5, x = r.tam(2, 12), t = r.sec([1, 2, 4, 5, 10]), W = F * x, guc = r.s() < 0.5 && W % t === 0 && t > 1;
    return { g: `Bir cisim **${F} N**'luk yatay kuvvetle kuvvet yönünde **${x} m** çekiliyor${guc ? ` ve bu iş **${t} s** sürüyor` : ""}. ${guc ? "Ortalama **güç** kaç watt'tır" : "Kuvvetin yaptığı **iş** kaç joule'dür"}?`, d: guc ? W / t : W, y: [[guc ? W : F, guc ? "Yapılan işi buldun; süreye böl." : "Kuvveti yazdın."], [guc ? W * t : F + x, guc ? "Süreye bölmek yerine çarptın." : "Çarpmak yerine topladın."], [W / 2, "Fazladan 2'ye böldün."], [W * 2, "Fazladan 2 ile çarptın."]],
      c: [`$W = F\\cdot x = ${F}\\cdot ${x} = ${W}$ J`, ...(guc ? [`$P = ${W} \\div ${t} = ${W / t}$ W`] : [])], i: ["İş = kuvvet × yol", guc ? "Güç = iş / zaman" : "Kuvvet ile yol aynı yönde."], sn: 45 };
  }),
  sab(["TYT.FIZ.03.02", "AYT.FIZ.01.06"], [3, 8], (r) => {
    const v = r.tam(1, 6) * 10, h = (v * v) / 20, tur = r.s() < 0.5;
    return tur ? { g: `Bir cisim **${h} m** yükseklikten serbest bırakılıyor. Hava direnci önemsizse yere çarpma **hızı** kaç m/s olur? (${G})`, d: v, y: [[v * v, "Karekök almadın."], [2 * v, "Yalnızca 2 ile çarptın."], [h, "Yüksekliği yazdın."], [v / 2, "Bağıntıdaki 2'yi unuttun."]], c: ["$mgh = \\dfrac{1}{2}mv^{2}$", `$v = \\sqrt{2\\cdot 10\\cdot ${h}} = ${v}$ m/s`], i: ["Potansiyel enerji kinetik enerjiye dönüşür.", "Kütle sadeleşir."], sn: 55 }
      : { g: `Yerden **${v} m/s** hızla düşey yukarı atılan cisim en fazla kaç metre yükselir? (hava direnci yok, ${G})`, d: h, y: [[h * 2, "$\\frac{1}{2}$ çarpanını unuttun."], [v, "Hızı yazdın."], [v / 10, "Çıkış süresini buldun."], [h / 2, "Fazladan 2'ye böldün."]], c: ["$\\dfrac{1}{2}mv^{2} = mgh$", `$h = ${v * v} \\div 20 = ${h}$ m`], i: ["Tepe noktasında kinetik enerji sıfırdır.", "$h = v^{2} / 2g$"], sn: 55 };
  }),
  sab("TYT.FIZ.03.03", [2, 6], (r) => {
    const al = r.tam(2, 20) * 100, v = r.sec([20, 25, 40, 50, 60, 75, 80]), y = (al * v) / 100;
    return { g: `Bir motor **${al} J** enerji alıp **${y} J** yararlı iş yapıyor. Motorun **verimi** yüzde kaçtır?`, d: v, y: [[100 - v, "Kayıp oranını buldun."], [y / 100, "Alınan enerjiye oranlamadın."], [v + 10, "Bölmeyi kontrol et."], [v / 2, "Fazladan 2'ye böldün."]], c: ["Verim = yararlı iş / alınan enerji × 100", `$\\dfrac{${y}}{${al}}\\cdot 100 = ${v}$`], i: ["Alınan enerjinin ne kadarı işe dönüştü?", "Oranı 100 ile çarp."], sn: 40 };
  }),
  sab(["TYT.FIZ.05.02", "TYT.FIZ.05.03"], [2, 7], (r) => {
    const t = r.sec([[2, 2, 1], [3, 6, 2], [6, 12, 4], [4, 12, 3], [10, 15, 6], [6, 6, 3], [4, 4, 2], [12, 12, 6], [5, 20, 4], [20, 30, 12]] as const), [a, b, p] = t, seri = r.s() < 0.5, R = seri ? a + b : p, I = r.tam(1, 5), V = R * I, akim = r.s() < 0.6;
    return { g: `**${a} Ω** ve **${b} Ω**'luk iki direnç **${seri ? "seri" : "paralel"}** bağlanıp ${akim ? `**${V} V**'luk üretece bağlanıyor. Üreteçten çekilen **akım** kaç amperdir` : "bir devre kuruluyor. **Eşdeğer direnç** kaç Ω'dur"}?`, d: akim ? I : R,
      y: akim ? [[Math.round(V / (seri ? p : a + b)), seri ? "Paralel gibi hesapladın." : "Seri gibi hesapladın."], [Math.round(V / a), "Yalnızca birinci direnci kullandın."], [V * R, "Bölmek yerine çarptın."], [I + 1, "Ohm yasasını kontrol et."], [I + 2, "Ohm yasasını kontrol et."]] : [[seri ? p : a + b, seri ? "Paralel gibi hesapladın." : "Seri gibi hesapladın."], [a * b, "Dirençleri çarptın."], [(a + b) / 2, "Ortalamasını aldın."], [Math.abs(a - b) || a * 3, "Bağıntıyı kontrol et."]],
      c: [seri ? `Seri: $${a} + ${b} = ${R}$ Ω` : `Paralel: $\\dfrac{${a}\\cdot ${b}}{${a} + ${b}} = ${R}$ Ω`, ...(akim ? [`$I = V / R = ${V} \\div ${R} = ${I}$ A`] : [])], i: [seri ? "Seri bağlamada dirençler toplanır." : "Paralel bağlamada eşdeğer direnç küçülür.", "$V = I\\cdot R$"], sn: 55 };
  }),
  sab(["TYT.FIZ.05.01", "AYT.FIZ.02.01"], [3, 7], (r) => {
    const F = r.tam(1, 9) * 4, [k, q] = r.sec([[2, 1], [1, 2], [2, 2], [3, 1], [1, 3], [4, 2]] as const), Y = (F * k) / (q * q);
    if (!Number.isInteger(Y) || Y === F) return null;
    return { g: `Aralarındaki uzaklık $d$ olan iki yük birbirine **${F} N** kuvvet uyguluyor. Yüklerden biri ${k === 1 ? "aynı kalıp" : `**${k} katına** çıkarılıp`} ${q === 1 ? "uzaklık **değiştirilmezse**" : `uzaklık **${q} katına** çıkarılırsa`} kuvvet kaç N olur?`, d: Y, y: [[F * k * (q === 1 ? 2 : q), "Uzaklık artınca kuvvet azalır."], [(F * k) / q, "Uzaklığın karesini almadın."], [F * k, "Uzaklığı hesaba katmadın."], [F / (q * q), "Yük artışını hesaba katmadın."], [F, "Kuvvet değişir."]],
      c: ["$F = k\\dfrac{q_1q_2}{d^{2}}$", `$${F}\\cdot \\dfrac{${k}}{${q}^{2}} = ${Y}$ N`], i: ["Kuvvet yüklerin çarpımıyla doğru orantılıdır.", "Uzaklığın karesiyle ters orantılıdır."], sn: 50 };
  }),
  sab("TYT.FIZ.06.02", [3, 7], (r) => {
    const V = r.tam(1, 10) * 100, ds = r.sec([1, 0.8, 1.2]), k = r.sec([0.25, 0.5, 0.75]), batan = V * k, dc = ds * k;
    return { g: `Hacmi **${V} cm³** olan bir cisim, özkütlesi **${n(ds)} g/cm³** olan sıvıda hacminin **%${k * 100}** kadarı batarak yüzüyor. Cismin **kütlesi** kaç gramdır?`, d: Math.round(V * dc * 100) / 100, y: [[V * ds, "Cismin tamamı batmış gibi hesapladın."], [batan / ds, "Özkütleye böldün."], [V * (1 - k) * ds, "Batmayan hacmi kullandın."], [V, "Hacmi yazdın."], [V * dc * 2 + 10, "İşlemi kontrol et."]],
      c: ["Yüzen cisimde kaldırma kuvveti = ağırlık", `Batan hacim: $${batan}$ cm³`, `$m = ${batan}\\cdot ${l(ds)} = ${l(V * dc)}$ g`], i: ["Yüzen cismin kütlesi, taşırdığı sıvının kütlesine eşittir.", "Batan hacmi bul."], sn: 60 };
  }),
  sab("TYT.FIZ.07.01", [2, 6], (r) => {
    const f = r.tam(2, 50), L = r.tam(2, 20), v = f * L, t = r.tam(0, 2);
    const S = [{ g: `Frekansı **${f} Hz**, dalga boyu **${L} m** olan dalganın **yayılma hızı** kaç m/s'dir?`, d: v }, { g: `**${v} m/s** hızla yayılan ve frekansı **${f} Hz** olan dalganın **dalga boyu** kaç metredir?`, d: L }, { g: `**${v} m/s** hızla yayılan ve dalga boyu **${L} m** olan dalganın **frekansı** kaç Hz'dir?`, d: f }][t] as { g: string; d: number };
    if (f === L) return null;
    return { ...S, y: [[t === 0 ? f + L : v, t === 0 ? "Çarpmak yerine topladın." : "Hızı yazdın."], [t === 0 ? Math.max(f, L) : v * S.d, "Bağıntıyı yanlış kurdun."], [t === 1 ? f : L, "Verilenlerden birini yazdın."], [S.d * 2, "İşlemi kontrol et."]], c: ["$v = \\lambda\\cdot f$", `$${v} = ${L}\\cdot ${f}$ → sonuç ${S.d}`], i: ["$v = \\lambda f$", "İstenen niceliği yalnız bırak."], sn: 35 };
  }),
  sab("TYT.FIZ.07.04", [4, 8], (r) => {
    const f = r.tam(2, 12) * 5, m = r.sec([[1.5, 3], [2, 2], [3, 1.5], [4, 4 / 3], [5, 1.25]] as const), d0 = f * m[0], di = f * m[1];
    if (!Number.isInteger(d0) || !Number.isInteger(di)) return null;
    return { g: `Odak uzaklığı **${f} cm** olan çukur aynanın önüne **${d0} cm** uzağa bir cisim konuyor. **Görüntü** aynadan kaç cm uzakta oluşur?`, d: di, y: [[d0 - f, "Uzaklıkları çıkardın."], [d0 + f, "Uzaklıkları topladın."], [d0, m[0] === 2 ? "Uzaklığı kontrol et." : "Cisim uzaklığını yazdın."], [f, "Odak uzaklığını yazdın."], [2 * f, "Merkezi yazdın."]],
      c: ["$\\dfrac{1}{f} = \\dfrac{1}{d_c} + \\dfrac{1}{d_g}$", `$\\dfrac{1}{${f}} - \\dfrac{1}{${d0}} = \\dfrac{1}{${di}}$`, `$d_g = ${di}$ cm`], i: ["Ayna bağıntısını yaz.", "Kesirlerde payda eşitle."], sn: 65 };
  }),
  // ── AYT fizik ──
  sab("AYT.FIZ.01.01", [2, 6], (r) => {
    const [p, q, h] = r.sec([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const), k = r.tam(1, 4), t = r.sec(["dik", "aynı yönlü", "zıt yönlü"] as const), D = t === "dik" ? h * k : t === "aynı yönlü" ? (p + q) * k : (q - p) * k;
    return { g: `Büyüklükleri **${p * k} N** ve **${q * k} N** olan iki kuvvet ${t === "dik" ? "birbirine **diktir**" : `**${t}dür**`}. **Bileşkenin** büyüklüğü kaç N'dur?`, d: D, y: [[(p + q) * k, "Kuvvetleri doğrudan topladın."], [(q - p) * k, "Kuvvetleri doğrudan çıkardın."], [h * k, "Kuvvetler dikmiş gibi hesapladın."], [p * q * k, "Kuvvetleri çarptın."]],
      c: t === "dik" ? [`$\\sqrt{${p * k}^{2} + ${q * k}^{2}} = ${D}$ N`] : t === "aynı yönlü" ? [`Aynı yönde: $${p * k} + ${q * k} = ${D}$ N`] : [`Zıt yönde: $${q * k} - ${p * k} = ${D}$ N`], i: ["Kuvvetlerin yönlerini çiz.", "Dikse Pisagor, aynı doğrultudaysa topla/çıkar."], sn: 40 };
  }),
  sab("AYT.FIZ.01.05", [4, 8], (r) => {
    const t = r.tam(1, 5), h = 5 * t * t, v = r.tam(2, 12) * 5;
    return { g: `**${h} m** yükseklikten **${v} m/s** hızla **yatay** atılan bir cisim, atıldığı noktanın düşeyinden kaç metre uzağa düşer? (${G})`, d: v * t, y: [[h, "Yüksekliği yazdın."], [v, "Süreyle çarpmadın."], [v * t * 2, "Uçuş süresini iki kat aldın."], [v * 10, "Yatay harekette ivme yoktur."]],
      c: [`$${h} = \\dfrac{1}{2}\\cdot 10\\cdot t^{2}$ → $t = ${t}$ s`, `$x = ${v}\\cdot ${t} = ${v * t}$ m`], i: ["Süreyi düşey hareketten bul.", "Yatay hız sabittir."], sn: 65 };
  }),
  sab("AYT.FIZ.01.07", [3, 8], (r) => {
    const m1 = r.tam(1, 6), m2 = r.tam(1, 6), v1 = r.tam(2, 15), P = m1 * v1, V = P / (m1 + m2);
    if (!Number.isInteger(V)) return null;
    return { g: `Sürtünmesiz yatay düzlemde **${v1} m/s** hızla giden **${m1} kg**'lık cisim, durmakta olan **${m2} kg**'lık cisme çarpıp **yapışıyor**. Ortak hız kaç m/s olur?`, d: V, y: [[v1, "Hızın değişmediğini düşündün."], [v1 / 2, "Kütleler eşitmiş gibi hesapladın."], [P, "Momentumu yazdın."], [Math.round(P / m2), "Toplam kütle yerine ikinci kütleye böldün."], [V + 1, "Bölmeyi kontrol et."]],
      c: ["Momentum korunur", `$${m1}\\cdot ${v1} = (${m1} + ${m2})v$`, `$v = ${V}$ m/s`], i: ["Çarpışma öncesi toplam momentumu bul.", "Yapıştıkları için kütleler toplanır."], sn: 55 };
  }),
  sab("AYT.FIZ.01.08", [3, 7], (r) => {
    const F = r.tam(2, 12) * 5, d = r.tam(2, 8), a = r.sec([90, 30] as const), T = F * d * (a === 30 ? 0.5 : 1);
    return { g: `Bir çubuğun ucuna, dönme noktasından **${d} m** uzağa, çubukla **${a}°** açı yapan **${F} N**'luk kuvvet uygulanıyor. **Tork** kaç N·m'dir?${a === 30 ? " ($\\sin 30° = 0{,}5$)" : ""}`, d: T, y: [[a === 30 ? F * d : (F * d) / 2, a === 30 ? "Dik bileşeni almadın." : "Kuvvet zaten dik."], [F + d, "Çarpmak yerine topladın."], [F, "Uzaklığı hesaba katmadın."], [T * 2, "İşlemi kontrol et."], [T + F, "İşlemi kontrol et."]],
      c: ["$\\tau = F\\cdot d\\cdot \\sin\\theta$", `$${F}\\cdot ${d}${a === 30 ? "\\cdot 0{,}5" : ""} = ${l(T)}$ N·m`], i: ["Tork = dik kuvvet × uzaklık", "Kuvvetin çubuğa dik bileşenini al."], sn: 45 };
  }),
  sab(["AYT.FIZ.02.03", "AYT.FIZ.02.02"], [2, 7], (r) => {
    const V = r.tam(2, 20) * 10, d = r.sec([2, 4, 5, 10]), sig = r.s() < 0.5, C = r.tam(2, 9);
    return sig ? { g: `Sığası **${C} µF** olan kondansatör **${V} V**'luk üretece bağlanıyor. Kondansatörün **yükü** kaç µC olur?`, d: C * V, y: [[V / C, "Çarpmak yerine böldün."], [C + V, "Değerleri topladın."], [(C * V) / 2, "$\\frac{1}{2}$ çarpanı enerjide kullanılır."], [C * V * 2, "İşlemi kontrol et."]], c: ["$q = C\\cdot V$", `$${C}\\cdot ${V} = ${C * V}$ µC`], i: ["Sığa, birim gerilim başına yüktür.", "$q = CV$"], sn: 35 }
      : { g: `Aralarında **${d} cm** bulunan paralel levhalara **${V} V** gerilim uygulanıyor. Levhalar arasındaki **elektrik alan** kaç V/m'dir?`, d: (V / d) * 100, y: [[V / d, "Santimetreyi metreye çevirmedin."], [V * d, "Bölmek yerine çarptın."], [(V / d) * 10, "Birim çevirmede 10 kullandın."], [V, "Gerilimi yazdın."]], c: [`$d = ${d}$ cm $= ${l(d / 100)}$ m`, `$E = V / d = ${(V / d) * 100}$ V/m`], i: ["$E = V / d$", "Uzaklığı metreye çevir."], sn: 45 };
  }),
  sab("AYT.FIZ.02.05", [2, 6], (r) => {
    const k = r.sec([2, 4, 5, 10, 20]), Ns = r.tam(1, 10) * 20, Vs = r.tam(1, 12) * 2, yuk = r.s() < 0.5;
    const [N1, N2, V1, V2] = yuk ? [Ns, Ns * k, Vs, Vs * k] : [Ns * k, Ns, Vs * k, Vs];
    return { g: `Primer sarım sayısı **${N1}**, sekonder sarım sayısı **${N2}** olan ideal transformatörün girişine **${V1} V** uygulanıyor. **Çıkış gerilimi** kaç V'tur?`, d: V2, y: [[yuk ? V1 / k : V1 * k, "Oranı ters kurdun."], [V1, "Gerilimin değişmediğini düşündün."], [V2 + k, "Oranı kontrol et."], [V1 + k, "Çarpmak yerine topladın."]],
      c: ["$\\dfrac{V_p}{V_s} = \\dfrac{N_p}{N_s}$", `$V_s = ${V1}\\cdot \\dfrac{${N2}}{${N1}} = ${V2}$ V`], i: ["Gerilim sarım sayısıyla doğru orantılıdır.", yuk ? "Sekonder daha çok: gerilim yükselir." : "Sekonder daha az: gerilim düşer."], sn: 45 };
  }),
  sab("AYT.FIZ.03.01", [3, 7], (r) => {
    const m = r.tam(1, 6), v = r.tam(2, 10), R = r.sec([1, 2, 4, 5]), F = (m * v * v) / R;
    if (!Number.isInteger(F)) return null;
    return { g: `Kütlesi **${m} kg** olan cisim, yarıçapı **${R} m** olan çemberde **${v} m/s** sabit süratle dolanıyor. **Merkezcil kuvvet** kaç N'dur?`, d: F, y: [[(m * v) / R, "Hızın karesini almadın."], [m * v * v, R === 1 ? "İşlemi kontrol et." : "Yarıçapa bölmedin."], [(v * v) / R, m === 1 ? "İşlemi kontrol et." : "İvmeyi buldun; kütleyle çarp."], [F / 2, "$\\frac{1}{2}$ kinetik enerjide kullanılır."], [F * 2, "İşlemi kontrol et."]],
      c: ["$F = \\dfrac{mv^{2}}{r}$", `$\\dfrac{${m}\\cdot ${v * v}}{${R}} = ${F}$ N`], i: ["Merkezcil ivme $v^{2}/r$", "Kütleyle çarp."], sn: 45 };
  }),
  sab("AYT.FIZ.03.03", [4, 8], (r) => {
    const F = r.tam(1, 9) * 36, k = r.sec([2, 3]);
    return { g: `Dünya yüzeyinde ağırlığı **${F} N** olan bir cismin, Dünya merkezinden **${k} Dünya yarıçapı** uzaklıktaki ağırlığı kaç N olur?`, d: F / (k * k), y: [[F / k, "Uzaklığın karesini almadın."], [F, "Ağırlık uzaklıkla değişir."], [F * k, "Uzaklaşınca kuvvet azalır."], [F / (2 * k * k), "Fazladan 2'ye böldün."]],
      c: ["$F = G\\dfrac{Mm}{r^{2}}$", `$${F} \\div ${k}^{2} = ${F / (k * k)}$ N`], i: ["Kütle çekim kuvveti uzaklığın karesiyle ters orantılıdır.", `${k} kat uzaklık → ${k * k} kat az kuvvet`], sn: 45 };
  }),
  sab("AYT.FIZ.05.02", [2, 7], (r) => {
    const T = r.sec([2, 3, 5, 6, 8, 10, 12]), k = r.tam(2, 5), m = r.tam(1, 10) * 2 ** k;
    return { g: `Yarı ömrü **${T} gün** olan radyoaktif maddeden başlangıçta **${m} g** vardır. **${T * k} gün** sonra kaç gram **bozunmadan kalır**?`, d: m / 2 ** k, y: [[m - m / 2 ** k, "Bozunan miktarı buldun."], [m / k, "Yarı ömür sayısına böldün."], [m / 2 ** (k - 1), "Bir yarılanma eksik hesapladın."], [m / 2, "Yalnızca bir yarılanma hesapladın."]],
      c: [`$${T * k} \\div ${T} = ${k}$ yarı ömür`, `$${m} \\div 2^{${k}} = ${m / 2 ** k}$ g`], i: ["Kaç yarı ömür geçmiş?", "Her yarı ömürde miktar yarıya iner."], sn: 45 };
  }),
];

/** Tepkime katsayıları ve mol kütleleri: [denklem, a adı, a katsayısı, b adı, b katsayısı, a mol kütlesi, b mol kütlesi] */
const TEPKIME = [
  ["$N_2 + 3H_2 \\rightarrow 2NH_3$", "$N_2$", 1, "$NH_3$", 2, 28, 17],
  ["$2H_2 + O_2 \\rightarrow 2H_2O$", "$H_2$", 2, "$H_2O$", 2, 2, 18],
  ["$CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$", "$CH_4$", 1, "$H_2O$", 2, 16, 18],
  ["$CaCO_3 \\rightarrow CaO + CO_2$", "$CaCO_3$", 1, "$CO_2$", 1, 100, 44],
  ["$2Mg + O_2 \\rightarrow 2MgO$", "$Mg$", 2, "$MgO$", 2, 24, 40],
  ["$C_3H_8 + 5O_2 \\rightarrow 3CO_2 + 4H_2O$", "$C_3H_8$", 1, "$CO_2$", 3, 44, 44],
] as const;
const MADDE = [["su ($H_2O$)", 18], ["karbondioksit ($CO_2$)", 44], ["metan ($CH_4$)", 16], ["amonyak ($NH_3$)", 17], ["sodyum hidroksit ($NaOH$)", 40], ["kalsiyum karbonat ($CaCO_3$)", 100], ["glikoz ($C_6H_{12}O_6$)", 180]] as const;

export const KIMYA: Sablon[] = [
  sab("TYT.KIM.02.02", [1, 5], (r) => {
    const Z = r.tam(6, 35), no = Z + r.tam(0, 8), q = r.sec([-2, -1, 1, 2, 3]), tur = r.s() < 0.5, y = q > 0 ? `${q === 1 ? "" : q}+` : `${q === -1 ? "" : -q}-`;
    return { g: `$^{${Z + no}}_{${Z}}X^{${y}}$ iyonunun **${tur ? "elektron" : "nötron"}** sayısı kaçtır?`, d: tur ? Z - q : no, y: tur ? [[Z, "Yükü hesaba katmadın."], [Z + q, "Artı yük elektron kaybı demektir; ters yaptın."], [no, "Nötron sayısını buldun."], [Z + no, "Kütle numarasını yazdın."]] : [[Z, "Proton sayısını yazdın."], [Z + no, "Kütle numarasını yazdın."], [no - q, "İyon yükü nötronu etkilemez."], [Z - q, "Elektron sayısını buldun."]],
      c: tur ? [`Proton sayısı ${Z}`, `Yük ${y}: ${q > 0 ? `${q} elektron vermiş` : `${-q} elektron almış`}`, `Elektron: ${Z - q}`] : [`Nötron = kütle numarası − proton`, `$${Z + no} - ${Z} = ${no}$`], i: ["Altta proton, üstte kütle numarası yazar.", tur ? "Artı yüklü iyon elektron vermiştir." : "Yük, nötron sayısını değiştirmez."], sn: 40 };
  }),
  sab(["TYT.KIM.05.02"], [2, 6], (r) => {
    const [ad, M] = r.sec(MADDE), k = r.sec([0.5, 1.5, 2, 0.25, 3, 0.1, 0.2, 2.5]), m = M * k, tur = r.s() < 0.5;
    if (!Number.isInteger(m * 10)) return null;
    return tur ? { g: `**${n(m)} g** ${ad} kaç **mol**dür? (mol kütlesi ${M} g/mol)`, d: k, y: [[k * 2, "Bölmeyi kontrol et."], [k / 2, "Fazladan 2'ye böldün."], [k + 1, "Bölmeyi kontrol et."], [k * 10, "Virgülü kaydırdın."], [k * 4, "Bölmeyi kontrol et."]], c: ["$n = m / M_A$", `$${l(m)} \\div ${M} = ${l(k)}$ mol`], i: ["Mol = kütle / mol kütlesi"], sn: 40 }
      : { g: `**${n(k)} mol** ${ad} kaç **gram**dır? (mol kütlesi ${M} g/mol)`, d: m, y: [[M, "Bir molün kütlesini yazdın."], [m * 2, "Çarpmayı kontrol et."], [m / 2, "Fazladan 2'ye böldün."], [M + k, "Çarpmak yerine topladın."], [m * 10, "Virgülü kaydırdın."]], c: ["$m = n\\cdot M_A$", `$${l(k)}\\cdot ${M} = ${l(m)}$ g`], i: ["Bir mol kaç gram?", "Mol sayısıyla çarp."], sn: 40 };
  }),
  sab(["TYT.KIM.05.02", "TYT.KIM.05.04"], [3, 8], (r) => {
    const [d, a, ka, b, kb, MA, MB] = r.sec(TEPKIME), t = r.tam(1, 5), mA = t * ka * MA, mB = t * kb * MB;
    return { g: `${d} tepkimesine göre **${mA} g** ${a} tamamen harcandığında kaç gram ${b} oluşur? (mol kütleleri: ${a} = ${MA}, ${b} = ${MB} g/mol)`, d: mB, y: [[t * MB * ka === mB ? mB * 2 : t * ka * MB, "Katsayıları dikkate almadın."], [mA, "Kütlenin aynı kaldığını düşündün; diğer maddeler de var."], [MB, "Yalnızca bir molün kütlesini yazdın."], [mB / 2, "Katsayıyı yanlış kullandın."], [mB + MB, "Mol sayısını bir fazla aldın."]],
      c: [`${a}: $${mA} \\div ${MA} = ${t * ka}$ mol`, `Katsayı oranı → ${b}: ${t * kb} mol`, `$${t * kb}\\cdot ${MB} = ${mB}$ g`], i: ["Önce mole çevir.", "Mol oranı katsayı oranıdır."], sn: 75 };
  }),
  sab("TYT.KIM.05.01", [2, 6], (r) => {
    const [ad, x, y, p, q] = r.sec([["demir sülfür", "demir", "kükürt", 7, 4], ["magnezyum oksit", "magnezyum", "oksijen", 3, 2], ["su", "oksijen", "hidrojen", 8, 1], ["karbondioksit", "oksijen", "karbon", 8, 3]] as const), k = r.tam(2, 9);
    return { g: `${ad[0]?.toLocaleUpperCase("tr")}${ad.slice(1)} bileşiğinde kütlece ${x}/${y} oranı **${p}/${q}**'${q === 1 ? "dir" : q === 2 ? "dir" : "tür"}. **${(p + q) * k} g** bileşik oluşturmak için kaç gram ${x} gerekir?`, d: p * k, y: [[q * k, `${y[0]?.toLocaleUpperCase("tr")}${y.slice(1)} kütlesini buldun.`], [((p + q) * k) / 2, "Elementleri eşit kütlede aldın."], [p * k + q, "Oranı kontrol et."], [(p + q) * k, "Bileşiğin kütlesini yazdın."]],
      c: [`${p} + ${q} = ${p + q} birim → ${(p + q) * k} g`, `1 birim = ${k} g`, `${x}: $${p}\\cdot ${k} = ${p * k}$ g`], i: ["Oranı birim olarak düşün.", "Toplam birimi bul."], sn: 55 };
  }),
  sab("TYT.KIM.06.02", [2, 7], (r) => {
    if (r.s() < 0.5) { const n_ = r.sec([0.2, 0.4, 0.5, 1, 1.5, 2, 3]), V = r.sec([0.5, 1, 2, 4, 0.25]), M = n_ / V; if (!Number.isInteger(M * 100)) return null;
      return { g: `**${n(n_)} mol** tuzun suda çözünmesiyle **${n(V * 1000)} mL** çözelti hazırlanıyor. Çözeltinin **molaritesi** kaç M'dir?`, d: M, y: [[n_ * V, "Bölmek yerine çarptın."], [M * 2, "Hacmi yanlış çevirdin."], [M / 2, "Hacmi iki kat aldın."], [M * 10, "Birim çevirmeyi kontrol et."], [M + 1, "Bölmeyi kontrol et."]], c: [`$${n(V * 1000)}$ mL $= ${l(V)}$ L`, `$M = ${l(n_)} \\div ${l(V)} = ${l(M)}$ M`], i: ["Hacmi litreye çevir.", "Molarite = mol / litre"], sn: 45 }; }
    const y = r.sec([5, 10, 15, 20, 25, 30, 40]), T = r.tam(1, 10) * 100, s = (T * y) / 100;
    return { g: `**${s} g** şekerin **${T - s} g** suda çözünmesiyle hazırlanan çözeltinin **kütlece yüzde** derişimi kaçtır?`, d: y, y: [[Math.round((s / (T - s)) * 100), "Şekeri çözeltiye değil, suya oranladın."], [100 - y, "Suyun yüzdesini buldun."], [y + 10, "Bölmeyi kontrol et."], [y / 2, "Fazladan 2'ye böldün."]], c: [`Çözelti: $${s} + ${T - s} = ${T}$ g`, `$\\dfrac{${s}}{${T}}\\cdot 100 = ${y}$`], i: ["Çözelti kütlesi = çözünen + çözücü", "Çözüneni toplam kütleye böl."], sn: 50 };
  }),
  sab("AYT.KIM.01.01", [3, 8], (r) => {
    const E = [["$1s^2\\,2s^2\\,2p^3$", 7, 2, "15 (5A)"], ["$1s^2\\,2s^2\\,2p^5$", 9, 2, "17 (7A)"], ["$1s^2\\,2s^2\\,2p^6\\,3s^1$", 11, 3, "1 (1A)"], ["$1s^2\\,2s^2\\,2p^6\\,3s^2$", 12, 3, "2 (2A)"], ["$1s^2\\,2s^2\\,2p^6\\,3s^2\\,3p^1$", 13, 3, "13 (3A)"], ["$1s^2\\,2s^2\\,2p^6\\,3s^2\\,3p^4$", 16, 3, "16 (6A)"], ["$1s^2\\,2s^2\\,2p^6\\,3s^2\\,3p^6\\,4s^2$", 20, 4, "2 (2A)"], ["$1s^2\\,2s^2\\,2p^6\\,3s^2\\,3p^6$", 18, 3, "18 (8A)"]] as const;
    const e = r.sec(E);
    if (r.s() < 0.4) return { g: `Temel hâl elektron dizilimi ${e[0]} olan elementin **atom numarası** kaçtır?`, d: e[1], y: [[e[1] + 1, "Elektronları yeniden say."], [e[1] - 1, "Elektronları yeniden say."], [e[1] + 2, "Bir orbitali fazla saydın."], [e[1] - 2, "Bir orbitali atladın."]], c: ["Nötr atomda üslerin toplamı elektron sayısıdır", `Atom numarası ${e[1]}`], i: ["Üsleri topla."], sn: 30 };
    const f = (p: number, g: string) => `${p}. periyot, ${g} grubu`;
    const diger = r.karistir(E.map((x) => f(x[2], x[3])).filter((x) => x !== f(e[2], e[3])));
    return { g: `Temel hâl elektron dizilimi ${e[0]} olan element periyodik sistemde nerededir?`, d: f(e[2], e[3]), y: [...new Set(diger)].map((x): [string, string] => [x, "Periyot en büyük baş kuantum sayısıdır; grup değerlik elektronlarından bulunur."]), c: [`En büyük baş kuantum sayısı ${e[2]} → ${e[2]}. periyot`, `Değerlik elektronları → ${e[3]} grubu`], i: ["En büyük katman numarası periyodu verir.", "Son katmandaki elektronları say."], sn: 50 };
  }),
  sab(["AYT.KIM.02.01"], [3, 8], (r) => {
    const P = r.tam(1, 6), V = r.tam(2, 12), k = r.sec([2, 3, 4]);
    if (r.s() < 0.5) { const T = r.tam(2, 4) * 100, K = r.sec([1.5, 2, 3]), V1 = r.tam(1, 10) * 2; return { g: `Sabit basınçta **${T} K** sıcaklıkta **${V1} L** hacim kaplayan ideal gazın sıcaklığı **${T * K} K** yapılırsa hacmi kaç L olur?`, d: V1 * K, y: [[V1, "Sıcaklık artınca hacim de artar."], [Math.round(V1 / K), "Sıcaklık artınca hacim artar; ters kurdun."], [V1 + K, "Oranı fark gibi kullandın."], [V1 * K * 2, "Oranı kontrol et."]], c: ["Charles yasası: $\\dfrac{V_1}{T_1} = \\dfrac{V_2}{T_2}$", `$V_2 = ${V1}\\cdot ${l(K)} = ${l(V1 * K)}$ L`], i: ["Basınç sabitse hacim sıcaklıkla (K) doğru orantılıdır."], sn: 45 }; }
    return { g: `Sabit sıcaklıkta **${P * k} atm** basınçta **${V} L** hacim kaplayan ideal gazın basıncı **${P} atm** değerine düşürülürse hacmi kaç L olur?`, d: V * k, y: [[V, "Basınç değişince hacim de değişir."], [Math.round(V / k), "Basınç azalınca hacim artar."], [V + P, "Farkı ekledin; çarpım sabittir."], [V * k * P, "Son basınca bölmedin."]], c: ["Boyle yasası: $P_1V_1 = P_2V_2$", `$${P * k}\\cdot ${V} = ${P}\\cdot V_2$`, `$V_2 = ${V * k}$ L`], i: ["Sıcaklık sabitse P·V sabittir.", "Basınç azalırsa hacim artar."], sn: 45 };
  }),
  sab("AYT.KIM.02.02", [3, 7], (r) => {
    const a = r.tam(1, 5), b = r.tam(1, 5), k = r.tam(1, 4), P = (a + b) * k;
    if (a === b) return null;
    return { g: `Kapalı bir kapta **${a} mol** He ve **${b} mol** Ne gazı vardır. Toplam basınç **${P} atm** olduğuna göre He gazının **kısmi basıncı** kaç atm'dir?`, d: a * k, y: [[b * k, "Ne gazının kısmi basıncını buldun."], [P / 2, "Basıncı eşit paylaştırdın."], [P, "Toplam basıncı yazdın."], [a, "Mol sayısını yazdın."]], c: [`Mol kesri: $\\dfrac{${a}}{${a + b}}$`, `$${P}\\cdot \\dfrac{${a}}{${a + b}} = ${a * k}$ atm`], i: ["Kısmi basınç = mol kesri × toplam basınç"], sn: 45 };
  }),
  sab("AYT.KIM.03.01", [3, 7], (r) => {
    const M = r.sec([1, 2, 3, 4, 6]), V = r.sec([100, 200, 250, 500]), k = r.sec([2, 4, 5]);
    if (!Number.isInteger((M / k) * 100)) return null;
    return { g: `**${M} M**, **${V} mL** çözeltiye hacmi **${V * k} mL** olana kadar saf su ekleniyor. Yeni **molarite** kaç M olur?`, d: M / k, y: [[M * k, "Seyreltmede derişim azalır."], [M, "Hacim artınca derişim değişir."], [M / (k + 1), "Son hacmi yanlış aldın."], [M / (2 * k), "Fazladan 2'ye böldün."], [(M * 2) / k, "Oranı kontrol et."]], c: ["$M_1V_1 = M_2V_2$", `$${M}\\cdot ${V} = M_2\\cdot ${V * k}$`, `$M_2 = ${l(M / k)}$ M`], i: ["Su eklenince çözünen mol sayısı değişmez.", "Hacim kaç katına çıktı?"], sn: 50 };
  }),
  sab("AYT.KIM.04.01", [4, 8], (r) => {
    const a = -r.tam(10, 40) * 10, b = -r.tam(2, 28) * 10, x = a - b;
    if (x === 0) return null;
    return { g: `$X + Y_2 \\rightarrow XY_2 \\quad \\Delta H = ${a}$ kJ\n\n$XY + \\frac{1}{2}Y_2 \\rightarrow XY_2 \\quad \\Delta H = ${b}$ kJ\n\nBuna göre $X + \\frac{1}{2}Y_2 \\rightarrow XY$ tepkimesinin **ΔH** değeri kaç kJ'dir?`, d: x, isaretli: true, y: [[a + b, "İkinci tepkimeyi ters çevirmedin."], [-x, "İşaretleri ters aldın."], [b - a === -x ? a : b - a, "Hangi tepkimenin ters çevrileceğini kontrol et."], [b, "Yalnızca ikinci tepkimeyi kullandın."], [a, "Yalnızca birinci tepkimeyi kullandın."]],
      c: [`2. tepkimeyi ters çevir: $\\Delta H = ${-b}$`, `Topla: $${a} + ${-b} = ${x}$ kJ`], i: ["Hess yasası: tepkimeler toplanınca ΔH'ler de toplanır.", "XY ürün olmalı."], sn: 70 };
  }),
  sab("AYT.KIM.04.03", [4, 8], (r) => {
    const a = r.sec([1, 2]), b = r.sec([0, 1, 2]), k = r.sec([2, 3]), m = r.sec([1, 2]), kat = k ** a * m ** b;
    return { g: `Hız denklemi $v = k[X]${a === 1 ? "" : `^{${a}}`}${b === 0 ? "" : `[Y]${b === 1 ? "" : `^{${b}}`}`}$ olan tepkimede $[X]$ **${k} katına**${m > 1 ? `, $[Y]$ **${m} katına**` : ""} çıkarılırsa hız kaç katına çıkar?`, d: kat, y: [[k * m, "Dereceleri üs olarak kullanmadın."], [k + m, "Çarpmak yerine topladın."], [k ** a, "Y'nin etkisini hesaba katmadın."], [k * a, "Üs almak yerine çarptın."], [kat * 2, "İşlemi kontrol et."]], c: [`X etkisi: $${k}^{${a}} = ${k ** a}$`, ...(m > 1 ? [`Y etkisi: $${m}^{${b}} = ${m ** b}$`] : []), `Toplam: ${kat} kat`], i: ["Her derişimi hız denklemindeki üssüne yükselt."], sn: 50 };
  }),
  sab("AYT.KIM.05.01", [3, 8], (r) => {
    const a = r.tam(1, 4), b = r.tam(1, 4), t = r.sec([1, 2]), c = a * b * r.tam(1, 3), K = c ** t / (a * b);
    if (!Number.isInteger(K)) return null;
    return { g: `$A_{(g)} + B_{(g)} \\rightleftharpoons ${t === 1 ? "" : t}C_{(g)}$ tepkimesi dengede iken $[A] = ${a}$ M, $[B] = ${b}$ M, $[C] = ${c}$ M'dir. **Denge sabiti** $K_c$ kaçtır?`, d: K, y: [[c / (a * b) === K ? c : c / (a * b), "Katsayıyı üs olarak kullanmadın."], [Math.round(c / (a + b)), "Girenleri çarpmak yerine topladın."], [a * b, "Yalnızca girenleri çarptın."], [K + 1, "İşlemi kontrol et."], [K * 2, "İşlemi kontrol et."]], c: [`$K_c = \\dfrac{[C]${t === 1 ? "" : "^{2}"}}{[A][B]}$`, `$\\dfrac{${c ** t}}{${a * b}} = ${K}$`], i: ["Ürünler paya, girenler paydaya.", "Katsayılar üs olur."], sn: 55 };
  }),
  sab("AYT.KIM.05.02", [3, 7], (r) => {
    const k = r.tam(1, 5), asit = r.s() < 0.5, ad = asit ? r.sec(["$HCl$", "$HNO_3$"]) : r.sec(["$NaOH$", "$KOH$"]);
    return { g: `25 °C'de $10^{-${k}}$ M ${ad} çözeltisinin **pH** değeri kaçtır?`, d: asit ? k : 14 - k, y: [[asit ? 14 - k : k, asit ? "pOH değerini buldun." : "pOH değerini buldun; 14'ten çıkar."], [7, "Çözelti nötr değildir."], [asit ? k + 1 : 13 - k, "Üssü yanlış okudun."], [asit ? k + 7 : 14, "İşlemi kontrol et."]], c: asit ? [`$[H^{+}] = 10^{-${k}}$`, `$pH = ${k}$`] : [`$[OH^{-}] = 10^{-${k}}$ → $pOH = ${k}$`, `$pH = 14 - ${k} = ${14 - k}$`], i: [asit ? "Kuvvetli asit tamamen iyonlaşır." : "Kuvvetli bazda önce pOH bulunur.", "pH + pOH = 14"], sn: 40 };
  }),
  sab("AYT.KIM.05.03", [4, 8], (r) => {
    const Ma = r.sec([0.1, 0.2, 0.3, 0.4]), Va = r.tam(1, 6) * 50, Mb = r.sec([0.1, 0.2, 0.4]), Vb = (Ma * Va) / Mb;
    if (!Number.isInteger(Math.round(Vb * 1e6) / 1e6) || Vb === Va) return null;
    return { g: `**${n(Ma)} M**, **${Va} mL** HCl çözeltisini tam nötrleştirmek için **${n(Mb)} M** NaOH çözeltisinden kaç mL gerekir?`, d: Math.round(Vb), y: [[Va, "Derişimler farklı; hacimler eşit olmaz."], [Math.round((Mb * Va) / Ma), "Oranı ters kurdun."], [Math.round(Vb * 2), "Değerliği yanlış aldın."], [Math.round(Vb / 2), "Fazladan 2'ye böldün."]], c: ["$M_aV_a = M_bV_b$ (ikisi de tek değerlikli)", `$${l(Ma)}\\cdot ${Va} = ${l(Mb)}\\cdot V_b$`, `$V_b = ${Math.round(Vb)}$ mL`], i: ["Eşdeğerlik noktasında $n_{H^+} = n_{OH^-}$"], sn: 55 };
  }),
  sab("AYT.KIM.06.02", [4, 8], (r) => {
    const E = [["Zn", -0.76], ["Cu", 0.34], ["Ag", 0.8], ["Fe", -0.44], ["Ni", -0.25], ["Mg", -2.37], ["Pb", -0.13]] as const, [x, y] = r.ornek(E, 2);
    if (!x || !y) return null;
    const [k, a] = x[1] > y[1] ? [x, y] : [y, x], V = Math.round((k[1] - a[1]) * 100) / 100, i = (m: string) => (m === "Ag" ? "Ag^{+}" : `${m}^{2+}`);
    return { g: `Standart indirgenme potansiyelleri: $${i(a[0])}/${a[0]} = ${l(a[1])}$ V, $${i(k[0])}/${k[0]} = ${l(k[1])}$ V. Bu yarı hücrelerle kurulan pilin **standart gerilimi** kaç V'tur?`, d: V, y: [[Math.round(Math.abs(k[1] + a[1]) * 100) / 100, "Potansiyelleri çıkarmak yerine topladın."], [Math.abs(k[1]), "Yalnızca katodu kullandın."], [Math.abs(a[1]), "Yalnızca anodu kullandın."], [Math.round(V * 200) / 100, "Pil gerilimi elektron sayısıyla çarpılmaz."]], c: [`Katot: ${k[0]} (potansiyeli büyük), anot: ${a[0]}`, `$E = ${l(k[1])} - (${l(a[1])}) = ${l(V)}$ V`], i: ["İndirgenme potansiyeli büyük olan katottur.", "$E_{pil} = E_{katot} - E_{anot}$"], sn: 60 };
  }),
  sab("AYT.KIM.07.02", [2, 7], (r) => {
    const ad = ["met", "et", "prop", "büt", "pent", "hekz", "hept", "okt"], k = r.tam(2, 8), t = r.sec(["an", "en", "in"] as const), H = { an: 2 * k + 2, en: 2 * k, in: 2 * k - 2 }, f = (c: number, h: number) => `$C_{${c}}H_{${h}}$`;
    return { g: `**${(ad[k - 1] as string)[0]?.toLocaleUpperCase("tr")}${(ad[k - 1] as string).slice(1)}${t}** bileşiğinin molekül formülü hangisidir?`, d: f(k, H[t]), y: [...(["an", "en", "in"] as const).filter((x) => x !== t).map((x): [string, string] => [f(k, H[x]), `Bu, ${x === "an" ? "alkan" : x === "en" ? "alken" : "alkin"} formülüdür.`]), [f(k + 1, H[t] + 2), "Karbon sayısını bir fazla aldın."], [f(k, k === H[t] ? k + 1 : k), "Hidrojen sayısını genel formülden bul."], [f(k + 2, H[t]), "Karbon sayısını kontrol et."]],
      c: [`“${ad[k - 1]}” ön eki: ${k} karbon`, `“-${t}” eki: ${t === "an" ? "alkan $C_nH_{2n+2}$" : t === "en" ? "alken $C_nH_{2n}$" : "alkin $C_nH_{2n-2}$"}`], i: ["Ön ek karbon sayısını, son ek bağ türünü söyler."], sn: 40 };
  }),
];
/** Sayısal biyoloji ve coğrafya */
export const SAYISAL_DIGER: Sablon[] = [
  sab(["TYT.BIO.04.01", "TYT.BIO.04.02"], [2, 6], (r) => {
    const n2 = r.tam(4, 30) * 2, mit = r.s() < 0.5, k = r.tam(2, 5);
    return mit ? { g: `**2n = ${n2}** kromozomlu bir hücre art arda **${k} mitoz** geçiriyor. Oluşan **hücre sayısı** ve her birinin **kromozom sayısı** hangisidir?`, d: `${2 ** k} hücre, ${n2} kromozom`, y: [[`${2 * k} hücre, ${n2} kromozom`, "Her bölünmede hücre sayısı iki katına çıkar."], [`${2 ** k} hücre, ${n2 / 2} kromozom`, "Mitozda kromozom sayısı değişmez."], [`${2 * k} hücre, ${n2 / 2} kromozom`, "Hem sayı hem kromozom yanlış."], [`${2 ** (k + 1)} hücre, ${n2} kromozom`, "Bir bölünme fazla saydın."], [`${2 ** k} hücre, ${n2 * 2} kromozom`, "Kromozom sayısı iki katına çıkmaz."]], c: [`Hücre sayısı: $2^{${k}} = ${2 ** k}$`, `Mitozda kromozom sayısı korunur: ${n2}`], i: ["Her mitozda bir hücreden iki hücre oluşur."], sn: 45 }
      : { g: `**2n = ${n2}** kromozomlu bir üreme ana hücresi **mayoz** geçiriyor. Oluşan hücrelerin her birinde kaç kromozom bulunur?`, d: n2 / 2, y: [[n2, "Mayozda kromozom sayısı yarıya iner."], [n2 * 2, "Kromozom sayısı artmaz."], [n2 / 4 === Math.round(n2 / 4) ? n2 / 4 : n2 / 2 + 2, "Kromozom sayısı bir kez yarıya iner."], [4, "Oluşan hücre sayısını yazdın."]], c: ["Mayozla $n$ kromozomlu 4 hücre oluşur", `$n = ${n2} \\div 2 = ${n2 / 2}$`], i: ["Mayoz sonucu haploit hücreler oluşur."], sn: 35 };
  }),
  sab("TYT.BIO.05.02", [3, 7], (r) => {
    const k = r.tam(1, 6), b = r.tam(1, 4), sec = ["A", "B", "C", "D", "E", "F", "G", "H", "K", "L"], gen = [...sec.slice(0, k).map((x) => x + x.toLowerCase()), ...sec.slice(k, k + b).map((x, i) => (i % 2 ? x + x : x.toLowerCase() + x.toLowerCase()))];
    return { g: `**${r.karistir(gen).join("")}** genotipli bir birey, genler farklı kromozomlarda ise kaç çeşit **gamet** oluşturabilir?`, d: 2 ** k, y: [[2 * k, "Üs almak yerine 2 ile çarptın."], [2 ** (k + b), "Homozigot genler çeşit oluşturmaz."], [k + b, "Karakter sayısını yazdın."], [k, "Heterozigot karakter sayısını yazdın."], [2 ** (k + 1), "Bir karakteri fazla saydın."]], c: [`Heterozigot karakter sayısı: ${k}`, `Gamet çeşidi: $2^{${k}} = ${2 ** k}$`], i: ["Yalnızca heterozigot genler çeşitlilik oluşturur.", "$2^{n}$"], sn: 45 };
  }),
  sab("TYT.COG.01.04", [2, 6], (r) => {
    const s = r.sec([1, 2, 3, 5, 8, 10, 15, 20]), c = r.tam(2, 15);
    return { g: `**1/${(s * 100000).toLocaleString("tr-TR")}** ölçekli haritada **${c} cm** gösterilen uzaklık gerçekte kaç **km**'dir?`, d: s * c, y: [[s * c * 10, "Kilometreye çevirirken 10 kat hata yaptın."], [c, s === 1 ? "İşlemi kontrol et." : "Ölçekle çarpmadın."], [s + c, "Çarpmak yerine topladın."], [s * c * 100, "Kilometreye çevirirken 100 kat hata yaptın."], [s * (c + 1), "İşlemi kontrol et."]], c: [`1 cm = ${(s * 100000).toLocaleString("tr-TR")} cm = ${s} km`, `$${c}\\cdot ${s} = ${s * c}$ km`], i: ["1 km = 100.000 cm", "Ölçek paydasından 5 sıfır sil."], sn: 40 };
  }),
  sab(["TYT.COG.01.03", "TYT.COG.01.02"], [2, 6], (r) => {
    const a = r.tam(26, 35), b = a + r.tam(2, 10), h = r.tam(8, 17), dk = (b - a) * 4, f = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}.${String(t % 60).padStart(2, "0")}`, T = h * 60;
    return { g: `**${a}° doğu** meridyeninde yerel saat **${f(T)}** iken **${b}° doğu** meridyeninde yerel saat kaçtır?`, d: f(T + dk), y: [[f(T - dk), "Doğuda yerel saat ileridir."], [f(T + (b - a)), "Her meridyen 4 dakikadır."], [f(T), "Yerel saat meridyene göre değişir."], [f(T + dk + 4), "Meridyen farkını bir fazla aldın."], [f(T + dk + 20), "Meridyen farkını kontrol et."]], c: [`Fark: $${b} - ${a} = ${b - a}$ meridyen`, `$${b - a}\\cdot 4 = ${dk}$ dakika`, `Doğuda saat ileri: ${f(T + dk)}`], i: ["İki meridyen arası 4 dakikadır.", "Doğuda Güneş daha erken doğar."], sn: 50 };
  }),
  sab("TYT.TAR.01.01", [1, 6], (r) => {
    const m = r.tam(301, 1999), y = Math.ceil(m / 100), ce = m % 100 === 0 ? 4 : Math.ceil((m % 100) / 25), yari = (m % 100 === 0 ? 100 : m % 100) <= 50 ? "ilk" : "ikinci", f = (a: number, b: string) => `${a}. yüzyılın ${b} yarısı`;
    return r.s() < 0.6 ? { g: `**${m}** yılı hangi yüzyılın hangi yarısındadır?`, d: f(y, yari), y: [[f(y - 1, yari), "Yüzler basamağına 1 eklemelisin."], [f(y, yari === "ilk" ? "ikinci" : "ilk"), "Son iki basamak 50'den büyük mü?"], [f(y - 1, yari === "ilk" ? "ikinci" : "ilk"), "Hem yüzyıl hem yarı yanlış."], [f(y + 1, yari), "Yüzler basamağına 2 ekledin."]], c: [`Yüzyıl: ${Math.floor(m / 100)} + 1 → ${y}. yüzyıl`, `Son iki basamak ${String(m % 100).padStart(2, "0")} → ${yari} yarı`], i: ["Milattan sonra yüzyıl = yüzler basamağındaki sayı + 1."], sn: 35 }
      : { g: `**${m}** yılı, içinde bulunduğu yüzyılın kaçıncı **çeyreğindedir**?`, d: `${ce}. çeyrek`, y: [1, 2, 3, 4].filter((x) => x !== ce).map((x): [string, string] => [`${x}. çeyrek`, "Çeyrekler: 1–25, 26–50, 51–75, 76–100."]).concat([["Çeyrek belirlenemez", "Son iki basamağa bakılarak belirlenir."]]), c: [`Son iki basamak: ${String(m % 100).padStart(2, "0")}`, `${ce}. çeyrek`], i: ["Son iki basamağı 25'erlik dilimlere ayır."], sn: 30 };
  }),
  sab("AYT.FIZ.01.02", [2, 7], (r) => {
    const a = r.tam(5, 30), b = r.tam(5, 30), ayni = r.s() < 0.5;
    if (a === b) return null;
    return { g: `Düz bir yolda K aracı doğuya **${a} m/s**, L aracı **${ayni ? "doğuya" : "batıya"} ${b} m/s** hızla gidiyor. K'deki gözlemciye göre **L'nin hızının büyüklüğü** kaç m/s'dir?`, d: ayni ? Math.abs(a - b) : a + b, y: [[ayni ? a + b : Math.abs(a - b), ayni ? "Aynı yönde hızların farkı alınır." : "Zıt yönde hızlar toplanır."], [b, "Yere göre hızı yazdın."], [a, "Gözlemcinin hızını yazdın."], [Math.abs(2 * b - a) || a + 1, "Bağıntıyı kontrol et."]], c: ["$v_{bağıl} = v_{gözlenen} - v_{gözlemci}$", ayni ? `$|${b} - ${a}| = ${Math.abs(a - b)}$ m/s` : `$|-${b} - ${a}| = ${a + b}$ m/s`], i: ["Gözlenenin hızından gözlemcinin hızını vektörel çıkar."], sn: 45 };
  }),
];

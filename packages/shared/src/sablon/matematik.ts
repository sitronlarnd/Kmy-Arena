import { ebob, ek, ekok, fakt, kare, kesir, komb, l, n, pol, sab, type Rng, type Sablon } from "./cekirdek";

const isaretsiz = (r: Rng, a: number, b: number): number => r.tam(a, b) * r.sec([1, -1]);
const AD = ["Elif", "Kerem", "Defne", "Yusuf", "Zeynep", "Ömer", "Asya", "Emir", "Nehir", "Çınar"] as const;
const UCLU: ReadonlyArray<readonly [number, number, number]> = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

/** LGS ve TYT temel matematik */
export const MATEMATIK: Sablon[] = [
  // ── Çarpanlar, bölünebilme, EBOB-EKOK ──
  sab(["M.8.1.1.1", "TYT.MAT.01.05"], [2, 7], (r, z) => {
    const [p, q] = r.sec([[2, 3], [2, 5], [3, 5], [2, 7]] as const);
    const a = r.tam(1, z > 4 ? 4 : 3), b = r.tam(1, 2), N = p ** a * q ** b;
    if (N > 1500) return null;
    return { g: `$${N}$ sayısının **pozitif tam sayı bölenlerinin** sayısı kaçtır?`, d: (a + 1) * (b + 1),
      y: [[a * b, "Üslere 1 eklemeyi unuttun."], [a + b, "Üsleri çarpmak yerine topladın."], [a + b + 2, "Üslere 1 ekledin ama çarpmak yerine topladın."], [2 * (a + 1) * (b + 1), "Negatif bölenleri de saydın."]],
      c: [`Asal çarpanlara ayır: $${N} = ${p}^{${a}}\\cdot ${q}^{${b}}$`, "Her üsse 1 ekleyip çarp", `$(${a}+1)\\cdot(${b}+1) = ${(a + 1) * (b + 1)}$`],
      i: ["Önce sayıyı asal çarpanlarına ayır.", "Pozitif bölen sayısı: üslere 1 ekle, çarp."], sn: 60 };
  }),
  sab("M.8.1.1.1", [1, 5], (r) => {
    const a = r.tam(1, 4), b = r.tam(1, 3), N = 2 ** a * 3 ** b;
    if (N > 700 || a === b) return null;
    return { g: `$${N} = 2^{a}\\cdot 3^{b}$ olduğuna göre $a + b$ kaçtır?`, d: a + b,
      y: [[a * b, "Üsleri toplamak yerine çarptın."], [a + b + 1, "Bölme adımlarını bir fazla saydın."], [Math.abs(a - b), "Üslerin farkını aldın."], [a + b - 1, "Bölme adımlarını bir eksik saydın."]],
      c: [`$${N}$ sayısını 2'ye ${a} kez, 3'e ${b} kez böleriz`, `$${N} = 2^{${a}}\\cdot 3^{${b}}$`, `$a + b = ${a + b}$`], i: ["Sayıyı 2'ye bölünemeyene kadar 2'ye böl.", "Kaç kez böldüğün üssü verir."], sn: 50 };
  }),
  sab(["M.8.1.1.2", "TYT.MAT.01.06"], [3, 8], (r, z) => {
    const e = r.sec([4, 6, 8, 9, 12, 15]), [x, y] = r.sec([[2, 3], [3, 4], [4, 5], [3, 5], [5, 6], [4, 7], [5, 7], [2, 5]] as const);
    const A = e * x, B = e * y, [u, v] = r.sec([["pirinç", "bulgur"], ["nohut", "mercimek"], ["fındık", "badem"], ["un", "şeker"]] as const);
    if (z < 3) return null;
    return { g: `Bir toptancı **${A} kg** ${u} ile **${B} kg** ${v}, birbirine karıştırmadan ve hiç artmayacak şekilde eşit kütleli paketlere dolduracaktır. **En az** kaç paket gerekir?`, d: x + y,
      y: [[e, "EBOB'u buldun ama paket sayısını hesaplamadın."], [ekok(A, B), "EKOK aldın; paketleme sorusunda EBOB kullanılır."], [y, `Yalnızca ${v} paketlerini saydın.`], [x * y, "Paket sayılarını toplamak yerine çarptın."]],
      c: [`Paketler en büyük olmalı: EBOB(${A}, ${B}) = ${e} kg`, `$${A} \\div ${e} = ${x}$ ve $${B} \\div ${e} = ${y}$ paket`, `Toplam ${x} + ${y} = ${x + y} paket`],
      i: ["En az paket için her paket en büyük olmalı.", "İki sayıyı da bölen en büyük sayıyı bul.", "Her ürünün paket sayısını ayrı bulup topla."], sn: 80, t: "yeni_nesil" };
  }),
  sab(["M.8.1.1.2", "TYT.MAT.01.06"], [3, 7], (r) => {
    const [a, b] = r.sec([[6, 8], [8, 12], [9, 12], [10, 15], [12, 18], [15, 20], [18, 24], [20, 30], [12, 16], [14, 21], [16, 24], [25, 30]] as const);
    const E_ = ekok(a, b), ne = r.sec(["iki deniz feneri", "iki trafik lambası", "iki alarm", "iki zil"]);
    return { g: `Biri **${a}**, diğeri **${b}** saniyede bir çalışan ${ne} aynı anda çalıştıktan **en az** kaç saniye sonra yeniden aynı anda çalışır?`, d: E_,
      y: [[a * b, "Sayıları çarptın; ortak çarpanı iki kez saydın."], [a + b, "Süreleri topladın; ortak kat aramalısın."], [ebob(a, b), "EBOB aldın; tekrar eden olaylarda EKOK gerekir."], [2 * E_, "Ortak kat buldun ama en küçüğü değil."]],
      c: ["Yeniden birlikte çalışma süresi iki sürenin de katıdır", `EKOK(${a}, ${b}) = ${E_}`, `${E_} saniye`], i: ["Aradığın süre hem birincinin hem ikincinin katı olmalı.", "En küçük ortak katı bul."], sn: 60, t: "yeni_nesil" };
  }),
  sab("M.8.1.1.3", [2, 5], (r) => {
    const asal: Array<[number, number]> = [], degil: Array<[number, number]> = [];
    for (let i = 0; i < 60; i++) { const a = r.tam(8, 45), b = r.tam(8, 45); if (a >= b) continue; (ebob(a, b) === 1 ? asal : degil).push([a, b]); }
    const d = asal[0];
    if (!d || degil.length < 3) return null;
    return { g: `Aşağıdaki sayı çiftlerinden hangisi **aralarında asaldır**?`, d: `${d[0]} ile ${d[1]}`, imza: `aralarinda-asal ${d.join(" ")}`,
      y: degil.slice(0, 4).map(([a, b]) => [`${a} ile ${b}`, `İkisi de ${ebob(a, b)} ile bölünür.`]),
      c: ["Aralarında asal sayıların 1'den başka ortak pozitif böleni yoktur", `EBOB(${d[0]}, ${d[1]}) = 1`], i: ["Her çiftte ortak bölen ara.", "2, 3, 5 ve 7'yi sırayla dene."], sn: 50 };
  }),
  sab("TYT.M.1.2", [3, 8], (r) => {
    const m = r.sec([3, 9]), a = r.tam(1, 9), b = r.tam(1, 9), c = r.tam(1, 9), top = a + b + c;
    const uygun = Array.from({ length: 10 }, (_, x) => x).filter((x) => (top + x) % m === 0);
    const T = uygun.reduce((x, y) => x + y, 0);
    if (m === 3 ? uygun.length < 3 : T === 0) return null;
    return { g: `Dört basamaklı $${a}${b}X${c}$ sayısı **${m}** ile tam bölünebildiğine göre $X$'in alabileceği değerlerin **toplamı** kaçtır?`, d: T,
      y: [[Math.max(...uygun), "Yalnızca en büyük değeri aldın."], [T + m, "Listeye fazladan bir değer ekledin."], [uygun.length, "Değerleri toplamak yerine saydın."], [Math.min(...uygun.filter((x) => x > 0)), "Yalnızca bir değeri aldın."]],
      c: [`Rakamlar toplamı ${m}${ek(m, "in")} katı olmalı: $${top} + X$`, `$X$ değerleri: ${uygun.join(", ")}`, `Toplam ${T}`], i: [`${m} ile bölünebilme rakamlar toplamına bakar.`, "X bir rakamdır: 0 ile 9 arasında."], sn: 70 };
  }),
  sab("TYT.M.1.1", [2, 7], (r, z) => {
    const cift = r.s() < 0.5, k = r.sec([3, 5]), orta = r.tam(5, z > 4 ? 45 : 20) * 2 + (cift ? 0 : 1), T = k * orta, en = orta + (k - 1);
    return { g: `Ardışık ${k} ${cift ? "çift" : "tek"} sayının toplamı **${T}** olduğuna göre **en büyük** sayı kaçtır?`, d: en,
      y: [[orta, "Ortadaki sayıyı buldun."], [orta - (k - 1), "En küçük sayıyı buldun."], [orta + (k - 1) / 2, `Ardışık sayıları birer arttırdın; ${cift ? "çift" : "tek"} sayılar ikişer artar.`], [en + 2, "Bir sonraki sayıyı aldın."]],
      c: [`Ortadaki sayı: $${T} \\div ${k} = ${orta}$`, `Sayılar 2'şer artar; en büyük sayı $${orta} + ${k - 1} = ${en}$`], i: ["Toplamı sayı adedine bölersen ortadaki sayıyı bulursun.", "Bu sayılar ikişer ikişer artar."], sn: 55 };
  }),
  sab("TYT.M.1.3", [2, 8], (r) => {
    const [b, d_] = r.sec([[2, 3], [3, 4], [4, 5], [2, 5], [3, 5], [4, 6], [5, 6], [6, 8]] as const), a = r.tam(1, b - 1 || 1), c = r.tam(1, d_ - 1), e = r.tam(2, 4);
    const p = (a * d_ + c * b) * e, q = b * d_;
    return { g: `$\\left(\\dfrac{${a}}{${b}} + \\dfrac{${c}}{${d_}}\\right)\\cdot ${e}$ işleminin sonucu kaçtır?`, d: kesir(p, q),
      y: [[kesir((a + c) * e, b + d_), "Payları ve paydaları ayrı ayrı topladın."], [kesir(a * d_ + c * b, q), `${e} ile çarpmayı unuttun.`], [kesir(a * d_ * e + c * b, q), `Yalnızca ilk kesri ${e} ile çarptın.`], [kesir(p, q * e), "Payı değil, tüm kesri yeniden böldün."], [kesir(a * c * e, q), "Kesirleri toplamak yerine çarptın."]],
      c: [`Paydaları eşitle: $\\dfrac{${a * d_}}{${q}} + \\dfrac{${c * b}}{${q}} = \\dfrac{${a * d_ + c * b}}{${q}}$`, `${e} ile çarp ve sadeleştir`, `Sonuç: ${kesir(p, q)}`], i: ["Önce parantez içini yap.", "Paydaları eşitlemeden toplama yapılmaz."], sn: 60 };
  }),
  sab("TYT.MAT.01.04", [3, 7], (r) => {
    const a = r.tam(2, 9), b = r.tam(1, a - 1), f = 9 * (a - b), t = a + b;
    return { g: `Rakamları toplamı **${t}** olan iki basamaklı $AB$ sayısı, rakamları yer değiştirince elde edilen $BA$ sayısından **${f}** fazladır. $AB$ sayısı kaçtır?`, d: 10 * a + b,
      y: [[10 * b + a, "Sayıları ters yazdın; büyük olan AB'dir."], [f, "Farkı cevap olarak yazdın."], [10 * t, "Rakam toplamını onlar basamağına yazdın."]],
      c: [`$(10A + B) - (10B + A) = 9(A - B) = ${f}$ → $A - B = ${a - b}$`, `$A + B = ${t}$`, `$A = ${a}$, $B = ${b}$ → $AB = ${10 * a + b}$`], i: ["$AB = 10A + B$ yaz.", "$AB - BA = 9(A - B)$"], sn: 80 };
  }),
  // ── Üslü sayılar ──
  sab(["M.8.1.2.1", "TYT.MAT.01.09"], [1, 6], (r) => {
    const a = r.tam(2, 5), b = r.tam(2, 4), c = r.sec([2, 3]), d = c === 2 ? 3 : 2, x = (-a) ** c, y = (-b) ** d;
    return { g: `$(-${a})^{${c}} + (-${b})^{${d}}$ işleminin sonucu kaçtır?`, d: x + y, isaretli: true,
      y: [[-x + y, `$(-${a})^{${c}}$ ifadesinin işaretini yanlış aldın.`], [x - y, `$(-${b})^{${d}}$ ifadesinin işaretini yanlış aldın.`], [-a * c - b * d, "Üs almak yerine tabanla üssü çarptın."], [Math.abs(x) + Math.abs(y) === x + y ? -(x + y) : Math.abs(x) + Math.abs(y), "Kuvvetlerin işaretlerini dikkate almadın."]],
      c: [`$(-${a})^{${c}} = ${x}$`, `$(-${b})^{${d}} = ${y}$`, `Toplam: $${x} ${y < 0 ? "-" : "+"} ${Math.abs(y)} = ${x + y}$`], i: ["Negatif sayının çift kuvveti pozitif, tek kuvveti negatiftir.", "Her terimi ayrı hesapla."], sn: 45 };
  }),
  sab(["M.8.1.2.2", "TYT.MAT.01.09"], [3, 9], (r, z) => {
    const p = r.sec([2, 3, 5]), u = r.tam(2, z > 5 ? 9 : 6), v = r.tam(2, 6), w = r.tam(1, u + v - 1), k = u + v - w;
    if (k === u || k < 1) return null;
    return { g: `$\\dfrac{${p}^{${u}}\\cdot ${p}^{${v}}}{${p}^{${w}}}$ ifadesinin eşiti aşağıdakilerden hangisidir?`, d: `$${p}^{${k}}$`,
      y: [[`$${p}^{${u + v + w}}$`, "Paydadaki üssü çıkarmak yerine ekledin."], [`$${p}^{${Math.abs(u * v - w)}}$`, "Çarpmada üsleri toplamak yerine çarptın."], [`$${p * p}^{${k}}$`, "Tabanları da çarptın; taban aynı kalır."], [`$${p}^{${u + v}}$`, "Paydayı hesaba katmadın."], [`$${p}^{${k + 1}}$`, "Üsleri toplarken bir fazla yaptın."], [`$${p}^{${k + 2}}$`, "Üsleri toplarken hata yaptın."]],
      c: [`Çarpmada üsler toplanır: $${p}^{${u + v}}$`, `Bölmede üsler çıkarılır: $${p}^{${u + v}-${w}} = ${p}^{${k}}$`], i: ["Tabanlar aynıysa taban değişmez.", "Çarpma → üsleri topla, bölme → çıkar."], sn: 50 };
  }),
  sab(["M.8.1.2.2", "TYT.MAT.01.09"], [5, 10], (r) => {
    const a = r.tam(2, 5), b = r.tam(2, 4), c = r.tam(1, 3), k = 2 * a + 3 * c - b;
    if (k < 1 || k > 14) return null;
    return { g: `$\\dfrac{4^{${a}}\\cdot 8^{${c}}}{2^{${b}}} = 2^{x}$ olduğuna göre $x$ kaçtır?`, d: k,
      y: [[a + c - b, "4 ve 8'i 2'nin kuvveti olarak yazmadın."], [2 * a + 3 * c + b, "Paydadaki üssü çıkarmak yerine ekledin."], [2 * a + 2 * c - b, "$8 = 2^{3}$ olmalı, $2^{2}$ aldın."], [k + 1, "Üsleri toplarken bir fazla yaptın."], [2 * a * 3 * c - b, "Üsleri toplamak yerine çarptın."]],
      c: [`$4^{${a}} = 2^{${2 * a}}$, $8^{${c}} = 2^{${3 * c}}$`, `$2^{${2 * a}+${3 * c}-${b}} = 2^{${k}}$`, `$x = ${k}$`], i: ["Bütün tabanları 2 yap.", "$4 = 2^{2}$ ve $8 = 2^{3}$"], sn: 65 };
  }),
  sab("M.8.1.2.3", [1, 5], (r) => {
    const a = r.tam(1, 9), b = r.tam(1, 9), c = r.tam(1, 9), [u, v, w] = r.sec([[2, 0, -2], [3, 1, -1], [1, 0, -2], [2, 1, -2], [3, 0, -1]] as const);
    const f = (x: number, y: number, t: number) => a * 10 ** x + b * 10 ** y + c * 10 ** t;
    return { g: `$${a}\\cdot 10^{${u}} + ${b}\\cdot 10^{${v}} + ${c}\\cdot 10^{${w}}$ biçiminde çözümlenen sayı hangisidir?`, d: f(u, v, w),
      y: [[f(u, v, w === -2 ? -1 : -2), "Ondalık kısımdaki basamağı yanlış yere yazdın."], [f(u - 1, v, w), "En büyük basamağı bir küçük yazdın."], [f(u, v + 1, w), "Ortadaki basamağı bir büyük yazdın."], [f(u + 1, v, w), "En büyük basamağı bir büyük yazdın."]],
      c: [`$${a}\\cdot 10^{${u}} = ${l(a * 10 ** u)}$`, `$${b}\\cdot 10^{${v}} = ${l(b * 10 ** v)}$`, `$${c}\\cdot 10^{${w}} = ${l(c * 10 ** w)}$; toplam $${l(f(u, v, w))}$`], i: ["$10^{0} = 1$, $10^{-1} = 0{,}1$, $10^{-2} = 0{,}01$", "Eksik basamaklara 0 yaz."], sn: 45 };
  }),
  sab(["LGS.MAT.02.04", "LGS.MAT.02.05"], [2, 7], (r) => {
    const m = r.tam(11, 98), k = r.tam(5, 12);
    if (m % 10 === 0) return null;
    const a = m / 10, ne = r.sec(["Bir gezegenin yıldızına uzaklığı", "Bir galaksideki yıldız sayısı", "Bir okyanustaki su kütlesi (ton)", "Bir veri merkezindeki bayt sayısı"]);
    return { g: `${ne} $${m}\\cdot 10^{${k}}$ olarak veriliyor. Bu sayının **bilimsel gösterimi** hangisidir?`, d: `$${l(a)}\\cdot 10^{${k + 1}}$`,
      y: [[`$${l(a)}\\cdot 10^{${k - 1}}$`, "Katsayı küçülünce üs artmalı; sen azalttın."], [`$${l(a)}\\cdot 10^{${k}}$`, "Katsayıyı 10'a böldün ama üssü değiştirmedin."], [`$${l(m / 100)}\\cdot 10^{${k + 2}}$`, "Değer doğru ama katsayı 1 ile 10 arasında olmalı."], [`$${m}\\cdot 10^{${k + 1}}$`, "Katsayı 10'dan küçük olmalı."]],
      c: [`Katsayı 1 ile 10 arasında olmalı: $${m} = ${l(a)}\\cdot 10^{1}$`, `$${l(a)}\\cdot 10^{1}\\cdot 10^{${k}} = ${l(a)}\\cdot 10^{${k + 1}}$`], i: ["Bilimsel gösterimde katsayı 1 ile 10 arasındadır.", "Katsayı 10 kat küçülürse üs 1 artar."], sn: 50 };
  }),
  // ── Kareköklü sayılar ──
  sab("M.8.1.3.1", [2, 7], (r) => {
    const a = r.tam(9, 25), s = r.tam(2, 4);
    return { g: `Alanı **${a * a} m²** olan kare biçimindeki bir bahçenin çevresine **${s} sıra** tel çekilecektir. Kaç metre tel gerekir?`, d: 4 * a * s,
      y: [[4 * a, "Tek sıra teli buldun."], [a * s, "Yalnızca bir kenarı hesapladın."], [a * a * s, "Alanı kullandın; tel çevreye çekilir."], [2 * a * s, "İki kenarı hesapladın."]],
      c: [`Bir kenar: $\\sqrt{${a * a}} = ${a}$ m`, `Çevre: $4\\cdot ${a} = ${4 * a}$ m`, `${s} sıra: $${s}\\cdot ${4 * a} = ${4 * a * s}$ m`], i: ["Karenin kenarı, alanının kareköküdür.", "Çevreyi bul, sıra sayısıyla çarp."], sn: 65, t: "yeni_nesil" };
  }),
  sab("M.8.1.3.2", [2, 5], (r) => {
    const a = r.tam(4, 19), x = r.tam(a * a + 1, kare(a + 1) - 1);
    return { g: `$\\sqrt{${x}}$ sayısı hangi iki ardışık doğal sayı arasındadır?`, d: `${a} ile ${a + 1}`,
      y: [[`${a - 1} ile ${a}`, `$${a}^{2} = ${a * a}$ hâlâ ${x}${ek(x, "den")} küçük.`], [`${a + 1} ile ${a + 2}`, `$${a + 1}^{2} = ${kare(a + 1)}$ zaten ${x}${ek(x, "den")} büyük.`], [`${a + 2} ile ${a + 3}`, "Çok büyük bir aralık seçtin."], [`${a - 2} ile ${a - 1}`, "Çok küçük bir aralık seçtin."]],
      c: [`$${a}^{2} = ${a * a}$, $${a + 1}^{2} = ${kare(a + 1)}$`, `$${a * a} < ${x} < ${kare(a + 1)}$`, `$${a} < \\sqrt{${x}} < ${a + 1}$`], i: ["Yakın tam kare sayıları düşün.", `$${a}^{2}$ kaçtır?`], sn: 45 };
  }),
  sab(["LGS.MAT.03.03", "TYT.MAT.01.10"], [3, 7], (r) => {
    const a = r.tam(2, 9), b = r.sec([2, 3, 5, 6, 7]), x = a * a * b;
    return { g: `$\\sqrt{${x}} = a\\sqrt{b}$ eşitliğinde $b$ **en küçük** doğal sayı olduğuna göre $a + b$ kaçtır?`, d: a + b,
      y: [[a * a + b, "Kök dışına çıkarırken karekök almadın."], [a * b, "Toplamak yerine çarptın."], [x / 2, "Sayıyı 2'ye böldün; karekök almalısın."], [a - b, "Toplamak yerine çıkardın."]],
      c: [`$${x} = ${a * a}\\cdot ${b}$`, `$\\sqrt{${x}} = ${a}\\sqrt{${b}}$`, `$a + b = ${a + b}$`], i: ["Sayıyı bir tam kare ile çarpım olarak yaz.", `${a * a} tam kare bir çarpandır.`], sn: 55 };
  }),
  sab(["LGS.MAT.03.04", "TYT.MAT.01.10"], [3, 8], (r) => {
    const k = r.sec([2, 3, 5, 6]), a = r.tam(1, 4), b = r.tam(2, 5), c = r.sec([2, 3]);
    const s = a * b * k * c;
    if (a === b || s % c) return null;
    return { g: `$\\dfrac{\\sqrt{${a * a * k}}\\cdot\\sqrt{${b * b * k * c * c}}}{\\sqrt{${c * c}}}$ işleminin sonucu kaçtır?`, d: a * b * k,
      y: [[s, "Paydaya bölmeyi unuttun."], [s / (c * c), "Paydadaki karekökü almadan böldün."], [a * b, `$\\sqrt{${k}}\\cdot\\sqrt{${k}} = ${k}$ olduğunu atladın.`], [(a * b * k) ** 2, "Sonucun karekökünü almadın."]],
      c: [`$\\sqrt{${a * a * k}\\cdot ${b * b * k * c * c}} = ${s}$`, `$\\sqrt{${c * c}} = ${c}$`, `$${s} \\div ${c} = ${a * b * k}$`], i: ["Köklerin çarpımı tek kök altında toplanır.", "Tam kare olduğunu göreceksin."], sn: 70 };
  }),
  sab(["LGS.MAT.03.05", "TYT.MAT.01.10"], [3, 8], (r) => {
    const k = r.sec([2, 3, 5]), a = r.tam(3, 7), b = r.tam(2, 5), c = r.tam(1, 4), s = a + b - c;
    if (a === b || s < 1 || c === b || c === a) return null;
    const y = (t: number) => (t === 1 ? `$\\sqrt{${k}}$` : `$${t}\\sqrt{${k}}$`);
    return { g: `$\\sqrt{${a * a * k}} + \\sqrt{${b * b * k}} - \\sqrt{${c * c * k}}$ işleminin sonucu hangisidir?`, d: y(s),
      y: [[y(a + b + c), "Son terimi çıkarmak yerine ekledin."], [y(a + b), "Son terimi çıkarmayı unuttun."], [`$\\sqrt{${(a * a + b * b - c * c) * k}}$`, "Kök içlerini doğrudan topladın."], [n(s), `$\\sqrt{${k}}$ çarpanını yazmadın.`], [y(s + 1), "Katsayıları toplarken hata yaptın."]],
      c: [`$${a}\\sqrt{${k}} + ${b}\\sqrt{${k}} - ${c === 1 ? "" : c}\\sqrt{${k}}$`, `$(${a} + ${b} - ${c})\\sqrt{${k}}$`, `Sonuç ${y(s)}`], i: [`Her terimi $a\\sqrt{${k}}$ biçiminde yaz.`, "Katsayıları topla, çıkar."], sn: 60 };
  }),
  sab("LGS.MAT.03.06", [3, 7], (r) => {
    const b = r.sec([2, 3, 5, 6, 7]), a = r.tam(2, 4), t = r.tam(2, 4), diger = r.ornek([2, 3, 5, 6, 7, 10, 11, 13].filter((x) => x !== b), 4);
    const y = (x: number, k: number) => (k === 1 ? `$\\sqrt{${x}}$` : `$${k}\\sqrt{${x}}$`);
    return { g: `$\\sqrt{${a * a * b}}$ aşağıdakilerden hangisiyle çarpılırsa sonuç bir **doğal sayı** olur?`, d: y(b, t),
      y: diger.map((x) => [y(x, r.tam(1, 3)), `Çarpım $\\sqrt{${b * x}}$ içerir; ${b * x} tam kare değildir.`]),
      c: [`$\\sqrt{${a * a * b}} = ${a}\\sqrt{${b}}$`, `$\\sqrt{${b}}\\cdot\\sqrt{${b}} = ${b}$ doğal sayıdır`, `Çarpım: $${a}\\cdot ${t}\\cdot ${b} = ${a * t * b}$`], i: ["Önce ifadeyi $a\\sqrt{b}$ biçiminde yaz.", "Aynı kök çarpılınca kökten kurtulur."], sn: 55 };
  }),
  sab("LGS.MAT.03.07", [2, 6], (r) => {
    const a = r.tam(2, 15), b = r.tam(2, 12);
    if (a === b) return null;
    return { g: `$\\sqrt{${l((a * a) / 100)}} + \\sqrt{${l((b * b) / 100)}}$ işleminin sonucu kaçtır?`, d: (a + b) / 10,
      y: [[(a + b) / 100, "Karekökte virgülü yanlış yere koydun."], [a + b, "Ondalık kısmı dikkate almadın."], [(a * a + b * b) / 100, "Karekök almadan topladın."], [(a * b) / 10, "Toplamak yerine çarptın."]],
      c: [`$\\sqrt{${l((a * a) / 100)}} = ${l(a / 10)}$`, `$\\sqrt{${l((b * b) / 100)}} = ${l(b / 10)}$`, `Toplam ${n((a + b) / 10)}`], i: ["Ondalık sayıyı paydası 100 olan kesir gibi düşün.", `$${a}^{2} = ${a * a}$`], sn: 50 };
  }),
  // ── Veri, olasılık, sayma ──
  sab(["LGS.MAT.04.01", "TYT.MAT.06.02", "TYT.MAT.02.07"], [2, 7], (r) => {
    const gun = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma"], v = gun.map(() => r.tam(4, 18) * 5), T = v.reduce((a, b) => a + b, 0), ort = T / 5;
    const mx = Math.max(...v);
    if (v.filter((x) => x === mx).length > 1 || !Number.isInteger(ort) || mx === ort) return null;
    const ne = r.sec(["Bir kitapçının sattığı kitap", "Bir kantinde satılan tost", "Bir öğrencinin çözdüğü soru", "Bir parkın ziyaretçi"]);
    return { g: `${ne} sayıları sütun grafiğinde şöyle gösterilmiştir:\n\n${gun.map((x, i) => `${x}: **${v[i]}**`).join(" · ")}\n\nEn yüksek değer, beş günün **ortalamasından** kaç fazladır?`, d: mx - ort,
      y: [[mx - Math.min(...v), "En yüksek ile en düşük değerin farkını aldın."], [ort, "Ortalamayı cevap olarak yazdın."], [T - mx, "Diğer günlerin toplamını buldun."], [mx, "En yüksek değeri yazdın."]],
      c: [`Toplam: ${T}`, `Ortalama: $${T} \\div 5 = ${ort}$`, `$${mx} - ${ort} = ${mx - ort}$`], i: ["Önce beş değeri topla.", "Ortalama = toplam / 5"], sn: 80, t: "grafik_okuma" };
  }),
  sab(["LGS.MAT.04.02", "TYT.MAT.06.02"], [2, 6], (r) => {
    const N = r.sec([36, 72, 90, 120, 180]), k = r.sec([3, 4, 5, 6, 8, 9, 10]), a = N / k;
    if (!Number.isInteger(a)) return null;
    const ne = r.sec(["futbolu", "satrancı", "yüzmeyi", "müziği", "resmi"]);
    return { g: `${N} öğrencinin katıldığı ankette **${a}** öğrenci ${ne} seçmiştir. Sonuçlar daire grafiğiyle gösterilirse bu grubun **merkez açısı** kaç derece olur?`, d: 360 / k,
      y: [[a, "Öğrenci sayısını derece olarak yazdın."], [100 / k, "Dereceyi değil yüzdeyi hesapladın."], [180 / k, "Tam açıyı 180° aldın."], [360 - 360 / k, "Diğer öğrencilerin açısını buldun."]],
      c: [`Oran: $\\dfrac{${a}}{${N}} = \\dfrac{1}{${k}}$`, `$360 \\div ${k} = ${360 / k}$ derece`], i: ["Dairenin tamamı 360°'dir.", "Grubun oranını 360 ile çarp."], sn: 55, t: "grafik_okuma" };
  }),
  sab(["LGS.MAT.05.01", "TYT.MAT.05.01"], [1, 6], (r, z) => {
    const a = r.tam(3, 6), b = r.tam(2, 5), c = z > 3 ? r.tam(2, 4) : 1;
    return { g: `${r.sec(AD)}, **${a}** gömlek${c > 1 ? ", " : " ve "}**${b}** pantolon${c > 1 ? ` ve **${c}** ayakkabı` : ""} arasından birer tane seçerek kaç farklı şekilde giyinebilir?`, d: a * b * c,
      y: [[a + b + (c > 1 ? c : 0), "Seçenekleri çarpmak yerine topladın."], [a * b, "Ayakkabıları hesaba katmadın."], [a * b + c, "Son adımda çarpmak yerine topladın."], [a * b * c - 1, "Bir seçimi eksik saydın."]],
      c: ["Her seçim diğerlerinden bağımsızdır → çarpma yoluyla sayma", `$${a}\\cdot ${b}${c > 1 ? `\\cdot ${c}` : ""} = ${a * b * c}$`], i: ["Her gömlek için kaç pantolon seçilebilir?", "Bağımsız seçimler çarpılır."], sn: 45 };
  }),
  sab(["LGS.MAT.05.03", "LGS.MAT.05.04", "TYT.MAT.05.05"], [2, 7], (r) => {
    const [a, b, c] = [r.tam(2, 8), r.tam(2, 8), r.tam(2, 8)], N = a + b + c, ters = r.s() < 0.5;
    if (a === b || b === c || a === c) return null;
    const p = ters ? N - a : a;
    return { g: `Bir torbada **${a}** kırmızı, **${b}** mavi ve **${c}** yeşil bilye vardır. Rastgele çekilen bir bilyenin kırmızı **${ters ? "olmama" : "olma"}** olasılığı kaçtır?`, d: kesir(p, N),
      y: [[kesir(N - p, N), ters ? "Kırmızı olma olasılığını buldun." : "Kırmızı olmama olasılığını buldun."], [kesir(a, b + c), "Tüm durumlara kırmızıları katmadın."], [kesir(b, N), "Mavi olma olasılığını buldun."], [kesir(c, N), "Yeşil olma olasılığını buldun."], ["$\\dfrac{1}{3}$", "Renk sayısına böldün; bilye sayılarına bakmalısın."]],
      c: [`Tüm durumlar: $${a} + ${b} + ${c} = ${N}$`, `İstenen durumlar: ${p}`, `Olasılık: ${kesir(p, N)}`], i: ["Önce tüm bilyeleri say.", "Olasılık = istenen / tüm durumlar"], sn: 50 };
  }),
  sab("TYT.MAT.05.02", [3, 8], (r) => {
    const m = r.tam(5, 8), k = r.tam(2, 3), P = fakt(m) / fakt(m - k);
    return { g: `**${m}** kişi arasından ${k === 2 ? "bir başkan ve bir yardımcı" : "bir başkan, bir yardımcı ve bir sayman"} kaç farklı şekilde seçilebilir?`, d: P,
      y: [[komb(m, k), "Görevler farklı; sıralama önemli (permütasyon)."], [m * k, "Kişi ve görev sayısını çarptın."], [m ** k, "Bir kişiye birden çok görev verdin."], [fakt(m - 1), "Herkesi sıraladın."]],
      c: ["Görevler farklı olduğundan sıra önemlidir", `$P(${m}, ${k}) = ${Array.from({ length: k }, (_, i) => m - i).join("\\cdot ")} = ${P}$`], i: ["Başkan kaç kişi arasından seçilir?", "Seçilen kişi ikinci görev için kullanılamaz."], sn: 55 };
  }),
  sab("TYT.MAT.05.03", [3, 8], (r) => {
    const m = r.tam(5, 10), k = r.tam(2, 4);
    if (k >= m - 1) return null;
    const C = komb(m, k);
    return { g: `**${m}** kişilik bir gruptan **${k}** kişilik bir ekip kaç farklı şekilde seçilebilir?`, d: C,
      y: [[fakt(m) / fakt(m - k), "Ekipte sıra önemsiz; permütasyon aldın."], [m * k, "Sayıları çarptın."], [komb(m, k - 1), "Seçilecek kişi sayısını bir eksik aldın."], [m + k, "Sayıları topladın."]],
      c: ["Sıra önemsiz → kombinasyon", `$\\dbinom{${m}}{${k}} = ${C}$`], i: ["Ekipte sıra önemli mi?", `$C(${m}, ${k})$ hesapla.`], sn: 50 };
  }),
  sab("TYT.MAT.05.04", [4, 9], (r) => {
    const m = r.tam(4, 7), k = r.tam(1, m - 1), a = r.tam(1, 3), kat = komb(m, k) * a ** k;
    if (a === 1 && k === 1) return null;
    return { g: `$(x ${a === 1 ? "+ 1" : `+ ${a}`})^{${m}}$ açılımında $x^{${m - k}}$ teriminin katsayısı kaçtır?`, d: kat,
      y: [[komb(m, k), `${a}${ek(a, "in")} kuvvetini hesaba katmadın.`], [a ** k, "Binom katsayısını unuttun."], [komb(m, k) * a, "Kuvveti yanlış aldın."], [komb(m, k - 1) * a ** (k - 1), "Bir önceki terimin katsayısını buldun."]],
      c: [`Genel terim: $\\dbinom{${m}}{r}x^{${m}-r}\\cdot ${a}^{r}$`, `$${m} - r = ${m - k}$ → $r = ${k}$`, `$${komb(m, k)}\\cdot ${a ** k} = ${kat}$`], i: ["Genel terimi yaz.", "x'in üssünden r'yi bul."], sn: 75 };
  }),
  sab("TYT.MAT.06.01", [2, 7], (r) => {
    const k = r.tam(4, 6), ort = r.tam(50, 80), yeni = ort + r.tam(1, 4), x = yeni * (k + 1) - ort * k;
    if (x > 100) return null;
    return { g: `Bir öğrencinin **${k}** sınavının ortalaması **${ort}**${ek(ort, "dir")}. Bir sınav daha olunca ortalaması **${yeni}** oluyor. Son sınavdan kaç almıştır?`, d: x,
      y: [[yeni, "Yeni ortalamayı yazdın."], [yeni + (yeni - ort), "Artışı yalnızca bir kez ekledin."], [2 * yeni - ort + 1, "Artışı tüm sınavlara dağıtmadın."], [ort + k, "Ortalamaya sınav sayısını ekledin."]],
      c: [`İlk toplam: $${k}\\cdot ${ort} = ${k * ort}$`, `Yeni toplam: $${k + 1}\\cdot ${yeni} = ${(k + 1) * yeni}$`, `Fark: ${x}`], i: ["Toplam = ortalama × sayı", "İki toplam arasındaki fark son nottur."], sn: 65 };
  }),
  // ── Cebir ──
  sab("LGS.MAT.06.01", [2, 6], (r) => {
    const a = r.tam(2, 6), b = r.tam(2, 5), c = r.tam(1, 9), d = r.tam(2, 7), e = (x: number, y: number) => `$${pol([[x, "x"], [y, ""]])}$`;
    return { g: `$${a}(${b}x - ${c}) + ${d}x$ ifadesinin en sade biçimi hangisidir?`, d: e(a * b + d, -a * c),
      y: [[e(a * b + d, -c), `${a} ile ikinci terimi çarpmadın.`], [e(a * b + d, a * c), "İşaret hatası yaptın."], [e(a * b, -a * c), `${d}x terimini eklemedin.`], [e(a + b + d, -a * c), "Katsayıları çarpmak yerine topladın."]],
      c: [`Dağıt: $${a * b}x - ${a * c} + ${d}x$`, `Benzer terimleri topla: $${a * b + d}x - ${a * c}$`], i: ["Parantez dışındaki sayıyı her terimle çarp.", "x'li terimleri birleştir."], sn: 45 };
  }),
  sab("LGS.MAT.06.02", [3, 8], (r) => {
    const a = r.tam(1, 4), b = isaretsiz(r, 1, 7), c = r.tam(1, 3), d = isaretsiz(r, 1, 7), o = a * d + b * c;
    if (o === 0) return null;
    const e = (x: number, y: number, t: number) => `$${pol([[x, "x^{2}"], [y, "x"], [t, ""]])}$`;
    return { g: `$(${pol([[a, "x"], [b, ""]])})(${pol([[c, "x"], [d, ""]])})$ çarpımının açılımı hangisidir?`, d: e(a * c, o, b * d),
      y: [[e(a * c, 0, b * d), "Ortadaki terimleri yazmadın."], [e(a * c, -o, b * d), "Ortadaki terimin işaretini yanlış aldın."], [e(a * c, o, -b * d), "Sabit terimin işaretini yanlış aldın."], [e(a * c, a * d - b * c, b * d), "Ortadaki terimleri çıkardın."], [e(a + c, o, b * d), "$x^{2}$'nin katsayısını toplayarak buldun."]],
      c: [`$x^{2}$ terimi: ${a * c}`, `$x$ terimi: $(${a})(${d}) + (${b})(${c}) = ${o}$`, `Sabit: $(${b})(${d}) = ${b * d}$`], i: ["Her terimi diğer parantezdeki her terimle çarp.", "İki tane x'li terim çıkar; topla."], sn: 60 };
  }),
  sab(["LGS.MAT.06.03", "TYT.MAT.01.11"], [3, 8], (r) => {
    const a = r.tam(1, 5), b = r.tam(2, 9), s = r.sec([1, -1]), e = (x: number, y: number, t: number) => `$${pol([[x, "x^{2}"], [y, "x"], [t, ""]])}$`;
    return { g: `$(${pol([[a, "x"], [s * b, ""]])})^{2}$ ifadesinin özdeşi hangisidir?`, d: e(a * a, 2 * a * b * s, b * b),
      y: [[e(a * a, 0, b * b), "Ortadaki $2ab$ terimini unuttun."], [e(a * a, a * b * s, b * b), "Ortadaki terimi 2 ile çarpmadın."], [e(a * a, -2 * a * b * s, b * b), "Ortadaki terimin işareti yanlış."], [e(a * a, 2 * a * b * s, -b * b), "Son terim kare olduğu için pozitif olmalı."]],
      c: [`$(a ${s > 0 ? "+" : "-"} b)^{2} = a^{2} ${s > 0 ? "+" : "-"} 2ab + b^{2}$`, `Ortadaki terim: $2\\cdot ${a}\\cdot ${b} = ${2 * a * b}$`], i: ["Tam kare özdeşliğini hatırla.", "Birincinin karesi, çarpımın iki katı, ikincinin karesi."], sn: 50 };
  }),
  sab(["LGS.MAT.06.04", "TYT.MAT.01.11"], [3, 8], (r) => {
    const a = r.tam(1, 9), b = r.tam(1, 9);
    if (a === b) return null;
    const S = a - b, P = -a * b, e = (x: number) => `$${pol([[1, "x"], [x, ""]])}$`;
    return { g: `$${pol([[1, "x^{2}"], [S, "x"], [P, ""]])}$ ifadesinin çarpanlarından biri hangisidir?`, d: e(a),
      y: [[e(-a), "Çarpanın işaretini ters aldın."], [e(b), "Diğer çarpanın işaretini ters aldın."], [e(P), "Sabit terimi çarpan sandın."], [e(S === a || S === -a || S === b ? S + 20 : S), "Ortadaki katsayıyı çarpan sandın."]],
      c: [`Çarpımları ${P}, toplamları ${S} olan sayılar: ${a} ve −${b}`, `$(x + ${a})(x - ${b})$`], i: [`Çarpımı ${P} olan sayı çiftlerini yaz.`, `Toplamı ${S} olan çifti seç.`], sn: 60 };
  }),
  sab(["LGS.MAT.07.01", "TYT.MAT.01.13"], [2, 8], (r, z) => {
    const x = z > 5 ? isaretsiz(r, 2, 12) : r.tam(2, 12), a = r.tam(4, 9), c = r.tam(1, a - 2), b = isaretsiz(r, 1, 12), d = a * x + b - c * x;
    return { g: `$${pol([[a, "x"], [b, ""]])} = ${pol([[c, "x"], [d, ""]])}$ denklemini sağlayan $x$ değeri kaçtır?`, d: x, isaretli: true,
      y: [[(d + b) / (a - c), "Sabit terimi karşıya geçirirken işaretini değiştirmedin."], [(d - b) / (a + c), "x'li terimi karşıya geçirirken işaretini değiştirmedin."], [-x, "Son adımda işaret hatası yaptın."], [d - b, "Katsayıya bölmeyi unuttun."]],
      c: [`x'leri bir yana topla: $${a - c}x = ${d - b}$`, `$x = ${d - b} \\div ${a - c} = ${x}$`], i: ["Bilinmeyenleri bir tarafa, sayıları diğer tarafa topla.", "Karşıya geçen terimin işareti değişir."], sn: 55 };
  }),
  sab("LGS.MAT.07.02", [1, 4], (r) => {
    const x = isaretsiz(r, 1, 9), y = isaretsiz(r, 1, 9), b = x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2, B = ["I. bölge", "II. bölge", "III. bölge", "IV. bölge"];
    return { g: `Koordinat sisteminde $A(${x}, ${y})$ noktası hangi bölgededir?`, d: B[b] as string,
      y: [...B.filter((_, i) => i !== b).map((m): [string, string] => [m, `Bu bölgede işaretler (${["+, +", "−, +", "−, −", "+, −"][B.indexOf(m)]}) olur.`]), ["Eksen üzerinde", "Koordinatlardan biri 0 olmalıydı."]],
      c: [`$x = ${x}$ ${x > 0 ? "pozitif" : "negatif"}, $y = ${y}$ ${y > 0 ? "pozitif" : "negatif"}`, `Nokta ${B[b]}dedir`], i: ["Bölgeler sağ üstten başlayıp saat yönünün tersine numaralanır.", "Önce x'in işaretine bak."], sn: 30 };
  }),
  sab(["LGS.MAT.07.03", "LGS.MAT.07.04"], [2, 7], (r) => {
    const a = r.tam(2, 6), b = isaretsiz(r, 1, 9), x = r.tam(4, 12), f = (t: number) => a * t + b;
    return { g: `$x$ ile $y$ arasında doğrusal bir ilişki vardır:\n\n$x = 1$ iken $y = ${f(1)}$ · $x = 2$ iken $y = ${f(2)}$ · $x = 3$ iken $y = ${f(3)}$\n\n$x = ${x}$ iken $y$ kaçtır?`, d: f(x), isaretli: f(1) < 0,
      y: [[a * x, "Sabit terimi eklemedin."], [f(x - 1), "Bir önceki değeri buldun."], [f(3) + x, "Artış miktarını dikkate almadın."], [f(1) * x, "Doğru orantı gibi düşündün."], [f(x + 1), "Bir sonraki değeri buldun."]],
      c: [`$x$ 1 artınca $y$ ${a} artıyor → $y = ${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}$`, `$${a}\\cdot ${x} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${f(x)}$`], i: ["y her adımda kaç artıyor?", "$y = ax + b$ denklemini kur."], sn: 60 };
  }),
  sab("LGS.MAT.07.05", [2, 7], (r) => {
    const a = r.tam(4, 12) * 5, k = r.tam(4, 15), b = r.tam(4, 18) * 5, T = b + a * k;
    const [m, s1, s2, br] = r.sec([
      ["Bir takside açılış ücreti **%b TL**, kilometre başına ücret **%a TL**'dir. **%T TL** ödeyen yolcu kaç kilometre gitmiştir?", "Açılış ücretini", "kilometre", "km"],
      ["Bir spor salonunda kayıt ücreti **%b TL**, aylık ücret **%a TL**'dir. Toplam **%T TL** ödeyen biri kaç ay üye olmuştur?", "Kayıt ücretini", "ay", "ay"],
      ["İçinde **%b litre** su bulunan bir depoya dakikada **%a litre** su akıyor. Depoda **%T litre** su olması için kaç dakika geçmelidir?", "Başlangıçtaki suyu", "dakika", "dakika"],
    ] as const);
    return { g: m.replace("%b", String(b)).replace("%a", String(a)).replace("%T", String(T)), d: k,
      y: [[Math.floor(T / a), `${s1} çıkarmadan böldün.`], [Math.floor((T + b) / a), `${s1} çıkarmak yerine ekledin.`], [k - 1, `Bir ${s2} eksik hesapladın.`], [k + 2, "Bölme işlemini kontrol et."]],
      c: [`$${b} + ${a}x = ${T}$`, `$${a}x = ${T - b}$`, `$x = ${k}$ ${br}`], i: ["Sabit kısmı ayır.", `Kalan tutarı ${a}${ek(a, "e")} böl.`], sn: 65, t: "yeni_nesil" };
  }),
  sab(["LGS.MAT.07.06", "TYT.GEO.06.02"], [2, 7], (r) => {
    const x1 = r.tam(-4, 4), y1 = r.tam(-5, 5), dx = r.tam(1, 4), m = isaretsiz(r, 1, 5), x2 = x1 + dx, y2 = y1 + m * dx;
    return { g: `$A(${x1}, ${y1})$ ve $B(${x2}, ${y2})$ noktalarından geçen doğrunun **eğimi** kaçtır?`, d: m, isaretli: true,
      y: [[-m, "Farkları farklı sıralarda aldın."], [m * dx, "Yalnızca dikey farkı aldın."], [y2 + y1, "Koordinatları topladın."], [dx, "Yalnızca yatay farkı aldın."]],
      c: [`Dikey değişim: $${y2} - (${y1}) = ${m * dx}$`, `Yatay değişim: $${x2} - (${x1}) = ${dx}$`, `Eğim: $${m * dx} \\div ${dx} = ${m}$`], i: ["Eğim = dikey değişim / yatay değişim", "Farkları aynı sırada al."], sn: 55 };
  }),
  sab("LGS.MAT.08.01", [2, 5], (r) => {
    const a = r.tam(2, 6), b = r.tam(3, 12), c = r.tam(20, 60), buyuk = r.s() < 0.5, f = (o: string, s: string) => `$${a}x ${s} ${b} ${o} ${c}$`;
    return { g: `“Bir sayının **${a} katının ${b} fazlası, ${c}${ek(c, "den")} ${buyuk ? "küçük" : "büyük"} değildir.**” cümlesini hangi eşitsizlik gösterir?`, d: f(buyuk ? "\\ge" : "\\le", "+"),
      y: [[f(buyuk ? "\\le" : "\\ge", "+"), "Eşitsizliğin yönünü ters aldın."], [f(buyuk ? ">" : "<", "+"), "Eşit olma durumunu katmadın."], [f(buyuk ? "\\ge" : "\\le", "-"), "“Fazlası” toplama demektir."], [f(buyuk ? "<" : ">", "-"), "Hem işlem hem yön yanlış."]],
      c: [`${a} katı: $${a}x$, ${b} fazlası: $${a}x + ${b}$`, buyuk ? `“${c}${ek(c, "den")} küçük değildir” → $\\ge ${c}$` : `“${c}${ek(c, "den")} büyük değildir” → $\\le ${c}$`], i: ["Önce ifadeyi x'li yaz.", "“Küçük değildir” büyük veya eşit demektir."], sn: 50 };
  }),
  sab(["LGS.MAT.08.03", "TYT.MAT.01.07"], [2, 7], (r) => {
    const a = r.tam(2, 6), x = r.tam(2, 15), b = isaretsiz(r, 1, 12), c = a * x + b;
    return { g: `$${pol([[a, "x"], [b, ""]])} < ${c}$ eşitsizliğini sağlayan **en büyük tam sayı** kaçtır?`, d: x - 1,
      y: [[x, `$x = ${x}$ için iki taraf eşit olur; eşitlik dahil değil.`], [x + 1, "Eşitsizliğin yönünü ters aldın."], [x - 2, "Bir eksik aldın."], [Math.floor((c + b) / a), "Sabit terimi karşıya geçirirken işaretini değiştirmedin."]], isaretli: false,
      c: [`$${a}x < ${c - b}$`, `$x < ${x}$`, `${x}${ek(x, "den")} küçük en büyük tam sayı ${x - 1}`], i: ["Denklem çözer gibi x'i yalnız bırak.", "İşaret < ise sınır değer dahil değildir."], sn: 50 };
  }),
  sab(["LGS.MAT.08.02", "TYT.MAT.01.07"], [2, 7], (r) => {
    const a = r.tam(-8, 2), k = r.tam(4, 11), b = a + k, sol = r.s() < 0.5, sag = r.s() < 0.5, ad = k - 1 + (sol ? 1 : 0) + (sag ? 1 : 0);
    return { g: `$${a} ${sol ? "\\le" : "<"} x ${sag ? "\\le" : "<"} ${b}$ eşitsizliğini sağlayan kaç farklı **tam sayı** vardır?`, d: ad,
      y: [[k + 1, "İki ucu da dahil ettin."], [k - 1, "İki ucu da dışarıda bıraktın."], [k, "Uçlardan birini yanlış saydın."], [Math.abs(b), "Üst sınırı yazdın."]],
      c: [`${a} ${sol ? "dahil" : "dahil değil"}, ${b} ${sag ? "dahil" : "dahil değil"}`, `Tam sayılar: ${sol ? a : a + 1}, …, ${sag ? b : b - 1} → ${ad} tane`], i: ["≤ işareti sınırı dahil eder, < etmez.", "0'ı saymayı unutma."], sn: 45 };
  }),
  sab("TYT.MAT.01.08", [3, 8], (r) => {
    const a = isaretsiz(r, 1, 9), b = r.tam(2, 12), tur = r.s() < 0.5;
    if (Math.abs(a) === b) return null;
    return { g: `$|${pol([[1, "x"], [-a, ""]])}| = ${b}$ denklemini sağlayan $x$ değerlerinin **${tur ? "toplamı" : "çarpımı"}** kaçtır?`, d: tur ? 2 * a : (a + b) * (a - b), isaretli: true,
      y: [[a + b, "Yalnızca büyük kökü aldın."], [a - b, "Yalnızca küçük kökü aldın."], [2 * b, "Köklerin farkını aldın."], [tur ? (a + b) * (a - b) : 2 * a, tur ? "Toplam yerine çarpımı buldun." : "Çarpım yerine toplamı buldun."], [a, "Köklerin orta noktasını yazdın."]],
      c: [`$x - (${a}) = ${b}$ → $x = ${a + b}$`, `$x - (${a}) = -${b}$ → $x = ${a - b}$`, tur ? `Toplam: ${2 * a}` : `Çarpım: ${(a + b) * (a - b)}`], i: ["Mutlak değerin içi b ya da −b olabilir.", "İki denklem kur."], sn: 55 };
  }),
  sab("TYT.MAT.01.12", [2, 8], (r) => {
    const x = r.tam(3, 8), g = r.sec([4, 6, 8, 10, 12, 15]), y = r.tam(2, 10), T = x * g;
    if (x === y || T % y) return null;
    return { g: `Bir işi **${x}** işçi **${g}** günde bitiriyor. Aynı işi, aynı hızda çalışan **${y}** işçi kaç günde bitirir?`, d: T / y,
      y: [[(g * y) / x, "Doğru orantı kurdun; işçi artınca süre azalır."], [T, "Toplam iş gücünü yazdın."], [g + x - y, "Farkları ekledin; oran kurmalısın."], [g, "İşçi sayısı değişince süre de değişir."]],
      c: ["İşçi sayısı ile süre ters orantılıdır", `$${x}\\cdot ${g} = ${y}\\cdot t$`, `$t = ${T} \\div ${y} = ${T / y}$ gün`], i: ["İşçi artarsa süre ne olur?", "Ters orantıda çarpım sabittir."], sn: 55 };
  }),
  // ── Problemler ──
  sab("TYT.M.2.1", [3, 7], (r) => {
    const [p, q] = r.sec([[1, 3], [2, 5], [1, 4], [3, 8], [2, 7], [3, 5]] as const), k = r.tam(4, 20), N = q * k, kal = N - p * k;
    return { g: `${r.sec(AD)} parasının $\\dfrac{${p}}{${q}}$ kadarını harcadığında geriye **${kal} TL**'si kalıyor. Başlangıçta kaç TL'si vardı?`, d: N,
      y: [[(kal * q) / p, "Kalan parayı harcanan kısım sandın."], [p * k, "Harcanan parayı buldun."], [kal + p * k + k, "Bir parça fazla saydın."], [kal + k, "Yalnızca bir parça ekledin."]],
      c: [`Kalan kısım: $\\dfrac{${q - p}}{${q}}$`, `Bir parça: $${kal} \\div ${q - p} = ${k}$ TL`, `Tamamı: $${q}\\cdot ${k} = ${N}$ TL`], i: ["Kalan para bütünün kaçta kaçı?", "Önce bir parçayı bul."], sn: 60 };
  }),
  sab("TYT.M.2.2", [3, 8], (r) => {
    const f = r.tam(2, 20) * 100, a = r.sec([10, 20, 25, 30, 40, 50]), b = r.sec([10, 20, 25, 30, 40]), s1 = f * (1 + a / 100), s = s1 * (1 - b / 100);
    if (!Number.isInteger(s1) || !Number.isInteger(s) || s === f) return null;
    return { g: `**${f} TL** olan bir ürüne önce **%${a}** zam, sonra zamlı fiyat üzerinden **%${b}** indirim yapılıyor. Son fiyat kaç TL olur?`, d: s,
      y: [[f * (1 + (a - b) / 100), "Yüzdeleri doğrudan birbirinden çıkardın; indirim zamlı fiyattan yapılır."], [s1, "İndirimi uygulamadın."], [f * (1 - b / 100), "Zammı uygulamadın."], [f, "Zam ve indirimin birbirini götürdüğünü düşündün."]],
      c: [`Zamlı fiyat: $${f}\\cdot ${l(1 + a / 100)} = ${l(s1)}$ TL`, `İndirim: $${l(s1)}\\cdot ${l(b / 100)} = ${l(s1 - s)}$ TL`, `Son fiyat: ${n(s)} TL`], i: ["Önce zamlı fiyatı bul.", "İndirim hangi fiyat üzerinden?"], sn: 65, t: "yeni_nesil" };
  }),
  sab("TYT.M.2.2", [2, 6], (r) => {
    const m = r.tam(2, 30) * 20, k = r.sec([10, 15, 20, 25, 30, 40]), s = m * (1 + k / 100);
    if (!Number.isInteger(s)) return null;
    return { g: `Bir tüccar **${m} TL**'ye aldığı ürünü **%${k} kârla** satıyor. Satış fiyatı kaç TL'dir?`, d: s,
      y: [[m + k, "Yüzdeyi TL gibi ekledin."], [(m * k) / 100, "Yalnızca kârı buldun."], [m * (1 - k / 100), "Kâr yerine zarar hesapladın."], [s + 10, "Çarpma işlemini kontrol et."]],
      c: [`Kâr: $${m}\\cdot ${l(k / 100)} = ${l((m * k) / 100)}$ TL`, `Satış: $${m} + ${l((m * k) / 100)} = ${l(s)}$ TL`], i: [`${m}${ek(m, "in")} %${k} kadarını bul.`, "Kârı maliyete ekle."], sn: 45 };
  }),
  sab("TYT.MAT.02.03", [3, 8], (r) => {
    const x = r.tam(2, 10), k = r.sec([2, 3]), c = r.tam(4, 14), a = k * (c + x) - x;
    if (a < c + 18 || a > 55) return null;
    return { g: `Bir baba **${a}**, çocuğu **${c}** yaşındadır. Kaç yıl sonra babanın yaşı çocuğun yaşının **${k} katı** olur?`, d: x,
      y: [[a - k * c, "Babanın da yaşlanacağını hesaba katmadın."], [x + 2, "Denklemi kontrol et."], [a - c, "Yaş farkını yazdın."], [c, "Çocuğun yaşını yazdın."]],
      c: [`$${a} + x = ${k}(${c} + x)$`, `$${a} - ${k * c} = ${k - 1 === 1 ? "" : k - 1}x$`, `$x = ${x}$`], i: ["Geçen yıl ikisinin yaşına da eklenir.", "Denklemi kur: baba = kat × çocuk."], sn: 65 };
  }),
  sab("TYT.MAT.02.04", [3, 8], (r) => {
    const [a, b] = r.sec([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [6, 30], [12, 36], [15, 30], [9, 18], [18, 36], [8, 24], [5, 20]] as const), T = (a * b) / (a + b);
    if (!Number.isInteger(T)) return null;
    const [kim, ne] = r.sec([["iki musluk ayrı ayrı", "havuzu doldurur"], ["iki usta ayrı ayrı", "işi bitirir"], ["iki makine ayrı ayrı", "siparişi tamamlar"]] as const);
    return { g: `Birincisi **${a}**, ikincisi **${b}** saatte olmak üzere ${kim} aynı ${ne}. İkisi **birlikte** çalışırsa kaç saatte tamamlanır?`, d: T,
      y: [[(a + b) / 2, "Sürelerin ortalamasını aldın."], [a + b, "Süreleri topladın."], [b - a, "Sürelerin farkını aldın."], [T + 1, "Kesirleri toplarken hata yaptın."]],
      c: [`1 saatte: $\\dfrac{1}{${a}} + \\dfrac{1}{${b}} = \\dfrac{1}{${T}}$`, `Tamamı ${T} saatte biter`], i: ["1 saatte işin ne kadarı biter?", "Kesirleri topla, sonucu ters çevir."], sn: 65 };
  }),
  sab("TYT.MAT.02.05", [4, 8], (r) => {
    const m = r.sec([40, 50, 60, 80, 100, 120]), p = r.sec([10, 20, 25, 30, 40]), s = r.sec([10, 20, 25, 30, 40, 50, 60]), tuz = (m * p) / 100, y = (tuz / (m + s)) * 100;
    if (!Number.isInteger(y) || !Number.isInteger(tuz)) return null;
    return { g: `Tuz oranı **%${p}** olan **${m} g** tuzlu suya **${s} g** saf su ekleniyor. Yeni karışımın tuz oranı yüzde kaçtır?`, d: y,
      y: [[p, "Su eklenince oran değişir."], [p / 2, "Oranı yarıya böldün."], [tuz, "Tuz miktarını yazdın."], [(tuz / s) * 100, "Tuzu yalnızca eklenen suya oranladın."], [y + 5, "Bölme işlemini kontrol et."]],
      c: [`Tuz: $${m}\\cdot ${l(p / 100)} = ${tuz}$ g (değişmez)`, `Yeni kütle: $${m} + ${s} = ${m + s}$ g`, `$\\dfrac{${tuz}}{${m + s}} = \\%${y}$`], i: ["Su eklenince tuz miktarı değişmez.", "Tuzu yeni toplam kütleye böl."], sn: 70 };
  }),
  sab("TYT.MAT.02.06", [3, 8], (r) => {
    const v1 = r.tam(5, 11) * 10, v2 = r.tam(5, 11) * 10, t = r.tam(2, 6), karsi = r.s() < 0.6;
    if (v1 <= v2) return null;
    const x = (karsi ? v1 + v2 : v1 - v2) * t;
    return { g: karsi ? `Aralarında **${x} km** olan iki araç saatte **${v1} km** ve **${v2} km** hızla aynı anda birbirine doğru hareket ediyor. Kaç saat sonra karşılaşırlar?` : `Saatte **${v2} km** hızla giden bir aracın **${x} km** gerisindeki araç, saatte **${v1} km** hızla onu takip ediyor. Kaç saat sonra yetişir?`, d: t,
      y: [[x / (karsi ? v1 - v2 : v1 + v2), karsi ? "Karşılıklı harekette hızlar toplanır." : "Takipte hızların farkı alınır."], [Math.round(x / v1), "Yalnızca hızlı aracın hızını kullandın."], [Math.round(x / v2), "Yalnızca yavaş aracın hızını kullandın."], [t + 1, "Bölme işlemini kontrol et."]],
      c: [karsi ? `Hızlar toplanır: $${v1} + ${v2} = ${v1 + v2}$` : `Hız farkı: $${v1} - ${v2} = ${v1 - v2}$`, `$${x} \\div ${karsi ? v1 + v2 : v1 - v2} = ${t}$ saat`], i: ["Bir saatte aradaki mesafe kaç km kapanır?", "Mesafeyi bu sayıya böl."], sn: 60 };
  }),
  sab("TYT.MAT.02.08", [3, 8], (r) => {
    const [q, s] = r.sec([[2, 1], [2, -1], [3, 1], [3, -2], [2, 3]] as const), a = r.tam(2, 6), d = [a];
    for (let i = 0; i < 4; i++) d.push((d[i] as number) * q + s);
    const c = d[4] as number, b = d[3] as number;
    if (new Set(d).size < 5) return null;
    return { g: `Aşağıdaki sayı örüntüsünde kural hep aynıdır:\n\n**${d.slice(0, 4).join(" , ")} , ?**\n\nSoru işaretinin yerine hangi sayı gelmelidir?`, d: c,
      y: [[b + (b - (d[2] as number)), "Son farkı tekrar ekledin; fark büyüyor."], [b * q, "Çarptıktan sonraki adımı unuttun."], [b * q - s, "Ekleme-çıkarma işaretini ters aldın."], [b + (d[2] as number), "Son iki terimi topladın."]],
      c: [`Kural: ${q} ile çarp, ${s > 0 ? `${s} ekle` : `${-s} çıkar`}`, `$${b}\\cdot ${q} ${s > 0 ? "+" : "-"} ${Math.abs(s)} = ${c}$`], i: ["Ardışık terimler arasında çarpma var mı?", "Önce çarp, sonra ekle ya da çıkar."], sn: 60, t: "yorum" };
  }),
  // ── Kümeler, mantık, fonksiyon, polinom ──
  sab("TYT.MAT.03.01", [2, 7], (r) => {
    const o = r.tam(3, 9), a = o + r.tam(4, 12), b = o + r.tam(4, 12), h = r.tam(0, 8), N = a + b - o + h;
    return { g: `**${N}** kişilik bir sınıfta **${a}** kişi basketbol, **${b}** kişi voleybol oynuyor. **${o}** kişi ikisini de oynadığına göre **hiçbirini oynamayan** kaç kişi vardır?`, d: h === 0 ? "0" : String(h),
      y: [[String(N - a), "Yalnızca basketbol oynamayanları buldun."], [String(a + b - o), "En az birini oynayanları buldun."], [String(Math.abs(N - a - b)), "İkisini de oynayanları iki kez saydın."], [String(o), "İkisini de oynayanları yazdın."], [String(h + o), "Kesişimi iki kez ekledin."], [String(h + 1), "Toplamayı kontrol et."], [String(h + 2), "Toplamayı kontrol et."]],
      c: [`En az birini oynayan: $${a} + ${b} - ${o} = ${a + b - o}$`, `$${N} - ${a + b - o} = ${h}$`], i: ["Venn şeması çiz.", "Kesişimi bir kez çıkar."], sn: 60 };
  }),
  sab("TYT.MAT.03.02", [2, 6], (r) => {
    const a = r.tam(2, 6), b = r.tam(3, 7);
    if (a === b) return null;
    return { g: `$s(A) = ${a}$ ve $s(A \\times B) = ${a * b}$ olduğuna göre $s(B)$ kaçtır?`, d: b, y: [[a * b - a, "Bölmek yerine çıkardın."], [a * b, "Kartezyen çarpımın eleman sayısını yazdın."], [a, "A'nın eleman sayısını yazdın."], [a * a * b, "Bölmek yerine çarptın."]],
      c: ["$s(A \\times B) = s(A)\\cdot s(B)$", `$${a * b} \\div ${a} = ${b}$`], i: ["Kartezyen çarpımda eleman sayıları çarpılır.", "Bilineni böl."], sn: 35 };
  }),
  sab("TYT.MAT.03.04", [2, 7], (r) => {
    const a = r.tam(2, 6), b = isaretsiz(r, 1, 9), x = r.tam(2, 8), k = a * x + b;
    return { g: `$f(x) = ${pol([[a, "x"], [b, ""]])}$ ve $f(t) = ${k}$ olduğuna göre $t$ kaçtır?`, d: x,
      y: [[a * k + b, `$f(${k})$ değerini hesapladın.`], [k - b, `${a}${ek(a, "e")} bölmeyi unuttun.`], [x + 1, "Denklemi kontrol et."], [(k + b) / a, "Sabit terimin işaretini yanlış aldın."]],
      c: [`$${pol([[a, "t"], [b, ""]])} = ${k}$`, `$${a}t = ${k - b}$`, `$t = ${x}$`], i: [`$f(t)$ ifadesini yazıp ${k}${ek(k, "e")} eşitle.`, "Denklemi çöz."], sn: 50 };
  }),
  sab("TYT.MAT.03.05", [4, 8], (r) => {
    const a = r.tam(2, 5), b = isaretsiz(r, 1, 6), c = r.tam(1, 3), d = isaretsiz(r, 1, 5), x = r.tam(1, 4), f = (t: number) => a * t + b, g = (t: number) => c * t * t + d;
    if (f(g(x)) === g(f(x))) return null;
    return { g: `$f(x) = ${pol([[a, "x"], [b, ""]])}$ ve $g(x) = ${pol([[c, "x^{2}"], [d, ""]])}$ olduğuna göre $(f \\circ g)(${x})$ kaçtır?`, d: f(g(x)), isaretli: true,
      y: [[g(f(x)), "$(g \\circ f)$ hesapladın; önce içteki fonksiyon uygulanır."], [g(x), "Yalnızca $g$'yi uyguladın."], [f(x), "Yalnızca $f$'yi uyguladın."], [f(x) * g(x), "Fonksiyonları çarptın."]],
      c: [`$g(${x}) = ${g(x)}$`, `$f(${g(x)}) = ${f(g(x))}$`], i: ["Önce $g$'yi hesapla.", "Çıkan sonucu $f$'te yerine yaz."], sn: 60 };
  }),
  sab("TYT.MAT.04.01", [3, 7], (r) => {
    const a = r.tam(1, 5), b = isaretsiz(r, 1, 7), c = isaretsiz(r, 1, 9), T = a + b + c;
    return { g: `$P(x) = ${pol([[a, "x^{3}"], [b, "x"], [c, ""]])}$ polinomunun **katsayıları toplamı** kaçtır?`, d: T, isaretli: true,
      y: [[c, "Sabit terimi yazdın ($x = 0$)."], [a + b, "Sabit terimi katmadın."], [-a - b + c, "$P(-1)$'i hesapladın."], [a, "Baş katsayıyı yazdın."], [T + 3, "Üssü de topladın."]],
      c: ["Katsayılar toplamı için $x = 1$ yazılır", `$P(1) = ${a} + (${b}) + (${c}) = ${T}$`], i: ["$x$ yerine hangi sayı yazılırsa yalnızca katsayılar kalır?", "$P(1)$'i hesapla."], sn: 45 };
  }),
  sab(["TYT.MAT.04.02", "AYT.MAT.01.02"], [4, 9], (r) => {
    const a = r.tam(1, 3), b = isaretsiz(r, 1, 6), c = isaretsiz(r, 1, 9), k = isaretsiz(r, 1, 4), P = (x: number) => a * x * x + b * x + c;
    return { g: `$P(x) = ${pol([[a, "x^{2}"], [b, "x"], [c, ""]])}$ polinomunun $${pol([[1, "x"], [-k, ""]])}$ ile bölümünden **kalan** kaçtır?`, d: P(k), isaretli: true,
      y: [[P(-k), "Bölenin kökünü ters işaretle aldın."], [c, "Sabit terimi kalan sandın."], [P(1), "$P(1)$'i hesapladın."], [P(k) + k, "Yerine yazarken hata yaptın."]],
      c: [`$${pol([[1, "x"], [-k, ""]])} = 0$ → $x = ${k}$`, `Kalan: $P(${k}) = ${P(k)}$`], i: ["Kalan teoremi: böleni sıfıra eşitle.", "Bulduğun x'i P(x)'te yerine yaz."], sn: 60 };
  }),
  sab("TYT.MAT.04.03", [3, 8], (r) => {
    const a = isaretsiz(r, 1, 7), b = r.tam(1, 8), S = a + b, P = a * b;
    if (a === b || S === 0) return null;
    return { g: `$${pol([[1, "x^{2}"], [-S, "x"], [P, ""]])} = 0$ denkleminin köklerinin **kareleri toplamı** kaçtır?`, d: a * a + b * b,
      y: [[S * S, "$2x_1x_2$'yi çıkarmayı unuttun."], [S * S + 2 * P, "$2x_1x_2$'yi çıkarmak yerine ekledin."], [S * S - P, "Çarpımı 2 ile çarpmadın."], [Math.abs(S), "Köklerin toplamını yazdın."]],
      c: [`$x_1 + x_2 = ${S}$, $x_1x_2 = ${P}$`, `$x_1^{2} + x_2^{2} = (${S})^{2} - 2\\cdot(${P}) = ${a * a + b * b}$`], i: ["Toplam ve çarpım katsayılardan bulunur.", "$(a+b)^{2} - 2ab$"], sn: 65 };
  }),
  // ── Geometri (LGS + TYT) ──
  sab(["LGS.MAT.09.05", "TYT.GEO.02.01"], [2, 7], (r) => {
    const [p, q, h] = r.sec(UCLU), k = r.tam(1, h > 13 ? 2 : 5), a = p * k, b = q * k, c = h * k, tur = r.s() < 0.5;
    return { g: tur ? `Dik kenarları **${a} cm** ve **${b} cm** olan dik üçgenin **hipotenüsü** kaç cm'dir?` : `**${c} m** uzunluğundaki bir merdiven, alt ucu duvardan **${a} m** uzakta olacak şekilde duvara dayanıyor. Üst ucu yerden kaç metre yüksektedir?`, d: tur ? c : b,
      y: tur ? [[a + b, "Kenarları topladın."], [b - a, "Kenarları çıkardın."], [c + k, "Pisagor bağıntısını kontrol et."], [b + 1, "Karelerin toplamının karekökünü al."]] : [[c - a, "Uzunlukları doğrudan çıkardın."], [c + a, "Uzunlukları topladın."], [b + k, "Pisagor bağıntısını kontrol et."], [b - 1, "Karelerin farkının karekökünü al."]],
      c: tur ? [`$${a}^{2} + ${b}^{2} = ${a * a + b * b}$`, `$\\sqrt{${c * c}} = ${c}$ cm`] : [`$h^{2} = ${c}^{2} - ${a}^{2} = ${b * b}$`, `$h = ${b}$ m`], i: ["Dik üçgende Pisagor bağıntısını kullan.", `${p}-${q}-${h} üçgenini hatırla.`], sn: 55, t: tur ? "islem" : "yeni_nesil" };
  }),
  sab(["LGS.MAT.09.02", "TYT.GEO.03.04"], [3, 7], (r) => {
    const a = r.tam(3, 10), b = r.tam(a + 1, 15), alt = b - a, ust = a + b;
    return { g: `İki kenarı **${a} cm** ve **${b} cm** olan bir üçgenin üçüncü kenarı kaç farklı **tam sayı** değeri alabilir?`, d: ust - alt - 1,
      y: [[ust - alt + 1, "Sınır değerleri de dahil ettin; o zaman üçgen oluşmaz."], [ust - alt, "Sınırlardan birini dahil ettin."], [ust - alt - 2, "Sayarken bir eksik saydın."], [ust - 1, "Yalnızca üst sınıra baktın."]],
      c: [`$${alt} < x < ${ust}$`, `Tam sayılar: ${alt + 1}, …, ${ust - 1} → ${ust - alt - 1} tane`], i: ["Üçüncü kenar farktan büyük, toplamdan küçüktür.", "Sınırlar dahil değildir."], sn: 60 };
  }),
  sab(["LGS.MAT.09.03", "TYT.GEO.03.04"], [2, 5], (r) => {
    const A = r.tam(30, 80), B = r.tam(30, 80), C = 180 - A - B;
    if (new Set([A, B, C]).size < 3 || C < 20 || C === 90) return null;
    const s = ([["a", A], ["b", B], ["c", C]] as Array<[string, number]>).sort((x, y) => y[1] - x[1]).map((x) => x[0]), f = (...x: string[]) => `$${x.join(" > ")}$`, [p, q, t] = s as [string, string, string];
    return { g: `Bir $ABC$ üçgeninde $A$ açısı **${A}°**, $B$ açısı **${B}°**'dir. Kenar uzunluklarının sıralaması hangisidir?`, d: f(p, q, t),
      y: [[f(t, q, p), "Büyük açının karşısında büyük kenar bulunur; ters sıraladın."], [f(p, t, q), "Üçüncü açıyı hesaplamayı kontrol et."], [f(q, p, t), "En büyük açıyı yanlış belirledin."], [f(q, t, p), "Sıralamayı karıştırdın."]],
      c: [`$C = 180 - ${A} - ${B} = ${C}$°`, "Büyük açının karşısındaki kenar daha uzundur", `Sıralama: ${f(p, q, t)}`], i: ["Önce üçüncü açıyı bul.", "Büyük açı ↔ büyük kenar"], sn: 50 };
  }),
  sab(["LGS.MAT.10.01", "LGS.MAT.10.02", "TYT.GEO.03.03"], [3, 7], (r) => {
    const [p, q] = r.sec([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [5, 7]] as const), k = r.tam(3, 9), alan = r.s() < 0.35;
    if (alan) return { g: `Benzer iki üçgenin benzerlik oranı $\\dfrac{${p}}{${q}}$ olarak veriliyor. Küçük üçgenin alanı **${p * p * k} cm²** ise büyük üçgenin **alanı** kaç cm²'dir?`, d: q * q * k,
      y: [[p * q * k, "Alanların oranı, benzerlik oranının karesidir."], [p * p * k + (q - p), "Oranı fark gibi kullandın."], [q * k, "Alanı oranla değil, tek kenarla hesapladın."], [q * q * k + q, "Bölme işlemini kontrol et."]],
      c: [`Alan oranı: $\\dfrac{${p * p}}{${q * q}}$`, `$${p * p * k} \\div ${p * p}\\cdot ${q * q} = ${q * q * k}$ cm²`], i: ["Alanların oranı benzerlik oranının karesidir.", `${p * p} birim = ${p * p * k} cm²`], sn: 65 };
    return { g: `Benzer iki üçgenin benzerlik oranı $\\dfrac{${p}}{${q}}$ olarak veriliyor. Küçük üçgenin çevresi **${p * k * 2} cm** ise büyük üçgenin **çevresi** kaç cm'dir?`, d: q * k * 2,
      y: [[p * k * 2 + (q - p), "Oranı fark gibi kullandın."], [p * k * 2 * q, `${p}${ek(p, "e")} bölmeyi unuttun.`], [p * k * 2 * p, "Yanlış orana göre çarptın."], [k * 2 * (p + q), "İki çevrenin toplamını buldun."]],
      c: ["Çevrelerin oranı benzerlik oranına eşittir", `$${p * k * 2}\\cdot \\dfrac{${q}}{${p}} = ${q * k * 2}$ cm`], i: ["Çevreler de kenarlarla aynı orandadır.", `${p} birim ${p * k * 2} cm ise 1 birim kaç?`], sn: 55 };
  }),
  sab(["LGS.MAT.11.01", "LGS.MAT.11.02", "LGS.MAT.11.03", "AYT.GEO.01.02"], [2, 7], (r, z) => {
    const x = isaretsiz(r, 1, 8), y = isaretsiz(r, 1, 8), a = r.tam(1, 6), b = r.tam(1, 6), eks = r.sec(["x", "y"] as const), P = (u: number, v: number) => `$(${u}, ${v})$`;
    if (Math.abs(x) === Math.abs(y)) return null;
    if (z <= 3) return { g: `$A(${x}, ${y})$ noktasının **${eks} eksenine göre yansıması** hangi noktadır?`, d: eks === "x" ? P(x, -y) : P(-x, y),
      y: [[eks === "x" ? P(-x, y) : P(x, -y), "Diğer eksene göre yansıma aldın."], [P(-x, -y), "İki koordinatın da işaretini değiştirdin."], [P(y, x), "Koordinatların yerini değiştirdin."], [P(x, y), "Noktayı değiştirmedin."]],
      c: [`${eks} eksenine göre yansımada ${eks === "x" ? "y" : "x"} koordinatının işareti değişir`, `Görüntü: ${eks === "x" ? P(x, -y) : P(-x, y)}`], i: ["Ekseni ayna gibi düşün.", "Hangi koordinat değişir?"], sn: 40 };
    const X = x + a, Y = y - b;
    return { g: `$A(${x}, ${y})$ noktası **${a} birim sağa, ${b} birim aşağı** ötelenip ardından **${eks} eksenine göre** yansıtılıyor. Son görüntü hangi noktadır?`, d: eks === "x" ? P(X, -Y) : P(-X, Y),
      y: [[P(X, Y), "Yansımayı uygulamadın."], [eks === "x" ? P(-X, Y) : P(X, -Y), "Diğer eksene göre yansıttın."], [eks === "x" ? P(x - a, -(y + b)) : P(-(x - a), y + b), "Öteleme yönlerini ters aldın."], [P(-X, -Y), "İki koordinatın da işaretini değiştirdin."], [eks === "x" ? P(X, -y) : P(-x, Y), "Ötelemenin bir adımını atladın."]],
      c: [`Öteleme: ${P(X, Y)}`, `${eks} eksenine göre yansıma: ${eks === "x" ? P(X, -Y) : P(-X, Y)}`], i: ["Sağa → x artar, aşağı → y azalır.", "Yansımayı en son yap."], sn: 60 };
  }),
  sab(["LGS.MAT.12.03", "TYT.GEO.06.04", "LGS.MAT.12.02"], [3, 7], (r, z) => {
    const a = r.tam(2, 8), h = r.tam(3, 12);
    if (a === h) return null;
    const alan = z > 4 && r.s() < 0.5;
    if (alan) return { g: `Taban yarıçapı **${a} cm**, yüksekliği **${h} cm** olan dik dairesel silindirin **yüzey alanı** kaç cm²'dir? ($\\pi = 3$)`, d: 6 * a * (a + h),
      y: [[6 * a * h, "Tabanları eklemedin."], [6 * a * h + 3 * a * a, "Yalnızca bir tabanı ekledin."], [3 * a * a * h, "Hacmi hesapladın."], [6 * a * a, "Yalnızca tabanları hesapladın."]],
      c: [`Yanal alan: $2\\pi rh = ${6 * a * h}$`, `İki taban: $2\\pi r^{2} = ${6 * a * a}$`, `Toplam ${6 * a * (a + h)} cm²`], i: ["Yanal yüzey açılınca dikdörtgen olur.", "İki daireyi ekle."], sn: 75 };
    return { g: `Taban yarıçapı **${a} cm**, yüksekliği **${h} cm** olan dik dairesel silindirin **hacmi** kaç cm³'tür? ($\\pi = 3$)`, d: 3 * a * a * h,
      y: [[3 * a * h, "Yarıçapın karesini almadın."], [6 * a * h, "Yanal alanı hesapladın."], [6 * a * a * h, "Sonucu 2 ile çarptın."], [a * a * h, "$\\pi$ ile çarpmadın."]],
      c: [`Taban alanı: $3\\cdot ${a}^{2} = ${3 * a * a}$`, `$${3 * a * a}\\cdot ${h} = ${3 * a * a * h}$ cm³`], i: ["Hacim = taban alanı × yükseklik", "$\\pi r^{2}h$"], sn: 55 };
  }),
  sab("LGS.MAT.12.01", [2, 5], (r) => {
    const m = r.sec([3, 4, 5, 6, 8]), ad = { 3: "üçgen", 4: "dörtgen", 5: "beşgen", 6: "altıgen", 8: "sekizgen" }[m] as string, tur = r.sec(["ayrıt", "köşe", "yüz"] as const), D = { ayrıt: 3 * m, köşe: 2 * m, yüz: m + 2 };
    return { g: `Tabanı **${ad}** olan bir dik prizmanın toplam **${tur}** sayısı kaçtır?`, d: D[tur],
      y: [...(["ayrıt", "köşe", "yüz"] as const).filter((x) => x !== tur).map((x): [number, string] => [D[x], `Bu, ${x} sayısıdır.`]), [m, "Yalnızca tabanın kenar sayısını yazdın."], [2 * m + 2, "Bir adımı eksik saydın."]],
      c: [`${m} kenarlı taban: ayrıt $3\\cdot ${m}$, köşe $2\\cdot ${m}$, yüz $${m} + 2$`, `${tur[0]?.toUpperCase()}${tur.slice(1)} sayısı: ${D[tur]}`], i: ["İki taban ve yan yüzleri düşün.", "Alt taban, üst taban ve yan kısımları ayrı say."], sn: 40 };
  }),
  sab("TYT.GEO.01.01", [2, 6], (r) => {
    const a = r.tam(35, 80), b = r.tam(20, 70);
    return { g: `$d_1 \\parallel d_2$ olmak üzere, iki paralel doğru arasındaki kırılma noktasında açının üst doğruyla yaptığı iç ters açı **${a}°**, alt doğruyla yaptığı iç ters açı **${b}°**'dir. Kırılma noktasındaki açı kaç derecedir?`, d: a + b,
      y: [[Math.abs(a - b), "Açıları çıkardın."], [180 - a - b, "180'den çıkardın; burada açılar toplanır."], [360 - a - b, "Geniş açıyı buldun."], [180 - a, "Yalnızca bir açının bütünlerini aldın."]],
      c: ["Kırılma noktasından doğrulara paralel çiz", `Açı iki iç ters açının toplamıdır: $${a} + ${b} = ${a + b}$°`], i: ["Kırılma noktasından paralel bir doğru çiz (M kuralı).", "İç ters açılar eşittir."], sn: 50 };
  }),
  sab(["TYT.GEO.01.02", "TYT.GEO.02.03"], [2, 7], (r, z) => {
    if (z > 4) { const t = r.tam(20, 70) * 2, b = (180 - t) / 2; return { g: `$|AB| = |AC|$ olan $ABC$ üçgeninde tepe açısı **${t}°**'dir. $C$ köşesindeki **dış açı** kaç derecedir?`, d: 180 - b,
      y: [[b, "Taban (iç) açısını buldun."], [180 - t, "Tepe açısının bütünlerini aldın."], [t, "Tepe açısını yazdın."], [90 + t, "Dış açı uzak iki iç açının toplamıdır."]],
      c: [`Taban açıları: $(180 - ${t}) \\div 2 = ${b}$°`, `Dış açı: $180 - ${b} = ${180 - b}$°`], i: ["İkizkenar üçgende taban açıları eşittir.", "Dış açı iç açının bütünleridir."], sn: 55 }; }
    const a = r.tam(35, 85), b = r.tam(35, 85);
    if (a === b || a + b >= 160) return null;
    return { g: `Bir üçgenin iki iç açısı **${a}°** ve **${b}°**'dir. Üçüncü köşedeki **dış açı** kaç derecedir?`, d: a + b, y: [[180 - a - b, "Üçüncü iç açıyı buldun."], [180 - a, "Yanlış köşenin dış açısını aldın."], [180 - b, "Yanlış köşenin dış açısını aldın."], [360 - a - b, "Dış açılar toplamını yanlış kullandın."]],
      c: ["Bir dış açı, kendisine komşu olmayan iki iç açının toplamıdır", `$${a} + ${b} = ${a + b}$°`], i: ["Üçüncü iç açıyı bulabilirsin.", "Dış açı = 180 − iç açı"], sn: 40 };
  }),
  sab("TYT.GEO.02.02", [3, 7], (r) => {
    const a = r.tam(2, 12), tur = r.s() < 0.5;
    if (tur) return { g: `30°-60°-90° üçgeninde 30°'nin karşısındaki kenar **${a} cm** ise 60°'nin karşısındaki kenar kaç cm'dir?`, d: `$${a}\\sqrt{3}$`, y: [[n(2 * a), "Hipotenüsü buldun."], [`$${a}\\sqrt{2}$`, "45°-45°-90° üçgeninin oranını kullandın."], [`$${2 * a}\\sqrt{3}$`, "Hipotenüsü $\\sqrt{3}$ ile çarptın."], [n(a), "30°'nin karşısındaki kenarı yazdın."]],
      c: ["Oranlar: 30° → $a$, 60° → $a\\sqrt{3}$, 90° → $2a$", `$a = ${a}$ → $${a}\\sqrt{3}$ cm`], i: ["Özel üçgenin kenar oranlarını hatırla.", "60°'nin karşısı $a\\sqrt{3}$"], sn: 45 };
    return { g: `Bir kenarı **${a} cm** olan karenin **köşegeni** kaç cm'dir?`, d: `$${a}\\sqrt{2}$`, y: [[n(2 * a), "Kenarı 2 ile çarptın."], [`$${a}\\sqrt{3}$`, "30°-60°-90° oranını kullandın."], [n(a * a), "Alanı hesapladın."], [`$${2 * a}\\sqrt{2}$`, "Kenarı iki kat aldın."]],
      c: ["Köşegen kareyi iki tane 45°-45°-90° üçgenine böler", `Hipotenüs $a\\sqrt{2} = ${a}\\sqrt{2}$ cm`], i: ["Köşegen ile iki kenar dik üçgen oluşturur.", "45°-45°-90° oranı: $1 : 1 : \\sqrt{2}$"], sn: 40 };
  }),
  sab("TYT.GEO.02.04", [3, 7], (r) => {
    const [p, q, h] = r.sec(UCLU), f = r.sec(["sin", "cos", "tan"] as const), D = { sin: kesir(p, h), cos: kesir(q, h), tan: kesir(p, q) }, N_ = { sin: "karşı / hipotenüs", cos: "komşu / hipotenüs", tan: "karşı / komşu" };
    return { g: `Bir dik üçgende $\\alpha$ dar açısının **karşı dik kenarı ${p}**, **komşu dik kenarı ${q}** birimdir. $\\${f}\\alpha$ kaçtır?`, d: D[f],
      y: [...(["sin", "cos", "tan"] as const).filter((x) => x !== f).map((x): [string, string] => [D[x], `Bu, $\\${x}\\alpha$ değeridir (${N_[x]}).`]), [kesir(q, p), "Bu, $\\cot\\alpha$ değeridir."], [kesir(h, p), "Oranı ters çevirdin."]],
      c: [`Hipotenüs: $\\sqrt{${p * p} + ${q * q}} = ${h}$`, `$\\${f}\\alpha$ = ${N_[f]} = ${D[f]}`], i: ["Önce hipotenüsü bul.", N_[f]], sn: 45 };
  }),
  sab(["TYT.GEO.03.01"], [4, 8], (r) => {
    const [p, q] = r.sec([[2, 3], [3, 4], [3, 5], [4, 5], [1, 2]] as const), k = r.tam(2, 6), m = r.tam(2, 5);
    return { g: `$ABC$ üçgeninde $[AD]$ iç açıortaydır. $|AB| = ${p * k}$, $|AC| = ${q * k}$ ve $|BD| = ${p * m}$ birim olduğuna göre $|DC|$ kaç birimdir?`, d: q * m,
      y: [[p * m, "Açıortay kenarı ortadan bölmez; oranla böler."], [q * k - p * m, "Uzunlukları çıkardın."], [(p + q) * m, "$|BC|$ uzunluğunu buldun."], [q * m + (q - p), "Oranı kontrol et."]],
      c: ["Açıortay teoremi: $\\dfrac{|AB|}{|AC|} = \\dfrac{|BD|}{|DC|}$", `$\\dfrac{${p * k}}{${q * k}} = \\dfrac{${p * m}}{|DC|}$`, `$|DC| = ${q * m}$`], i: ["Açıortay karşı kenarı komşu kenarlar oranında böler.", "Oranı sadeleştir."], sn: 55 };
  }),
  sab("TYT.GEO.03.02", [3, 7], (r) => {
    const k = r.tam(2, 12), tur = r.s() < 0.5;
    return { g: tur ? `$ABC$ üçgeninin ağırlık merkezi $G$, $[AD]$ kenarortaydır. $|AD| = ${3 * k}$ cm ise $|AG|$ kaç cm'dir?` : `$ABC$ üçgeninin ağırlık merkezi $G$, $[AD]$ kenarortaydır. $|GD| = ${k}$ cm ise $|AD|$ kaç cm'dir?`, d: tur ? 2 * k : 3 * k,
      y: tur ? [[k, "$|GD|$ uzunluğunu buldun."], [1.5 * k, "Kenarortayı ikiye böldün."], [3 * k, "Tüm kenarortayı yazdın."], [2 * k + 1, "2:1 oranını kontrol et."]] : [[2 * k, "$|AG|$ uzunluğunu buldun."], [4 * k, "Oranı 3:1 aldın."], [k, "$|GD|$ uzunluğunu yazdın."], [3 * k + 1, "2:1 oranını kontrol et."]],
      c: ["Ağırlık merkezi kenarortayı köşeden itibaren 2:1 oranında böler", tur ? `$|AG| = \\dfrac{2}{3}\\cdot ${3 * k} = ${2 * k}$ cm` : `$|AD| = 3\\cdot ${k} = ${3 * k}$ cm`], i: ["G, kenarortayı 2'ye 1 böler.", "Uzun parça köşe tarafındadır."], sn: 45 };
  }),
  sab("TYT.GEO.03.05", [2, 6], (r) => {
    const a = r.tam(4, 16), h = r.tam(3, 12);
    if ((a * h) % 2) return null;
    return { g: `Tabanı **${a} cm**, bu tabana ait yüksekliği **${h} cm** olan üçgenin alanı kaç cm²'dir?`, d: (a * h) / 2, y: [[a * h, "2'ye bölmeyi unuttun."], [a + h, "Uzunlukları topladın."], [(a + h) / 2, "Çarpmak yerine topladın."], [(a * h) / 4, "İki kez 2'ye böldün."]],
      c: ["Alan = taban × yükseklik / 2", `$${a}\\cdot ${h} \\div 2 = ${(a * h) / 2}$ cm²`], i: ["Üçgen, aynı ölçülü paralelkenarın yarısıdır.", "Çarp ve 2'ye böl."], sn: 35 };
  }),
  sab("TYT.GEO.04.01", [2, 7], (r) => {
    const k = r.sec([5, 6, 8, 9, 10, 12, 15, 18, 20]), tur = r.tam(0, 2);
    if (tur === 0) return { g: `Bir iç açısı **${180 - 360 / k}°** olan düzgün çokgen kaç kenarlıdır?`, d: k, y: [[360 / k, "Dış açıyı yazdın."], [k - 2, "Üçgen sayısını buldun."], [k + 1, "Bölmeyi kontrol et."], [k / 2, "360 yerine 180 kullandın."]], c: [`Dış açı: $180 - ${180 - 360 / k} = ${360 / k}$°`, `$360 \\div ${360 / k} = ${k}$ kenar`], i: ["Önce dış açıyı bul.", "Dış açılar toplamı 360°'dir."], sn: 50 };
    if (tur === 1) return { g: `**${k}** kenarlı bir çokgenin **köşegen sayısı** kaçtır?`, d: (k * (k - 3)) / 2, y: [[k * (k - 3), "2'ye bölmeyi unuttun."], [(k * (k - 1)) / 2, "Kenarları da saydın."], [k - 3, "Yalnızca bir köşeden çizilenleri buldun."], [(k * (k - 2)) / 2, "Formülde 3 yerine 2 kullandın."]], c: ["Köşegen sayısı: $\\dfrac{n(n-3)}{2}$", `$\\dfrac{${k}\\cdot ${k - 3}}{2} = ${(k * (k - 3)) / 2}$`], i: ["Bir köşeden kaç köşegen çizilir?", "Her köşegen iki kez sayılır."], sn: 45 };
    return { g: `**${k}** kenarlı bir çokgenin **iç açıları toplamı** kaç derecedir?`, d: (k - 2) * 180, y: [[k * 180, "2 çıkarmayı unuttun."], [360, "Dış açılar toplamını yazdın."], [(k - 1) * 180, "1 çıkardın; 2 çıkarılmalı."], [(k - 3) * 180, "3 çıkardın; 2 çıkarılmalı."]], c: ["$(n - 2)\\cdot 180$", `$${k - 2}\\cdot 180 = ${(k - 2) * 180}$°`], i: ["Çokgeni üçgenlere ayır.", "Üçgen sayısı kenar sayısından 2 azdır."], sn: 40 };
  }),
  sab("TYT.GEO.04.03", [3, 7], (r) => {
    const [p, q, h] = r.sec(UCLU.slice(0, 2)), k = r.tam(1, 3);
    return { g: `Köşegen uzunlukları **${2 * p * k} cm** ve **${2 * q * k} cm** olan **eşkenar dörtgenin çevresi** kaç cm'dir?`, d: 4 * h * k, y: [[2 * p * q * k * k, "Alanı hesapladın."], [h * k, "Yalnızca bir kenarı buldun."], [2 * (p + q) * k * 2, "Köşegenleri kenar gibi kullandın."], [2 * h * k, "İki kenarı hesapladın."]],
      c: ["Köşegenler dik kesişir ve birbirini ortalar", `Kenar: $\\sqrt{${kare(p * k)} + ${kare(q * k)}} = ${h * k}$ cm`, `Çevre: $4\\cdot ${h * k} = ${4 * h * k}$ cm`], i: ["Köşegenlerin yarıları dik üçgen oluşturur.", "Kenarı Pisagor'la bul."], sn: 65 };
  }),
  sab("TYT.GEO.04.04", [3, 6], (r) => {
    const a = r.tam(3, 10), b = a + r.tam(1, 6) * 2, h = r.tam(2, 6) * 2, tur = r.s() < 0.5, O = (a + b) / 2;
    return tur ? { g: `Paralel kenarları **${a} cm** ve **${b} cm** olan yamuğun **orta tabanı** kaç cm'dir?`, d: O, y: [[a + b, "2'ye bölmeyi unuttun."], [(b - a) / 2, "Farkın yarısını aldın."], [b - a, "Tabanların farkını aldın."], [O + 1, "Toplamı kontrol et."]], c: [`$(${a} + ${b}) \\div 2 = ${O}$ cm`], i: ["Orta taban, tabanların ortalamasıdır."], sn: 30 }
      : { g: `Paralel kenarları **${a} cm** ve **${b} cm**, yüksekliği **${h} cm** olan yamuğun **alanı** kaç cm²'dir?`, d: O * h, y: [[(a + b) * h, "2'ye bölmeyi unuttun."], [a * h, "Yalnızca kısa tabanı kullandın."], [b * h, "Yalnızca uzun tabanı kullandın."], [(a * b * h) / 2, "Tabanları toplamak yerine çarptın."]], c: [`$\\dfrac{(${a} + ${b})\\cdot ${h}}{2} = ${O * h}$ cm²`], i: ["Orta tabanı bul, yükseklikle çarp.", "Alan = (alt + üst) × yükseklik / 2"], sn: 45 };
  }),
  sab(["TYT.GEO.05.01", "AYT.GEO.02.01"], [3, 7], (r) => {
    const a = r.tam(20, 80), tur = r.s() < 0.5;
    return { g: tur ? `Bir çemberde aynı yayı gören **çevre açı ${a}°** ise **merkez açı** kaç derecedir?` : `Bir çemberde ölçüsü **${2 * a}°** olan yayı gören **çevre açı** kaç derecedir?`, d: tur ? 2 * a : a, y: tur ? [[a, "Merkez açı ile çevre açıyı eşit aldın."], [a / 2, "Yarısını aldın; iki katı olmalı."], [180 - a, "Bütünlerini aldın."], [180 - 2 * a, "İkizkenar üçgenin taban açılarını karıştırdın."]] : [[2 * a, "Merkez açıyı yazdın."], [4 * a, "İki katını aldın; yarısı olmalı."], [180 - 2 * a, "Bütünlerini aldın."], [180 - a, "Bütünlerini aldın."]],
      c: ["Merkez açı gördüğü yaya eşittir; çevre açı yayın yarısıdır", tur ? `$2\\cdot ${a} = ${2 * a}$°` : `$${2 * a} \\div 2 = ${a}$°`], i: ["Çevre açı ile yay arasındaki ilişkiyi hatırla.", "Merkez açı = 2 × çevre açı"], sn: 35 };
  }),
  sab("TYT.GEO.05.02", [3, 7], (r) => {
    const R = r.sec([4, 6, 8, 10, 12]), a = r.sec([30, 45, 60, 90, 120, 180]), A = (3 * R * R * a) / 360;
    if (!Number.isInteger(A)) return null;
    return { g: `Yarıçapı **${R} cm** olan dairede merkez açısı **${a}°** olan daire diliminin **alanı** kaç cm²'dir? ($\\pi = 3$)`, d: A, y: [[3 * R * R, "Tüm dairenin alanını buldun."], [(6 * R * a) / 360, "Alan yerine yay uzunluğunu buldun."], [(3 * R * R * a) / 180, "360 yerine 180'e böldün."], [A / 2, "Bir kez fazla 2'ye böldün."]],
      c: [`Tüm daire: $3\\cdot ${R}^{2} = ${3 * R * R}$`, `$${3 * R * R}\\cdot \\dfrac{${a}}{360} = ${A}$ cm²`], i: ["Dilim, dairenin kaçta kaçı?", `${a} / 360 oranını kullan.`], sn: 50 };
  }),
  sab("TYT.GEO.06.01", [2, 6], (r) => {
    const [p, q, h] = r.sec(UCLU.slice(0, 2)), k = r.tam(1, 2), x = r.tam(-5, 5), y = r.tam(-5, 5), sx = r.sec([1, -1]), sy = r.sec([1, -1]);
    return { g: `$A(${x}, ${y})$ ile $B(${x + sx * p * k}, ${y + sy * q * k})$ noktaları arasındaki uzaklık kaç birimdir?`, d: h * k, y: [[(p + q) * k, "Farkları topladın; Pisagor kullanmalısın."], [q * k, "Yalnızca dikey farkı aldın."], [(q - p) * k, "Farkları birbirinden çıkardın."], [p * k, "Yalnızca yatay farkı aldın."]],
      c: [`Yatay fark ${p * k}, dikey fark ${q * k}`, `$\\sqrt{${kare(p * k)} + ${kare(q * k)}} = ${h * k}$`], i: ["Koordinat farklarını bul.", "Uzaklık = farkların kareleri toplamının karekökü"], sn: 45 };
  }),
  sab(["TYT.GEO.06.03", "AYT.GEO.03.02"], [2, 7], (r, z) => {
    const a = r.tam(2, 8), b = r.tam(2, 8), c = r.tam(3, 10);
    if (z > 4) { const h = r.tam(1, 5) * 3; return { g: `Tabanı bir kenarı **${a} cm** olan kare, yüksekliği **${h} cm** olan **kare piramidin hacmi** kaç cm³'tür?`, d: (a * a * h) / 3, y: [[a * a * h, "3'e bölmeyi unuttun (prizma hacmi)."], [(a * a * h) / 2, "3 yerine 2'ye böldün."], [(4 * a * h) / 3, "Taban alanı yerine çevre kullandın."], [a * h, "Taban alanını hesaplamadın."]], c: [`Taban alanı: $${a}^{2} = ${a * a}$`, `$${a * a}\\cdot ${h} \\div 3 = ${(a * a * h) / 3}$ cm³`], i: ["Piramit, aynı taban ve yükseklikteki prizmanın üçte biridir.", "Taban alanını bul."], sn: 50 }; }
    if (a === b) return null;
    return { g: `Ayrıtları **${a} cm**, **${b} cm** ve **${c} cm** olan dikdörtgenler prizmasının **yüzey alanı** kaç cm²'dir?`, d: 2 * (a * b + b * c + a * c), y: [[a * b * c, "Hacmi hesapladın."], [a * b + b * c + a * c, "2 ile çarpmayı unuttun."], [4 * (a + b + c), "Ayrıtların toplamını buldun."], [2 * (a + b) * c, "Yalnızca yan yüzleri hesapladın."]],
      c: [`Üç farklı yüz: ${a * b}, ${b * c}, ${a * c}`, `$2\\cdot(${a * b} + ${b * c} + ${a * c}) = ${2 * (a * b + b * c + a * c)}$ cm²`], i: ["Prizmanın 6 yüzü ikişer ikişer eştir.", "Üç farklı yüzün alanını bul."], sn: 60 };
  }),
];

/** AYT matematik ve geometri */
export const AYT_MATEMATIK: Sablon[] = [
  sab("AYT.MAT.01.03", [3, 7], (r) => {
    const a = r.tam(-6, 2), k = r.tam(3, 9), b = a + k;
    if (a + b === 0) return null;
    return { g: `$${pol([[1, "x^{2}"], [-(a + b), "x"], [a * b, ""]])} < 0$ eşitsizliğini sağlayan kaç farklı **tam sayı** vardır?`, d: k - 1, y: [[k + 1, "Kökleri de dahil ettin; eşitsizlik kesin (<)."], [k, "Köklerden birini dahil ettin."], [k - 2, "Sayarken bir eksik saydın."], [2 * k, "Köklerin farkını 2 ile çarptın."]],
      c: [`Kökler: ${a} ve ${b}`, `İfade kökler arasında negatiftir: $${a} < x < ${b}$`, `${k - 1} tam sayı`], i: ["Önce kökleri bul.", "Baş katsayı pozitifse kökler arasında negatif olur."], sn: 65 };
  }),
  sab("AYT.MAT.02.01", [3, 8], (r) => {
    const h = isaretsiz(r, 1, 5), k = isaretsiz(r, 1, 9), a = r.sec([1, 2, -1, -2]), b = -2 * a * h, c = a * h * h + k;
    return { g: `$f(x) = ${pol([[a, "x^{2}"], [b, "x"], [c, ""]])}$ fonksiyonunun alabileceği **en ${a > 0 ? "küçük" : "büyük"}** değer kaçtır?`, d: k, isaretli: true, y: [[h, "Tepe noktasının x koordinatını yazdın."], [c, "$f(0)$ değerini yazdın."], [-h, "Tepe noktasının x'ini ters işaretle aldın."], [-k, "İşaret hatası yaptın."]],
      c: [`Tepe noktası: $x = -\\dfrac{b}{2a} = ${h}$`, `$f(${h}) = ${k}$`], i: ["Tepe noktasının x koordinatını bul.", "Bu değeri fonksiyonda yerine yaz."], sn: 65 };
  }),
  sab("AYT.MAT.02.02", [5, 9], (r) => {
    const t = isaretsiz(r, 1, 5), m = 2 * t, c = -t * t;
    return { g: `$y = ${pol([[1, "x^{2}"]])}$ parabolü ile $y = ${pol([[m, "x"], [1, "n"]])}$ doğrusu **teğet** olduğuna göre $n$ kaçtır?`, d: c, isaretli: true, y: [[-c, "Diskriminantta işaret hatası yaptın."], [-(m * m), "4'e bölmeyi unuttun."], [t, "Teğet noktasının x'ini yazdın."], [m, "Doğrunun eğimini yazdın."]],
      c: [`$${pol([[1, "x^{2}"], [-m, "x"]])} - n = 0$`, `$\\Delta = ${m * m} + 4n = 0$`, `$n = ${c}$`], i: ["Denklemleri eşitle.", "Teğetlik için $\\Delta = 0$"], sn: 75 };
  }),
  sab("AYT.MAT.03.01", [2, 5], (r) => {
    const d = r.sec([30, 45, 60, 90, 120, 135, 150, 210, 240, 270, 300]), e = ebob(d, 180), f = (p: number, q: number) => { const g = ebob(p, q); const a = p / g, b = q / g; return `$${b === 1 ? `${a === 1 ? "" : a}\\pi` : `\\dfrac{${a === 1 ? "" : a}\\pi}{${b}}`}$`; };
    return { g: `**${d}°**'lik açının **radyan** cinsinden değeri hangisidir?`, d: f(d, 180), y: [[f(d, 360), "360'a böldün; $180° = \\pi$ radyandır."], [f(180, d), "Oranı ters çevirdin."], [f(d, 90), "90'a böldün."], [f(d + 30, 180), "Bölmeyi kontrol et."], [f(d + 60, 180), "Bölmeyi kontrol et."]],
      c: ["$180° = \\pi$ radyan", `$\\dfrac{${d}\\pi}{180}$ = ${f(d / e, 180 / e)}`], i: ["$180°$ kaç radyandır?", "Orantı kur."], sn: 35 };
  }),
  sab("AYT.MAT.03.03", [4, 8], (r) => {
    const a = r.tam(2, 9), b = r.tam(3, 10), aci = r.sec([60, 120]), c2 = a * a + b * b + (aci === 60 ? -1 : 1) * a * b;
    if (a === b) return null;
    return { g: `İki kenarı **${a}** ve **${b}** birim, aralarındaki açı **${aci}°** olan üçgenin üçüncü kenarının **karesi** kaçtır?`, d: c2, y: [[a * a + b * b, "Açıyı 90° gibi düşündün (Pisagor)."], [a * a + b * b + (aci === 60 ? 1 : -1) * a * b, `$\\cos ${aci}°$ işaretini yanlış aldın.`], [a * a + b * b - 2 * a * b, "Kosinüsü hesaba katmadın."], [a * b, "Kenarları çarptın."]],
      c: ["$c^{2} = a^{2} + b^{2} - 2ab\\cos C$", `$\\cos ${aci}° = ${aci === 60 ? "" : "-"}\\dfrac{1}{2}$`, `$${a * a} + ${b * b} ${aci === 60 ? "-" : "+"} ${a * b} = ${c2}$`], i: ["Kosinüs teoremini yaz.", `$\\cos ${aci}°$ kaçtır?`], sn: 65 };
  }),
  sab("AYT.MAT.03.04", [4, 8], (r) => {
    const [p, q, h] = r.sec(UCLU), s = r.s() < 0.5;
    return { g: `$\\alpha$ dar açı ve $\\sin\\alpha = \\dfrac{${p}}{${h}}$ olduğuna göre $${s ? "\\sin" : "\\cos"} 2\\alpha$ kaçtır?`, d: s ? kesir(2 * p * q, h * h) : kesir(q * q - p * p, h * h),
      y: [[kesir(2 * p, h), "Açı iki katına çıkınca değer iki katı olmaz."], [s ? kesir(p * q, h * h) : kesir(p * p - q * q, h * h), s ? "2 ile çarpmayı unuttun." : "$\\cos^{2}\\alpha - \\sin^{2}\\alpha$ sırasını ters aldın."], [s ? kesir(q * q - p * p, h * h) : kesir(2 * p * q, h * h), s ? "$\\cos 2\\alpha$'yı hesapladın." : "$\\sin 2\\alpha$'yı hesapladın."], [kesir(q, h), "$\\cos\\alpha$'yı yazdın."], [kesir(p * p, h * h), "Yalnızca karesini aldın."]],
      c: [`$\\cos\\alpha = \\dfrac{${q}}{${h}}$`, s ? "$\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha$" : "$\\cos 2\\alpha = \\cos^{2}\\alpha - \\sin^{2}\\alpha$", `Sonuç: ${s ? kesir(2 * p * q, h * h) : kesir(q * q - p * p, h * h)}`], i: ["Önce diğer trigonometrik değeri bul.", "İki kat açı formülünü yaz."], sn: 70 };
  }),
  sab("AYT.MAT.04.02", [3, 7], (r) => {
    const t = r.sec([2, 3, 5]), a = r.tam(2, t === 2 ? 5 : 3), b = r.tam(1, 2), c = r.tam(1, 3);
    if (a === b) return null;
    return { g: `$\\log_{${t}} ${t ** a} + \\log_{${t}} ${t ** b} \\cdot ${c + 1}$ işleminin sonucu kaçtır?`, d: a + b * (c + 1), y: [[(a + b) * (c + 1), "Önce çarpma yapılmalıydı."], [a + b, "Çarpımı hesaba katmadın."], [a * b * (c + 1), "Toplamak yerine çarptın."], [a + b * (c + 1) + 1, "Üsleri kontrol et."]],
      c: [`$\\log_{${t}} ${t ** a} = ${a}$, $\\log_{${t}} ${t ** b} = ${b}$`, `$${a} + ${b}\\cdot ${c + 1} = ${a + b * (c + 1)}$`], i: [`${t ** a}, ${t}${ek(t, "in")} kaçıncı kuvveti?`, "İşlem önceliğine dikkat et."], sn: 50 };
  }),
  sab(["AYT.MAT.04.03", "AYT.MAT.04.01"], [3, 8], (r) => {
    const t = r.sec([2, 3, 5]), k = r.tam(2, 4), a = r.tam(1, 6), log = r.s() < 0.5;
    if (log) return { g: `$\\log_{${t}}(x - ${a}) = ${k}$ denklemini sağlayan $x$ kaçtır?`, d: t ** k + a, y: [[t ** k - a, "Sabit terimin işaretini yanlış aldın."], [t ** k, "Sabit terimi eklemedin."], [t * k + a, "Üs almak yerine çarptın."], [k ** t + a, "Taban ile üssü karıştırdın."]], c: [`$x - ${a} = ${t}^{${k}} = ${t ** k}$`, `$x = ${t ** k + a}$`], i: ["Logaritmayı üslü ifadeye çevir.", "$\\log_a b = c \\Rightarrow b = a^{c}$"], sn: 50 };
    return { g: `$${t}^{x - ${a}} = ${t ** k}$ denklemini sağlayan $x$ kaçtır?`, d: k + a, y: [[k - a, "Sabit terimin işaretini yanlış aldın."], [k, "Sabit terimi eklemedin."], [k * a, "Toplamak yerine çarptın."], [t ** k + a, "Üssü bulmadan topladın."]], c: [`$${t ** k} = ${t}^{${k}}$`, `$x - ${a} = ${k}$ → $x = ${k + a}$`], i: ["İki tarafı aynı tabanda yaz.", "Tabanlar eşitse üsler de eşittir."], sn: 40 };
  }),
  sab(["AYT.MAT.05.02", "AYT.MAT.05.01"], [3, 8], (r) => {
    const a = r.tam(1, 9), d = r.tam(2, 7), m = r.tam(8, 20), ar = r.s() < 0.6, q = r.sec([2, 3]);
    if (ar) return { g: `İlk terimi **${a}**, ortak farkı **${d}** olan aritmetik dizinin **ilk ${m} teriminin toplamı** kaçtır?`, d: (m * (2 * a + (m - 1) * d)) / 2, y: [[a + (m - 1) * d, `${m}. terimi buldun.`], [(m * (2 * a + m * d)) / 2, "$(n-1)$ yerine $n$ kullandın."], [m * (2 * a + (m - 1) * d), "2'ye bölmeyi unuttun."], [m * a + d, "Ortak farkı yalnızca bir kez ekledin."]],
      c: [`$a_{${m}} = ${a} + ${m - 1}\\cdot ${d} = ${a + (m - 1) * d}$`, `$S = \\dfrac{${m}(${a} + ${a + (m - 1) * d})}{2} = ${(m * (2 * a + (m - 1) * d)) / 2}$`], i: ["Önce son terimi bul.", "(ilk + son) × adet / 2"], sn: 65 };
    const k = r.tam(4, 6);
    return { g: `İlk terimi **${a}**, ortak çarpanı **${q}** olan geometrik dizinin **${k}. terimi** kaçtır?`, d: a * q ** (k - 1), y: [[a * q ** k, "Üssü $n - 1$ yerine $n$ aldın."], [a + (k - 1) * q, "Aritmetik dizi gibi hesapladın."], [a * q * (k - 1), "Üs almak yerine çarptın."], [a * q ** (k - 2), "Üssü bir eksik aldın."]], c: ["$a_n = a_1\\cdot r^{n-1}$", `$${a}\\cdot ${q}^{${k - 1}} = ${a * q ** (k - 1)}$`], i: ["Her terim öncekinin kaç katı?", "Üs, terim sırasından 1 eksiktir."], sn: 50 };
  }),
  sab(["AYT.MAT.06.02", "AYT.MAT.06.01"], [3, 7], (r) => {
    const a = isaretsiz(r, 1, 9), b = isaretsiz(r, 1, 9);
    if (a === b || a + b === 0) return null;
    return { g: `$\\displaystyle\\lim_{x \\to ${a}} \\dfrac{${pol([[1, "x^{2}"], [-(a + b), "x"], [a * b, ""]])}}{${pol([[1, "x"], [-a, ""]])}}$ limitinin değeri kaçtır?`, d: a - b, isaretli: true, y: [[a + b, "Sadeleşen çarpanın işaretini yanlış aldın."], [0, "Payın limitini sonuç sandın; $\\frac{0}{0}$ belirsizliği var."], [b - a, "İşaret hatası yaptın."], [a, "x'in yaklaştığı değeri yazdın."]],
      c: ["Yerine yazınca $\\dfrac{0}{0}$ belirsizliği oluşur", `Pay: $(${pol([[1, "x"], [-a, ""]])})(${pol([[1, "x"], [-b, ""]])})$`, `Sadeleştir: $${a} - (${b}) = ${a - b}$`], i: ["Önce yerine yazmayı dene.", "Payı çarpanlarına ayır."], sn: 60 };
  }),
  sab("AYT.MAT.06.03", [4, 8], (r) => {
    const a = r.tam(2, 6), c = r.tam(1, 4), m = r.tam(2, 6), k = m * c - a;
    if (k === 0) return null;
    return { g: `$f(x) = \\begin{cases} x + k, & x < ${a} \\\\ ${pol([[m, "x"], [m * c - m * a, ""]])}, & x \\ge ${a} \\end{cases}$ fonksiyonu $x = ${a}$ noktasında **sürekli** olduğuna göre $k$ kaçtır?`, d: k, isaretli: true, y: [[m * c, `Sağdan limiti yazdın; ${a} çıkarmalısın.`], [m * c + a, "Çıkarmak yerine ekledin."], [-k, "İşaret hatası yaptın."], [a, "Kritik noktayı yazdın."]],
      c: [`Sağdan: $${m}\\cdot ${a} + (${m * c - m * a}) = ${m * c}$`, `Soldan: $${a} + k$`, `$${a} + k = ${m * c}$ → $k = ${k}$`], i: ["Süreklilikte sağdan ve soldan limit eşittir.", "Kritik noktayı iki parçada da yerine yaz."], sn: 70 };
  }),
  sab(["AYT.MAT.07.01", "AYT.MAT.07.02"], [3, 8], (r) => {
    const a = r.tam(1, 4), b = isaretsiz(r, 1, 6), c = isaretsiz(r, 1, 9), x = isaretsiz(r, 1, 3), D = 3 * a * x * x + 2 * b * x, F = a * x ** 3 + b * x * x + c;
    return { g: `$f(x) = ${pol([[a, "x^{3}"], [b, "x^{2}"], [c, ""]])}$ fonksiyonunun grafiğine $x = ${x}$ noktasında çizilen **teğetin eğimi** kaçtır?`, d: D, isaretli: true, y: [[F, "Türev almadan fonksiyonun değerini buldun."], [D + c, "Sabit terimin türevi 0'dır."], [a * x * x + b * x, "Kuvveti katsayı olarak çarpmadın."], [3 * a * x * x - 2 * b * x, "İşaret hatası yaptın."]],
      c: [`$f'(x) = ${pol([[3 * a, "x^{2}"], [2 * b, "x"]])}$`, `$f'(${x}) = ${D}$`], i: ["Teğetin eğimi türevin o noktadaki değeridir.", "$x^{n}$'in türevi $nx^{n-1}$"], sn: 60 };
  }),
  sab(["AYT.MAT.07.03", "AYT.MAT.07.05"], [4, 8], (r) => {
    const p = r.tam(1, 5), c = isaretsiz(r, 1, 9), mx = r.s() < 0.5, f = (x: number) => x ** 3 - 3 * p * p * x + c, V = mx ? f(-p) : f(p);
    return { g: `$f(x) = ${pol([[1, "x^{3}"], [-3 * p * p, "x"], [c, ""]])}$ fonksiyonunun **yerel ${mx ? "maksimum" : "minimum"} değeri** kaçtır?`, d: V, isaretli: true, y: [[mx ? f(p) : f(-p), `Yerel ${mx ? "minimum" : "maksimum"} değerini buldun.`], [mx ? -p : p, "x değerini yazdın; fonksiyon değeri isteniyor."], [c, "$f(0)$ değerini yazdın."], [V + p, "Yerine yazmayı kontrol et."]],
      c: [`$f'(x) = 3x^{2} - ${3 * p * p} = 0$ → $x = \\pm ${p}$`, `$x = ${mx ? -p : p}$ yerel ${mx ? "maksimum" : "minimum"} noktası`, `$f(${mx ? -p : p}) = ${V}$`], i: ["Türevi sıfıra eşitle.", "İşaret tablosu yap."], sn: 85 };
  }),
  sab("AYT.MAT.07.04", [5, 9], (r) => {
    const a = r.tam(5, 30) * 4;
    return { g: `Çevresi **${a} m** olan dikdörtgen biçimindeki bir bahçenin **alanı en fazla** kaç m² olabilir?`, d: kare(a / 4), y: [[a, "Çevreyi yazdın."], [kare(a / 2), "Kenarı çevrenin yarısı aldın."], [(a / 4) * (a / 4 - 1), "Kenarlar eşit olduğunda alan en büyüktür."], [kare(a / 4) / 2, "Fazladan 2'ye böldün."]],
      c: [`$x + y = ${a / 2}$, $A(x) = x(${a / 2} - x)$`, `$A'(x) = ${a / 2} - 2x = 0$ → $x = ${a / 4}$`, `$A = ${a / 4}^{2} = ${kare(a / 4)}$ m²`], i: ["Alanı tek değişkenle yaz.", "Türevini sıfıra eşitle."], sn: 75, t: "yeni_nesil" };
  }),
  sab(["AYT.MAT.08.02", "AYT.MAT.08.01", "AYT.MAT.08.03"], [4, 8], (r) => {
    const a = r.tam(1, 3), b = r.tam(1, 6), u = r.tam(1, 4);
    const V = a * u ** 3 + b * u * u;
    return { g: `$\\displaystyle\\int_{0}^{${u}} (${pol([[3 * a, "x^{2}"], [2 * b, "x"]])})\\,dx$ integralinin değeri kaçtır?`, d: V, y: [[3 * a * u * u + 2 * b * u, "İntegral almadan üst sınırı yerine yazdın."], [6 * a * u + 2 * b, "İntegral yerine türev aldın."], [a * u ** 3, "İkinci terimin integralini almadın."], [3 * a * u ** 3 + 2 * b * u * u, "Üsse bölmeyi unuttun."]],
      c: [`İlkel: $${pol([[a, "x^{3}"], [b, "x^{2}"]])}$`, `Üst sınır: ${V}, alt sınır: 0`, `Sonuç ${V}`], i: ["$x^{n}$'in integrali $\\dfrac{x^{n+1}}{n+1}$", "Üst sınırdan alt sınırı çıkar."], sn: 60 };
  }),
  sab(["AYT.MAT.09.02", "AYT.MAT.09.01"], [3, 8], (r, z) => {
    const a = r.tam(3, 7), b = r.tam(2, 6), N = a + b, geri = z < 5;
    return { g: `Bir torbada **${a}** beyaz, **${b}** siyah top vardır. Çekilen top ${geri ? "**geri konularak**" : "**geri konulmadan**"} art arda iki top çekiliyor. İkisinin de **beyaz** olma olasılığı kaçtır?`, d: geri ? kesir(a * a, N * N) : kesir(a * (a - 1), N * (N - 1)),
      y: [[geri ? kesir(a * (a - 1), N * (N - 1)) : kesir(a * a, N * N), geri ? "Top geri konuyor; sayılar değişmez." : "Top geri konmuyor; ikinci çekilişte sayılar azalır."], [kesir(2 * a, N), "Olasılıkları çarpmak yerine topladın."], [kesir(a, N), "Yalnızca ilk çekilişi hesapladın."], [kesir(b * b, N * N), "Siyah gelme olasılığını buldun."], [kesir(a, 2 * N), "Olasılığı ikiye böldün."]],
      c: [`İlk çekiliş: ${kesir(a, N)}`, `İkinci çekiliş: ${geri ? kesir(a, N) : kesir(a - 1, N - 1)}`, `Çarpım: ${geri ? kesir(a * a, N * N) : kesir(a * (a - 1), N * (N - 1))}`], i: ["İki olayın birlikte olması → çarp.", geri ? "Geri konunca torba aynı kalır." : "Geri konmayınca torbada bir top eksilir."], sn: 60 };
  }),
  sab("AYT.GEO.01.01", [4, 8], (r) => {
    const [p, q, h] = r.sec(UCLU.slice(0, 2)), u = r.tam(1, 5), x = isaretsiz(r, 1, 5), y = isaretsiz(r, 1, 5), c = h * u - p * x - q * y;
    if (c === 0) return null;
    return { g: `$A(${x}, ${y})$ noktasının $${pol([[p, "x"], [q, "y"], [c, ""]])} = 0$ doğrusuna uzaklığı kaç birimdir?`, d: u, y: [[h * u, "Paydaya bölmeyi unuttun."], [u + 1, "Bölmeyi kontrol et."], [h, "Yalnızca paydayı yazdın."], [2 * u, "Fazladan 2 ile çarptın."]],
      c: [`Pay: $|${p}\\cdot(${x}) + ${q}\\cdot(${y}) + (${c})| = ${h * u}$`, `Payda: $\\sqrt{${p * p} + ${q * q}} = ${h}$`, `$${h * u} \\div ${h} = ${u}$`], i: ["Noktanın doğruya uzaklık formülünü yaz.", "Payda katsayıların kareleri toplamının köküdür."], sn: 65 };
  }),
  sab("AYT.GEO.02.02", [4, 8], (r) => {
    const a = isaretsiz(r, 1, 6), b = isaretsiz(r, 1, 6), R = r.tam(2, 9), c = a * a + b * b - R * R;
    if (c === 0) return null;
    return { g: `$${pol([[1, "x^{2}"], [1, "y^{2}"], [-2 * a, "x"], [-2 * b, "y"], [c, ""]])} = 0$ çemberinin **yarıçapı** kaç birimdir?`, d: R, y: [[R * R, "Karekök almayı unuttun."], [Math.abs(a) + Math.abs(b), "Merkezin koordinatlarını topladın."], [R + 1, "İşlemi kontrol et."], [2 * R, "Çapı buldun."]],
      c: [`Merkez: $(${a}, ${b})$`, `$r^{2} = ${a * a} + ${b * b} - (${c}) = ${R * R}$`, `$r = ${R}$`], i: ["Merkez, x ve y katsayılarının −1/2 katıdır.", "$r^{2} = a^{2} + b^{2} - F$"], sn: 65 };
  }),
  sab("AYT.MAT.01.01", [3, 8], (r) => {
    const a = isaretsiz(r, 1, 6), b = isaretsiz(r, 1, 6), f = (x: number, y: number) => `$y = f(${pol([[1, "x"], [x, ""]])})${y < 0 ? ` - ${-y}` : ` + ${y}`}$`;
    return { g: `$y = f(x)$ fonksiyonunun grafiği **${Math.abs(a)} birim ${a > 0 ? "sağa" : "sola"}**, **${Math.abs(b)} birim ${b > 0 ? "yukarı" : "aşağı"}** öteleniyor. Yeni fonksiyon hangisidir?`, d: f(-a, b), y: [[f(a, b), "Sağa ötelemede x'ten çıkarılır, sola ötelemede eklenir."], [f(-a, -b), "Düşey öteleme işaretini ters aldın."], [f(a, -b), "İki işareti de ters aldın."], [f(-b, a), "Yatay ve düşey ötelemeyi karıştırdın."], [f(b, a), "Yatay ve düşey ötelemeyi karıştırdın."]],
      c: [`Yatay: $f(${pol([[1, "x"], [-a, ""]])})$`, `Düşey: ${b > 0 ? `${b} eklenir` : `${-b} çıkarılır`}`], i: ["Yatay öteleme parantezin içini, düşey öteleme dışını değiştirir.", "Sağa öteleme → $x - a$"], sn: 50 };
  }),
  sab("AYT.MAT.03.02", [3, 7], (r) => {
    const b = r.tam(1, 6), k = r.sec([1, 2, 3, 4, 6]), c = isaretsiz(r, 1, 6), per = r.s() < 0.5, D = 360 / k;
    return { g: `$f(x) = ${b === 1 ? "" : b}\\sin(${k === 1 ? "" : k}x) ${c < 0 ? "-" : "+"} ${Math.abs(c)}$ fonksiyonunun **${per ? "esas periyodu kaç derecedir" : "en büyük değeri kaçtır"}**?`, d: per ? D : b + c, isaretli: !per, y: per ? [[360 * k, "360'ı k ile çarptın."], [180 / k, "Tanjant periyodunu kullandın."], [360, "x'in katsayısını hesaba katmadın."], [D * 2, "Bölmeyi kontrol et."], [D / 4, "Bölmeyi kontrol et."]] : [[c - b, "En küçük değeri buldun."], [b, "Sabit terimi eklemedin."], [b * k + c, "Periyot katsayısını kullandın."], [c, "Orta değeri yazdın."]],
      c: per ? ["Periyot $360 / |k|$", `$360 \\div ${k} = ${l(D)}$°`] : ["$\\sin$ en çok 1 olur", `$${b} + (${c}) = ${b + c}$`], i: [per ? "Periyodu x'in katsayısı belirler." : "$-1 \\le \\sin \\le 1$"], sn: 45 };
  }),
  sab("AYT.MAT.03.05", [3, 7], (r) => {
    const [fn, deg, k1, k2] = r.sec([["\\sin", "\\dfrac{1}{2}", 30, 150], ["\\cos", "\\dfrac{1}{2}", 60, 300], ["\\sin", "\\dfrac{\\sqrt{3}}{2}", 60, 120], ["\\cos", "-\\dfrac{1}{2}", 120, 240], ["\\sin", "-\\dfrac{1}{2}", 210, 330], ["\\sin", "\\dfrac{\\sqrt{2}}{2}", 45, 135], ["\\cos", "\\dfrac{\\sqrt{3}}{2}", 30, 330], ["\\cos", "\\dfrac{\\sqrt{2}}{2}", 45, 315], ["\\cos", "-\\dfrac{\\sqrt{2}}{2}", 135, 225]] as const), top = r.s() < 0.5;
    return { g: `$0° \\le x < 360°$ olmak üzere $${fn} x = ${deg}$ denkleminin **${top ? "köklerinin toplamı" : "büyük kökü"}** kaç derecedir?`, d: top ? k1 + k2 : k2, y: [[k1, "Yalnızca küçük kökü aldın."], [top ? k2 : k1 + k2, top ? "Yalnızca büyük kökü aldın." : "Kökleri topladın."], [k2 - k1, "Köklerin farkını aldın."], [180, "Kökleri birim çemberde yeniden bul."], [360, "Kökleri birim çemberde yeniden bul."], [90, "Kökleri birim çemberde yeniden bul."]],
      c: [`Kökler: ${k1}° ve ${k2}°`, top ? `Toplam: ${k1 + k2}°` : `Büyük kök: ${k2}°`], i: ["Birim çemberde hangi bölgelerde olduğuna bak.", "Her bölge için bir kök bul."], sn: 60 };
  }),
  sab("AYT.GEO.03.01", [4, 8], (r) => {
    const R = r.tam(1, 6), h = r.tam(2, 8), tur = r.tam(0, 2);
    if (tur === 0 && R !== 1) return { g: `Yarıçapı **${R} cm** olan kürenin **hacmi** kaç $\\pi$ cm³'tür?`, d: kesir(4 * R ** 3, 3), y: [[kesir(4 * R * R, 1), "Yüzey alanını hesapladın."], [kesir(R ** 3, 3), "4 ile çarpmadın."], [kesir(4 * R ** 3, 1), "3'e bölmedin."], [kesir(4 * R * R, 3), "Yarıçapın küpü yerine karesini aldın."], [kesir(2 * R ** 3, 3), "Yarım kürenin hacmini buldun."]], c: ["$V = \\dfrac{4}{3}\\pi r^{3}$", `$r^{3} = ${R ** 3}$ → ${kesir(4 * R ** 3, 3)} $\\pi$`], i: ["Küre hacim formülünü yaz."], sn: 45 };
    const H = h * 3;
    return { g: `Taban yarıçapı **${R} cm**, yüksekliği **${H} cm** olan **koninin hacmi** kaç $\\pi$ cm³'tür?`, d: R * R * h, y: [[R * R * H, "3'e bölmedin (silindir hacmi)."], [R * H, "Yarıçapın karesini almadın."], [2 * R * R * h, "Fazladan 2 ile çarptın."], [R * h, "Yarıçapın karesini almadın."]], c: ["$V = \\dfrac{1}{3}\\pi r^{2}h$", `$\\dfrac{${R * R}\\cdot ${H}}{3} = ${R * R * h}$`], i: ["Koni, silindirin üçte biridir."], sn: 45 };
  }),
];

/** LGS ve TYT'de kalan konular */
export const MATEMATIK_EK: Sablon[] = [
  sab("LGS.MAT.03.08", [1, 6], (r) => {
    const b = r.sec([2, 3, 5, 6, 7, 10, 11]), a = r.tam(1, 5), y1 = r.karistir([`$\\sqrt{${kare(r.tam(2, 12))}}$`, `$\\dfrac{${r.tam(1, 4)}}{${r.sec([5, 7, 9])}}$`, n(r.tam(11, 99) / 10), `−${r.tam(2, 20)}`, `$0{,}\\overline{${r.tam(1, 8)}}$`, `$\\sqrt{0{,}${r.sec(["04", "09", "16", "25"])}}$`]), d = `$${a === 1 ? "" : a}\\sqrt{${b}}$`;
    return { g: "Aşağıdakilerden hangisi bir **irrasyonel** sayıdır?", d, y: y1.map((x) => [x, "Bu sayı iki tam sayının oranı olarak yazılabilir; rasyoneldir."]), c: [`${b} tam kare olmadığı için $\\sqrt{${b}}$ kökten çıkmaz`, "Virgülden sonrası düzensiz ve sonsuzdur → irrasyonel"], i: ["Tam kare olmayan sayının karekökü irrasyoneldir.", "Kökten çıkanları ele."], sn: 40 };
  }),
  sab("LGS.MAT.05.02", [1, 6], (r) => {
    const N = r.sec([10, 12, 20]), tur = r.sec([["çift sayı", (x: number) => x % 2 === 0], ["3'ün katı", (x: number) => x % 3 === 0], ["asal sayı", (x: number) => [2, 3, 5, 7, 11, 13, 17, 19].includes(x)], ["5'ten büyük sayı", (x: number) => x > 5], ["tam kare sayı", (x: number) => Number.isInteger(Math.sqrt(x))]] as const), k = Array.from({ length: N }, (_, i) => i + 1).filter(tur[1]).length;
    return { g: `1'den ${N}${ek(N, "e")} kadar numaralı eş toplardan biri rastgele çekiliyor. Topun üzerindeki sayının bir **${tur[0]}** olması için kaç **istenen çıktı** vardır?`, d: k, y: [[N, "Tüm çıktıları saydın."], [N - k, "İstenmeyen çıktıları saydın."], [k + 1, "Bir çıktıyı fazla saydın."], [k - 1, "Bir çıktıyı eksik saydın."]], c: [`İstenenler: ${Array.from({ length: N }, (_, i) => i + 1).filter(tur[1]).join(", ")}`, `${k} çıktı`], i: ["İstenen sayıları tek tek yaz.", tur[0] === "asal sayı" ? "1 asal değildir." : "Listeyi baştan kontrol et."], sn: 40 };
  }),
  sab(["LGS.MAT.09.01", "LGS.MAT.09.04"], [1, 5], (r) => {
    const t = r.sec([["bir köşeden karşı kenara dik inen", "Yükseklik"], ["bir köşeyi karşı kenarın orta noktasına birleştiren", "Kenarortay"], ["bir iç açıyı iki eş açıya ayıran", "Açıortay"], ["bir kenara orta noktasından dik olan", "Kenar orta dikme"], ["bir çemberin merkezini üzerindeki bir noktaya birleştiren", "Yarıçap"]] as const), hepsi = ["Yükseklik", "Kenarortay", "Açıortay", "Kenar orta dikme", "Yarıçap"];
    if (r.s() < 0.5) { const a = r.tam(4, 9), b = r.tam(4, 9), uygun = a + r.tam(1, b - 2), f = (x: number) => `${a} cm, ${b} cm, ${x} cm`; return { g: "Kenar uzunlukları verilenlerden hangisiyle bir üçgen **çizilebilir**?", imza: `ucgen ${a} ${b} ${uygun}`, d: f(uygun > Math.abs(a - b) ? uygun : a + b - 1), y: [a + b, a + b + 1, a + b + 3, a + b + 5].map((x) => [f(x), `${a} + ${b} = ${a + b}; üçüncü kenar bundan küçük olmalı.`]), c: [`İki kenarın toplamı üçüncüden büyük olmalı: $${a} + ${b} = ${a + b}$`, "Yalnızca bir seçenek bunu sağlıyor"], i: ["Üçgen eşitsizliğini kullan.", "En uzun kenarı diğer ikisinin toplamıyla karşılaştır."], sn: 45 }; }
    return { g: `Üçgende (ya da çemberde) **${t[0]}** doğru parçasına ne ad verilir?`, d: t[1], y: hepsi.filter((x) => x !== t[1]).map((x) => [x, "Tanımı gözden geçir."]), c: [`${t[0]} → ${t[1]}`], i: ["Tanımdaki “dik”, “orta” ve “açı” sözcüklerine bak."], sn: 25 };
  }),
  sab(["LGS.MAT.12.04", "LGS.MAT.12.05"], [2, 7], (r) => {
    const a = r.tam(2, 8), h = r.tam(1, 6) * 3, V = (a * a * h) / 3;
    if (r.s() < 0.4) { const R = r.tam(1, 6); return { g: `Taban yarıçapı **${R} cm**, yüksekliği **${h} cm** olan dik dairesel **koninin hacmi** kaç cm³'tür? ($\\pi = 3$)`, d: R * R * h, y: [[3 * R * R * h, "3'e bölmeyi unuttun; silindirin hacmini buldun."], [R * h, "Yarıçapın karesini almadın."], [2 * R * h * 3, "Yanal alan gibi hesapladın."], [R * R * h * 2, "Fazladan 2 ile çarptın."]], c: [`$\\dfrac{3\\cdot ${R}^{2}\\cdot ${h}}{3} = ${R * R * h}$ cm³`], i: ["Koni, aynı ölçülü silindirin üçte biridir."], sn: 50 }; }
    return { g: `Tabanı bir kenarı **${a} cm** olan kare, yüksekliği **${h} cm** olan dik **piramidin hacmi** kaç cm³'tür?`, d: V, y: [[a * a * h, "3'e bölmeyi unuttun."], [4 * a * h, "Yanal alan gibi hesapladın."], [a * h, "Taban alanını yanlış aldın."], [2 * V, "Fazladan 2 ile çarptın."]], c: [`Taban alanı: $${a * a}$ cm²`, `$${a * a}\\cdot ${h} \\div 3 = ${V}$ cm³`], i: ["Piramit, aynı taban ve yükseklikteki prizmanın üçte biridir."], sn: 50 };
  }),
  sab("TYT.MAT.03.03", [2, 6], (r) => {
    const p = r.s() < 0.5, q = r.s() < 0.5, D = (x: boolean) => (x ? 1 : 0), if_ = [["p \\land q", p && q], ["p \\lor q", p || q], ["p \\Rightarrow q", !p || q], ["p \\Leftrightarrow q", p === q], ["\\lnot p \\lor \\lnot q", !p || !q], ["p \\land \\lnot q", p && !q], ["\\lnot p \\land q", !p && q], ["\\lnot q \\Rightarrow p", q || p]] as Array<[string, boolean]>;
    const dogru = if_.filter((x) => x[1]), yanlis = if_.filter((x) => !x[1]), t = dogru.length >= 1 && yanlis.length >= 4, [d, y] = t ? [r.sec(dogru), yanlis] : [r.sec(yanlis), dogru];
    if (y.length < 4) return null;
    return { g: `$p \\equiv ${D(p)}$ ve $q \\equiv ${D(q)}$ olduğuna göre hangisinin doğruluk değeri **${t ? 1 : 0}**'${t ? "dir" : "dır"}?`, d: `$${d[0]}$`, y: r.karistir(y).map((x) => [`$${x[0]}$`, `Bu önermenin değeri ${D(x[1])}.`]), c: [`p ${p ? "doğru" : "yanlış"}, q ${q ? "doğru" : "yanlış"}`, `$${d[0]}$ → ${t ? 1 : 0}`], i: ["“ve” yalnızca ikisi de doğruysa doğrudur.", "“ise” yalnızca 1 ⇒ 0 durumunda yanlıştır."], sn: 50 };
  }),
  sab("TYT.MAT.03.06", [3, 7], (r) => {
    const a = r.tam(2, 6), b = isaretsiz(r, 1, 9), k = r.tam(1, 7), y = a * k + b;
    return { g: `$f(x) = ${pol([[a, "x"], [b, ""]])}$ olduğuna göre $f^{-1}(${y})$ kaçtır?`, d: k, y: [[a * y + b, "$f$ değerini hesapladın; tersi isteniyor."], [y - b, "Katsayıya bölmedin."], [k + 1, "Denklemi kontrol et."], [(y + b) / a, "Sabit terimin işaretini yanlış aldın."]], c: [`$f(x) = ${y}$ denklemini çöz`, `$${a}x = ${y - b}$ → $x = ${k}$`], i: ["$f^{-1}(b) = a$ ise $f(a) = b$", "Denklemi kur."], sn: 50 };
  }),
  sab("TYT.GEO.04.02", [2, 6], (r) => {
    const a = r.tam(35, 80), t = r.s() < 0.5;
    if (t) { const u = r.tam(5, 14), k = r.tam(4, 12); if (u === k) return null; return { g: `Bir paralelkenarın komşu kenarları **${u} cm** ve **${k} cm**'dir. **Çevresi** kaç cm'dir?`, d: 2 * (u + k), y: [[u + k, "İki kenarı topladın; dört kenar var."], [u * k, "Kenarları çarptın."], [2 * u + k, "Bir kenarı eksik saydın."], [4 * u, "Dört kenarı eşit aldın."]], c: ["Karşılıklı kenarlar eşittir", `$2(${u} + ${k}) = ${2 * (u + k)}$ cm`], i: ["Paralelkenarda karşılıklı kenarlar eş uzunluktadır."], sn: 30 }; }
    return { g: `$ABCD$ paralelkenarında $A$ açısı **${a}°** ise **$B$ açısı** kaç derecedir?`, d: 180 - a, y: [[a, "Karşılıklı açılar eşittir; B komşu açıdır."], [90 - a, "Tümler açıyı aldın."], [360 - 2 * a, "İki açının toplamını buldun."], [180 - a / 2, "Bütünler açıyı kontrol et."]], c: ["Komşu açılar bütünlerdir", `$180 - ${a} = ${180 - a}$°`], i: ["A ile B komşu açılardır."], sn: 30 };
  }),
];

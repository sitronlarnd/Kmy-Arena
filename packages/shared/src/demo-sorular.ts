/**
 * Elle yazılmış ve gözden geçirilmiş sorular. İki yerde kullanılır:
 *  1. Canlı soru havuzu ('banka' kaynağı; `apps/api/lib/havuz.ts`)
 *  2. Tanıtım sitesindeki girişsiz demo (`apps/landing/app/demo`)
 */

import type { Sik } from "./tipler";

export interface DemoSoru {
  kod: string;
  sinav: "LGS" | "TYT";
  ders: "matematik" | "fen" | "turkce" | "fizik";
  konu: string;
  tip: "islem" | "yeni_nesil" | "kavram" | "paragraf";
  zorluk: number;
  sureSn: number;
  govde: string;
  siklar: Partial<Record<Sik, string>>;
  dogru: Sik;
  cozum: string[];
  /** Yanlış şık → öğrencinin olası hatası */
  celdirici: Partial<Record<Sik, string>>;
  ipucu: string[];
}

type Ham = [
  kod: string, konu: string, tip: DemoSoru["tip"], zorluk: number, sureSn: number, govde: string,
  dogru: string, yanlis: Array<[metin: string, neden: string]>, cozum: string[], ipucu: string[],
];

const LGS_MAT: Ham[] = [
  ["M.8.1.1.1", "Çarpanlar ve katlar", "islem", 3, 50, "$180$ sayısının asal çarpanlarının üslü biçimde çarpımı aşağıdakilerden hangisidir?",
    "$2^{2}\\cdot 3^{2}\\cdot 5$", [["$2\\cdot 3^{3}\\cdot 5$", "Bu çarpım 270 eder; 3'ün kuvveti fazla alınmış."], ["$2^{3}\\cdot 3\\cdot 5$", "Bu çarpım 120 eder; 2 bir kez fazla, 3 bir kez eksik."], ["$2^{2}\\cdot 3\\cdot 5^{2}$", "Bu çarpım 300 eder; 5'in kuvveti fazla alınmış."]],
    ["$180 = 2\\cdot 90 = 2^{2}\\cdot 45$", "$45 = 3^{2}\\cdot 5$", "$180 = 2^{2}\\cdot 3^{2}\\cdot 5$"], ["Sayıyı en küçük asal sayıdan başlayarak böl.", "180'i 2'ye iki kez bölebilirsin.", "Geriye kalan 45'i çarpanlarına ayır."]],
  ["M.8.1.1.2", "EBOB - EKOK", "yeni_nesil", 5, 90, "Bir manav **48 kg** pirinç ile **60 kg** bulguru birbirine karıştırmadan, hiç artmayacak şekilde eşit kütleli torbalara dolduracaktır. Bu iş için **en az** kaç torba gerekir?",
    "9", [["12", "EBOB'u buldun ama torba sayısını hesaplamadın."], ["5", "Yalnızca bulgur torbalarını saydın."], ["20", "EKOK ile ilgili bir sayıyı kullandın; burada bölme (EBOB) var."]],
    ["Torba sayısı en az olacaksa torbalar en büyük olmalı: EBOB(48, 60) = 12 kg", "$48 \\div 12 = 4$ torba pirinç, $60 \\div 12 = 5$ torba bulgur", "$4 + 5 = 9$ torba"], ["Torba ne kadar büyükse sayı o kadar az olur.", "İki sayıyı da bölen en büyük sayıyı bul.", "Her ürün için torba sayısını ayrı bulup topla."]],
  ["M.8.1.1.2", "EBOB - EKOK", "yeni_nesil", 4, 75, "Bir duraktan A hattı **45 dakikada**, B hattı **60 dakikada** bir geçmektedir. İki otobüs saat 08.00'de birlikte geçtiğine göre bir sonraki birlikte geçişleri saat kaçta olur?",
    "11.00", [["09.45", "İki süreyi topladın; ortak kat aramalısın."], ["10.00", "120, 45'in katı değildir."], ["12.00", "240, 45'in katı değildir."]],
    ["EKOK(45, 60) = 180 dakika", "180 dakika = 3 saat", "$08.00 + 3$ saat $= 11.00$"], ["İkisinin de aynı anda geçeceği süre her iki sayının katıdır.", "45 ve 60'ın en küçük ortak katını bul.", "180 dakikayı saate çevir."]],
  ["M.8.1.1.3", "Aralarında asal sayılar", "kavram", 3, 45, "Aşağıdaki sayı çiftlerinden hangisi **aralarında asaldır**?",
    "15 ile 28", [["14 ile 21", "İkisi de 7'ye bölünür."], ["18 ile 27", "İkisi de 9'a bölünür."], ["22 ile 33", "İkisi de 11'e bölünür."]],
    ["$15 = 3\\cdot 5$", "$28 = 2^{2}\\cdot 7$", "Ortak asal çarpan yok; EBOB 1'dir."], ["Aralarında asal sayıların 1'den başka ortak böleni yoktur.", "Her sayıyı asal çarpanlarına ayır.", "Ortak çarpanı olan çiftleri ele."]],
  ["M.8.1.2.1", "Üslü ifadeler", "islem", 4, 60, "$(-3)^{2} - 3^{2} + (-2)^{3}$ işleminin sonucu kaçtır?",
    "-8", [["-26", "$(-3)^{2}$ ifadesini $-9$ aldın; çift kuvvet pozitiftir."], ["8", "$(-2)^{3}$ ifadesini $+8$ aldın; tek kuvvet negatiftir."], ["10", "Terimlerin işaretlerini karıştırdın."]],
    ["$(-3)^{2} = 9$ ve $3^{2} = 9$", "$(-2)^{3} = -8$", "$9 - 9 - 8 = -8$"], ["Negatif sayının çift kuvveti pozitiftir.", "Tek kuvvet işareti korur.", "Önce üç terimi ayrı ayrı hesapla."]],
  ["M.8.1.2.2", "Üslü ifadeler", "islem", 6, 80, "$\\dfrac{8^{4}\\cdot 2^{3}}{4^{5}}$ ifadesinin değeri kaçtır?",
    "32", [["8", "Paydadaki üssü 12 aldın; $4^{5} = 2^{10}$ olmalı."], ["16", "Üsleri toplarken 1 eksik yaptın."], ["64", "Üsleri toplarken 1 fazla yaptın."]],
    ["$8^{4} = 2^{12}$ ve $4^{5} = 2^{10}$", "Pay: $2^{12}\\cdot 2^{3} = 2^{15}$", "$2^{15-10} = 2^{5} = 32$"], ["Bütün tabanları 2 yap.", "$8 = 2^{3}$, $4 = 2^{2}$", "Çarpmada üsler toplanır, bölmede çıkarılır."]],
  ["M.8.1.2.2", "Üslü ifadeler", "yeni_nesil", 7, 100, "Bir kenarı $2^{6}$ cm olan kare biçimindeki kâğıt, her seferinde alanı yarıya inecek şekilde **5 kez** katlanıyor. Son durumda görünen yüzün alanı kaç cm² olur?",
    "$2^{7}$", [["$2^{1}$", "Kenar uzunluğunu alan gibi kullandın."], ["$2^{10}$", "Yalnızca 2 kez katlanmış gibi hesapladın."], ["$2^{12}$", "Katlamadan önceki alanı buldun."]],
    ["Başlangıç alanı: $2^{6}\\cdot 2^{6} = 2^{12}$ cm²", "5 katlama alanı $2^{5}$'e böler", "$2^{12} \\div 2^{5} = 2^{7}$ cm²"], ["Önce karenin alanını üslü olarak yaz.", "Her katlama alanı 2'ye böler.", "5 katlama $2^{5}$'e bölmek demektir."]],
  ["M.8.1.2.3", "Ondalık çözümleme", "islem", 3, 45, "$3\\cdot 10^{2} + 5\\cdot 10^{0} + 4\\cdot 10^{-2}$ çözümlemesi verilen sayı aşağıdakilerden hangisidir?",
    "305,04", [["305,4", "$10^{-2}$ yüzde birler basamağıdır; onda birlere yazdın."], ["350,04", "$5\\cdot 10^{0}$ birler basamağıdır; onlara yazdın."], ["35,04", "$3\\cdot 10^{2}$ yüzler basamağıdır."]],
    ["$3\\cdot 10^{2} = 300$", "$5\\cdot 10^{0} = 5$", "$4\\cdot 10^{-2} = 0{,}04$; toplam $305{,}04$"], ["$10^{0} = 1$'dir.", "$10^{-2} = 0{,}01$", "Eksik basamaklara 0 yaz."]],
  ["M.8.1.3.1", "Kareköklü ifadeler", "yeni_nesil", 5, 80, "Alanı **196 m²** olan kare biçimindeki bir bahçenin çevresine **3 sıra** tel çekilecektir. Kaç metre tel gerekir?",
    "168", [["42", "Bir kenarı 3 ile çarptın; dört kenar var."], ["56", "Tek sıra teli buldun, 3 sıra çekilecek."], ["588", "Alanı 3 ile çarptın; tel çevreye çekilir."]],
    ["Bir kenar: $\\sqrt{196} = 14$ m", "Çevre: $4\\cdot 14 = 56$ m", "3 sıra: $3\\cdot 56 = 168$ m"], ["Karenin kenarı alanının kareköküdür.", "$14^{2}$ kaçtır?", "Çevreyi bulduktan sonra sıra sayısıyla çarp."]],
  ["M.8.1.3.2", "Kareköklü ifadeler", "kavram", 4, 50, "$\\sqrt{150}$ sayısı hangi iki ardışık doğal sayı arasındadır?",
    "12 ile 13", [["11 ile 12", "$12^{2} = 144$ hâlâ 150'den küçüktür."], ["13 ile 14", "$13^{2} = 169$ zaten 150'den büyüktür."], ["14 ile 15", "$14^{2} = 196$; çok büyük."]],
    ["$12^{2} = 144$ ve $13^{2} = 169$", "$144 < 150 < 169$", "$12 < \\sqrt{150} < 13$"], ["150'ye yakın tam kare sayıları düşün.", "$12^{2}$ ve $13^{2}$ kaç eder?", "150 bu iki sayının arasında mı?"]],
  ["LGS.MAT.03.03", "Kareköklü ifadeler", "islem", 5, 60, "$\\sqrt{72}$ sayısı $a\\sqrt{b}$ biçiminde, $b$ **en küçük** doğal sayı olacak şekilde yazılıyor. $a + b$ kaçtır?",
    "8", [["11", "$3\\sqrt{8}$ yazdın; $\\sqrt{8}$ hâlâ sadeleşir."], ["20", "$2\\sqrt{18}$ yazdın; $\\sqrt{18}$ hâlâ sadeleşir."], ["38", "36'yı kök dışına karekökünü almadan çıkardın."]],
    ["$72 = 36\\cdot 2$", "$\\sqrt{72} = 6\\sqrt{2}$", "$a + b = 6 + 2 = 8$"], ["72'yi bir tam kare ile çarpım olarak yaz.", "En büyük tam kare çarpan 36'dır.", "$\\sqrt{36} = 6$ kök dışına çıkar."]],
  ["LGS.MAT.03.04", "Kareköklü ifadeler", "islem", 6, 75, "$\\dfrac{\\sqrt{12}\\cdot\\sqrt{27}}{\\sqrt{9}}$ işleminin sonucu kaçtır?",
    "6", [["2", "$\\sqrt{9}$ yerine 9'a böldün."], ["18", "Paydaya bölmeyi unuttun."], ["108", "324'ün karekökünü almadan böldün."]],
    ["$\\sqrt{12}\\cdot\\sqrt{27} = \\sqrt{324} = 18$", "$\\sqrt{9} = 3$", "$18 \\div 3 = 6$"], ["Köklerin çarpımı tek kök içinde yazılır.", "$12\\cdot 27 = 324$ bir tam karedir.", "Son adımda 3'e böl."]],
  ["LGS.MAT.02.05", "Bilimsel gösterim", "yeni_nesil", 4, 60, "Işık bir yılda yaklaşık **9 460 000 000 000 km** yol alır. Bu uzunluğun **bilimsel gösterimi** aşağıdakilerden hangisidir?",
    "$9{,}46\\cdot 10^{12}$", [["$94{,}6\\cdot 10^{11}$", "Değer doğru ama ilk çarpan 1 ile 10 arasında olmalı."], ["$0{,}946\\cdot 10^{13}$", "İlk çarpan 1'den küçük olamaz."], ["$9{,}46\\cdot 10^{11}$", "Virgülü bir basamak eksik kaydırdın."]],
    ["Virgül 9'dan sonraya gelir: 9,46", "Virgül 12 basamak kayar", "$9{,}46\\cdot 10^{12}$ km"], ["İlk çarpan 1 ile 10 arasında olmalı.", "9'dan sonra kaç basamak var?", "Basamak sayısı 10'un kuvvetidir."]],
  ["LGS.MAT.05.04", "Olasılık", "islem", 4, 55, "Bir torbada 4 kırmızı, 5 mavi ve 3 sarı top vardır. Rastgele çekilen bir topun **mavi olmama** olasılığı kaçtır?",
    "$\\dfrac{7}{12}$", [["$\\dfrac{5}{12}$", "Mavi olma olasılığını buldun."], ["$\\dfrac{1}{3}$", "Yalnızca kırmızı topları saydın."], ["$\\dfrac{1}{4}$", "Yalnızca sarı topları saydın."]],
    ["Toplam: $4 + 5 + 3 = 12$ top", "Mavi olmayan: $4 + 3 = 7$ top", "Olasılık: $\\dfrac{7}{12}$"], ["Önce tüm topları say.", "Mavi olmayan toplar hangileri?", "İstenen durum / tüm durumlar."]],
  ["LGS.MAT.06.02", "Cebirsel ifadeler", "islem", 5, 65, "$(2x - 3)(x + 4)$ çarpımının açılımı aşağıdakilerden hangisidir?",
    "$2x^{2} + 5x - 12$", [["$2x^{2} + 11x - 12$", "$-3x$ terimini $+3x$ aldın."], ["$2x^{2} - 12$", "Ortadaki terimleri yazmadın."], ["$2x^{2} + 5x + 12$", "$-3\\cdot 4$ negatiftir."]],
    ["$2x\\cdot x = 2x^{2}$ ve $2x\\cdot 4 = 8x$", "$-3\\cdot x = -3x$ ve $-3\\cdot 4 = -12$", "$2x^{2} + 8x - 3x - 12 = 2x^{2} + 5x - 12$"], ["Her terimi diğer parantezdeki her terimle çarp.", "Dört çarpım yapmalısın.", "$8x$ ile $-3x$'i topla."]],
  ["LGS.MAT.06.04", "Çarpanlara ayırma", "islem", 4, 45, "$x^{2} - 49$ ifadesinin çarpanlarından biri aşağıdakilerden hangisidir?",
    "$x + 7$", [["$x - 49$", "49'un karekökünü almadın."], ["$x + 49$", "49'un karekökünü almadın."], ["$x^{2} - 7$", "$x^{2}$'nin de karekökünü almalısın."]],
    ["$x^{2} - 49 = x^{2} - 7^{2}$", "İki kare farkı: $(x - 7)(x + 7)$", "Çarpanlardan biri $x + 7$'dir."], ["49 hangi sayının karesidir?", "$a^{2} - b^{2} = (a - b)(a + b)$", "$a = x$, $b = 7$"]],
  ["LGS.MAT.07.01", "Denklemler", "islem", 5, 70, "$\\dfrac{3x - 1}{2} = x + 4$ denklemini sağlayan $x$ değeri kaçtır?",
    "9", [["5", "4'ü 2 ile çarpmayı unuttun."], ["7", "$-1$'i karşıya geçirirken işaretini değiştirmedin."], ["-9", "Son adımda işaret hatası yaptın."]],
    ["İki tarafı 2 ile çarp: $3x - 1 = 2x + 8$", "$3x - 2x = 8 + 1$", "$x = 9$"], ["Önce paydadan kurtul.", "Sağ tarafın tamamını 2 ile çarp.", "Bilinmeyenleri bir tarafa topla."]],
  ["LGS.MAT.07.06", "Eğim", "islem", 5, 65, "$A(1, 2)$ ve $B(4, 11)$ noktalarından geçen doğrunun eğimi kaçtır?",
    "3", [["-3", "Farkları ters sırada aldın."], ["9", "Yalnızca dikey farkı aldın."], ["6", "Dikey farktan yatay farkı çıkardın."]],
    ["Dikey değişim: $11 - 2 = 9$", "Yatay değişim: $4 - 1 = 3$", "Eğim: $9 \\div 3 = 3$"], ["Eğim = dikey değişim / yatay değişim.", "$y$'lerin farkını bul.", "$x$'lerin farkına böl."]],
  ["LGS.MAT.07.05", "Doğrusal ilişkiler", "yeni_nesil", 4, 70, "Bir takside açılış ücreti **30 TL**, her kilometre **25 TL**'dir. Yolculuk sonunda **205 TL** ödeyen bir yolcu kaç kilometre gitmiştir?",
    "7", [["6", "Açılış ücretini iki kez çıkardın."], ["8", "Açılış ücretini çıkarmayı unuttun."], ["9", "Açılış ücretini çıkarmak yerine ekledin."]],
    ["Ücret: $30 + 25x = 205$", "$25x = 175$", "$x = 7$ km"], ["Ücretin hangi kısmı kilometreden bağımsız?", "Önce 30 TL'yi çıkar.", "Kalanı 25'e böl."]],
  ["LGS.MAT.08.03", "Eşitsizlikler", "islem", 4, 55, "$3x - 5 < 16$ eşitsizliğini sağlayan **en büyük tam sayı** kaçtır?",
    "6", [["3", "5'i eklemek yerine çıkardın."], ["5", "Bir eksik aldın; 6 da eşitsizliği sağlar."], ["7", "7 için $16 < 16$ olur; bu yanlıştır."]],
    ["$3x < 21$", "$x < 7$", "7'den küçük en büyük tam sayı 6'dır."], ["Önce 5'i karşı tarafa geçir.", "3'e böl.", "İşaret < olduğu için sınır dahil değil."]],
  ["LGS.MAT.09.05", "Pisagor bağıntısı", "yeni_nesil", 4, 65, "**10 m** uzunluğundaki bir merdiven, alt ucu duvardan **6 m** uzakta olacak şekilde duvara dayanıyor. Merdivenin üst ucu yerden kaç metre yüksektedir?",
    "8", [["4", "Uzunlukları doğrudan çıkardın."], ["12", "Kareleri çıkarmak yerine topladın."], ["16", "Uzunlukları topladın."]],
    ["Merdiven hipotenüstür: $h^{2} + 6^{2} = 10^{2}$", "$h^{2} = 100 - 36 = 64$", "$h = 8$ m"], ["Duvar ile zemin dik açı yapar.", "Hipotenüs hangisi?", "6-8-10 üçgenini hatırla."]],
  ["LGS.MAT.09.02", "Üçgen eşitsizliği", "kavram", 6, 80, "İki kenarının uzunluğu 5 cm ve 9 cm olan bir üçgenin üçüncü kenarı kaç farklı **tam sayı** değeri alabilir?",
    "9", [["8", "Uç değerleri sayarken 1 eklemeyi unuttun."], ["10", "4 ya da 14'ten birini dahil ettin."], ["11", "4 ve 14'ü dahil ettin; üçgen oluşmaz."]],
    ["$9 - 5 < x < 9 + 5$", "$4 < x < 14$", "5, 6, …, 13 → 9 değer"], ["Üçüncü kenar farktan büyük, toplamdan küçüktür.", "Sınırlar dahil değil.", "5'ten 13'e kadar say."]],
  ["LGS.MAT.12.03", "Silindirin hacmi", "islem", 5, 60, "Yarıçapı 3 cm, yüksekliği 10 cm olan dik dairesel silindirin hacmi kaç cm³'tür? ($\\pi = 3$)",
    "270", [["90", "Yarıçapın karesini almadın."], ["180", "Yanal alanı hesapladın."], ["540", "Sonucu 2 ile çarptın."]],
    ["$V = \\pi r^{2} h$", "$3\\cdot 3^{2}\\cdot 10 = 3\\cdot 9\\cdot 10$", "$V = 270$ cm³"], ["Hacim = taban alanı × yükseklik.", "Taban alanı $\\pi r^{2}$", "$3^{2} = 9$"]],
  ["LGS.MAT.10.02", "Benzerlik", "islem", 5, 60, "Benzer iki üçgenin benzerlik oranı $\\dfrac{2}{5}$'tir. Küçük üçgenin çevresi 18 cm ise büyük üçgenin çevresi kaç cm'dir?",
    "45", [["21", "Oranı fark gibi kullanıp 3 ekledin."], ["36", "18'i 2 ile çarptın."], ["90", "2'ye bölmeden 5 ile çarptın."]],
    ["Çevrelerin oranı benzerlik oranına eşittir", "$\\dfrac{18}{Ç} = \\dfrac{2}{5}$", "$Ç = 18\\cdot 5 \\div 2 = 45$ cm"], ["Benzer şekillerde çevreler de aynı orandadır.", "2 birim 18 ise 1 birim kaçtır?", "5 birimi bul."]],
];

const LGS_FEN: Ham[] = [
  ["F.8.1.1.1", "Mevsimlerin oluşumu", "kavram", 3, 45, "**21 Haziran** tarihinde Kuzey Yarım Küre'de aşağıdakilerden hangisi gerçekleşir?",
    "En uzun gündüz yaşanır.", [["En uzun gece yaşanır.", "Bu durum 21 Aralık'ta olur."], ["Gece ve gündüz süreleri eşit olur.", "Bu durum 21 Mart ve 23 Eylül'de olur."], ["Güneş ışınları Ekvator'a dik gelir.", "21 Haziran'da ışınlar Yengeç Dönencesi'ne dik gelir."]],
    ["21 Haziran'da Güneş ışınları Yengeç Dönencesi'ne dik gelir", "Kuzey Yarım Küre'de en uzun gündüz, en kısa gece yaşanır"], ["Bu tarihte Kuzey Yarım Küre'de yaz başlar.", "Işınlar hangi dönenceye dik gelir?", "Yazın gündüzler uzundur."]],
  ["F.8.1.2.1", "İklim ve hava olayları", "kavram", 3, 45, "Aşağıdaki ifadelerden hangisi **iklim** ile ilgilidir?",
    "Akdeniz kıyılarında yazlar sıcak ve kurak geçer.", [["Ankara'da yarın sağanak yağış bekleniyor.", "Yarına ait bilgi hava olayıdır."], ["Bugün İzmir'de rüzgâr saatte 40 km hızla esiyor.", "Anlık bilgi hava olayıdır."], ["Dün gece Erzurum'da sıcaklık −12 °C'ye düştü.", "Tek güne ait bilgi hava olayıdır."]],
    ["İklim, geniş bir bölgede uzun yıllar görülen ortalama hava durumudur", "“Yazlar sıcak ve kurak geçer” uzun süreli ortalamayı anlatır"], ["İklim uzun sürelidir.", "Hangi cümle tek bir günü anlatmıyor?", "“Dün, bugün, yarın” hava olayını gösterir."]],
  ["LGS.FEN.02.04", "Kalıtım", "yeni_nesil", 5, 70, "Bezelyelerde mor çiçek aleli (M), beyaz çiçek aleline (m) baskındır. **Mm × Mm** çaprazlamasında oluşan bir bezelyenin **beyaz çiçekli** olma olasılığı yüzde kaçtır?",
    "%25", [["%0", "İki ebeveyn de m aleli taşıyor; beyaz oluşabilir."], ["%50", "Bu, melez (Mm) olma olasılığıdır."], ["%75", "Bu, mor çiçekli olma olasılığıdır."]],
    ["Olası genotipler: MM, Mm, Mm, mm", "Beyaz çiçek yalnızca mm ile oluşur", "$\\dfrac{1}{4} = \\%25$"], ["Punnett karesini çiz.", "Çekinik özellik ne zaman ortaya çıkar?", "Dört durumdan kaçı mm?"]],
  ["LGS.FEN.02.02", "DNA ve genetik kod", "kavram", 3, 40, "Bir DNA zincirinin nükleotid dizilimi **A - T - G - C - C** şeklindedir. Karşı zincirin dizilimi hangisidir?",
    "T - A - C - G - G", [["A - T - G - C - C", "Aynı nükleotidler değil, eşleri gelir."], ["G - C - A - T - T", "A ile T, G ile C eşleşir."], ["T - A - G - C - C", "G'nin karşısına C, C'nin karşısına G gelir."]],
    ["Adenin (A) ile timin (T) eşleşir", "Guanin (G) ile sitozin (C) eşleşir", "A-T-G-C-C → T-A-C-G-G"], ["Hangi nükleotidler eş?", "A'nın eşi T'dir.", "G'nin eşi C'dir."]],
  ["LGS.FEN.03.01", "Katı basıncı", "islem", 4, 55, "Ağırlığı **60 N** olan bir cismin farklı yüzeylerinin alanları 2 m² ve 5 m²'dir. Cisim zemine en fazla kaç pascal basınç uygulayabilir?",
    "30", [["12", "Büyük yüzeyi kullandın; bu en küçük basınçtır."], ["120", "Bölmek yerine çarptın."], ["300", "Büyük yüzeyle çarptın."]],
    ["$P = \\dfrac{G}{S}$", "En büyük basınç en küçük yüzeyde oluşur", "$60 \\div 2 = 30$ Pa"], ["Basınç = ağırlık / yüzey alanı.", "Yüzey küçülünce basınç ne olur?", "2 m²'lik yüzeyi kullan."]],
  ["LGS.FEN.03.02", "Sıvı basıncı", "kavram", 3, 45, "Su dolu bir kapta K, L ve M noktaları yüzeyden sırasıyla 10 cm, 25 cm ve 40 cm derinliktedir. Bu noktalardaki sıvı basınçları nasıl sıralanır?",
    "M > L > K", [["K > L > M", "Derinlik arttıkça basınç artar."], ["K = L = M", "Basınç derinliğe bağlıdır."], ["L > M > K", "En derin nokta M'dir."]],
    ["Aynı sıvıda basınç derinlikle artar", "Derinlikler: M (40) > L (25) > K (10)", "Basınçlar: M > L > K"], ["Dalgıç derine indikçe ne hisseder?", "Sıvı aynı; tek değişken derinlik.", "En derindeki noktayı bul."]],
  ["LGS.FEN.04.04", "Asitler ve bazlar", "kavram", 4, 50, "pH değeri **3** olan bir çözelti için aşağıdakilerden hangisi doğrudur?",
    "Mavi turnusol kâğıdını kırmızıya çevirir.", [["Ele kayganlık hissi verir.", "Bu, bazların özelliğidir."], ["Kırmızı turnusol kâğıdını maviye çevirir.", "Bu, bazların özelliğidir."], ["Nötr bir çözeltidir.", "Nötr çözeltinin pH değeri 7'dir."]],
    ["pH < 7 ise çözelti asittir", "Asitler mavi turnusolü kırmızıya çevirir"], ["pH 7'den küçükse çözelti nedir?", "Limon suyu gibi düşün.", "Asitler turnusolün rengini nasıl değiştirir?"]],
  ["LGS.FEN.04.03", "Kütlenin korunumu", "islem", 3, 50, "**12 g** karbon yeterli oksijenle tamamen yandığında **44 g** karbondioksit oluşuyor. Tepkimeye kaç gram oksijen girmiştir?",
    "32", [["12", "Karbonun kütlesini yazdın."], ["44", "Oluşan ürünün kütlesini yazdın."], ["56", "Çıkarmak yerine topladın."]],
    ["Kütle korunur: girenler = ürünler", "$12 + m = 44$", "$m = 32$ g"], ["Kimyasal tepkimede toplam kütle değişmez.", "Girenlerin toplamı 44 g olmalı.", "44'ten 12'yi çıkar."]],
  ["LGS.FEN.05.01", "Basit makineler", "islem", 5, 65, "Desteğin bir tarafında, desteğe **3 m** uzaklıkta **40 N**'luk kuvvet vardır. Diğer tarafta desteğe **1 m** uzaklıktaki kaç N'luk yük dengelenir? (Çubuk ağırlıksızdır.)",
    "120", [["40", "Kolların uzunluğunu hesaba katmadın."], ["80", "Kolların farkını kullandın."], ["160", "Kolların toplamını kullandın."]],
    ["Kuvvet × kuvvet kolu = yük × yük kolu", "$40\\cdot 3 = Y\\cdot 1$", "$Y = 120$ N"], ["Tahterevalliyi düşün.", "Kuvvet × kol iki tarafta eşit olmalı.", "$40\\cdot 3$ kaçtır?"]],
  ["LGS.FEN.06.01", "Besin zinciri", "yeni_nesil", 6, 80, "Ot → çekirge → kurbağa → yılan besin zincirinde her basamakta enerjinin **%10**'u aktarılmaktadır. Otlarda **50 000 kJ** enerji varsa kurbağaya kaç kJ aktarılır?",
    "500", [["50", "Yılana aktarılan enerjiyi buldun."], ["5000", "Çekirgeye aktarılan enerjiyi buldun."], ["10000", "%10 yerine beşte bir aldın."]],
    ["Çekirge: $50\\,000$'in %10'u $= 5000$ kJ", "Kurbağa: $5000$'in %10'u $= 500$ kJ"], ["Her basamakta 10'a böl.", "Ottan kurbağaya kaç basamak var?", "İki kez 10'a böl."]],
  ["LGS.FEN.06.02", "Fotosentez", "kavram", 4, 50, "Özdeş bitkiler aynı şiddette fakat farklı renkte ışıklarla aydınlatılıyor. Fotosentez hızı hangi ışıkta **en düşük** olur?",
    "Yeşil", [["Kırmızı", "Klorofil kırmızı ışığı iyi soğurur."], ["Mor", "Klorofil mor ışığı iyi soğurur."], ["Beyaz", "Beyaz ışık tüm renkleri içerir."]],
    ["Bitkiler yeşil görünür çünkü yeşil ışığı büyük ölçüde yansıtır", "Soğurulmayan ışık fotosentezde kullanılamaz"], ["Yapraklar neden yeşil görünür?", "Yansıtılan ışık kullanılamaz.", "Hangi renk en çok yansıtılır?"]],
  ["LGS.FEN.07.01", "Elektriklenme", "kavram", 4, 55, "Yünlü kumaşa sürtülen ebonit çubuk **negatif** yükle yükleniyor. Bunun nedeni aşağıdakilerden hangisidir?",
    "Kumaştan çubuğa negatif yük geçmesi", [["Çubuktan kumaşa pozitif yük geçmesi", "Katılarda pozitif yükler hareket etmez."], ["Kumaştan çubuğa pozitif yük geçmesi", "Pozitif yükler hareket etmez; ayrıca çubuk pozitif olurdu."], ["Çubukta yeni negatif yükler oluşması", "Yük yoktan var olmaz, aktarılır."]],
    ["Sürtünmeyle elektriklenmede yalnızca negatif yükler (elektronlar) hareket eder", "Çubuk negatif yük kazandığı için negatif yüklenir"], ["Hangi yükler hareket edebilir?", "Çubuk negatifse yük kazandı mı, verdi mi?", "Kumaş ne tür yük verdi?"]],
];

const LGS_TR: Ham[] = [
  ["LGS.TR.02.02", "Sözcükte anlam", "kavram", 3, 40, "“Keskin” sözcüğü aşağıdaki cümlelerin hangisinde **gerçek anlamıyla** kullanılmıştır?",
    "Keskin bıçak ekmeği kolayca böldü.", [["Keskin zekâsıyla herkesi şaşırttı.", "Zekâ için mecaz kullanım."], ["Yazıyı keskin bir dille eleştirdi.", "Dil (üslup) için mecaz kullanım."], ["Keskin bakışlarını üzerimize dikti.", "Bakış için mecaz kullanım."]],
    ["“Keskin”in gerçek anlamı: çok iyi kesen", "Yalnızca bıçak için bu anlamda kullanılmıştır"], ["“Keskin” sözünün akla gelen ilk anlamı nedir?", "Hangi cümlede bir şey gerçekten kesiyor?", "Diğerlerinde benzetme var."]],
  ["LGS.TR.03.01", "Cümlede anlam ilişkileri", "kavram", 4, 50, "Aşağıdaki cümlelerin hangisinde **amaç-sonuç** ilişkisi vardır?",
    "Sınavı kazanmak için her gün düzenli çalışıyor.", [["Yağmur yağdığı için maç ertelendi.", "Neden-sonuç ilişkisi; eylemin nedeni gerçekleşmiş."], ["Erken gelirsen birlikte gideriz.", "Koşul-sonuç ilişkisi."], ["Çok yorulduğundan hemen uyudu.", "Neden-sonuç ilişkisi."]],
    ["Amaç henüz gerçekleşmemiş bir hedeftir", "“Kazanmak amacıyla çalışıyor” diyebiliriz"], ["“İçin” yerine “amacıyla” koymayı dene.", "Hedef mi var, neden mi?", "Henüz gerçekleşmemiş olanı ara."]],
  ["LGS.TR.03.02", "Öznel - nesnel yargı", "kavram", 3, 40, "Bir romanla ilgili aşağıdaki cümlelerden hangisi **nesnel** bir yargıdır?",
    "Roman 2019'da yayımlanmıştır ve 320 sayfadır.", [["Yazarın dili insanı büyüleyecek kadar akıcı.", "Kişisel beğeni içeriyor."], ["Kitabın en etkileyici yeri son bölümüdür.", "“En etkileyici” kişiden kişiye değişir."], ["Kapağı çok zevksiz hazırlanmış.", "Kişisel görüş içeriyor."]],
    ["Nesnel yargı kanıtlanabilir", "Yayın yılı ve sayfa sayısı kontrol edilebilir bilgidir"], ["Hangisi kanıtlanabilir?", "Beğeni bildiren sözcükleri ele.", "Sayı ve tarih içeren cümleye bak."]],
  ["LGS.TR.06.01", "Fiilimsiler", "kavram", 5, 55, "Aşağıdaki cümlelerin hangisinde **sıfat-fiil** kullanılmıştır?",
    "Koşan çocuklar parka doğru gitti.", [["Koşmak ona iyi geliyordu.", "“Koşmak” isim-fiildir."], ["Koşarak eve döndü.", "“Koşarak” zarf-fiildir."], ["Çocuklar her sabah parkta koşar.", "“Koşar” çekimli fiildir, yüklemdir."]],
    ["Sıfat-fiil ekleri: -an, -ası, -mez, -ar, -dik, -ecek, -miş", "“Koşan” sözcüğü “çocuklar” ismini niteler"], ["Sıfat-fiil bir ismi niteler.", "-an/-en ekini ara.", "“Nasıl çocuklar?” sorusunu sor."]],
  ["LGS.TR.10.01", "Yazım kuralları", "kavram", 4, 45, "Aşağıdaki cümlelerin hangisinde **yazım yanlışı** yapılmıştır?",
    "Merak etme, herşey yolunda gidiyor.", [["Hiçbiri bu soruyu çözemedi.", "“Hiçbiri” bitişik yazılır; doğru."], ["Törene birçok kişi katıldı.", "“Birçok” bitişik yazılır; doğru."], ["Yarın sen de bizimle gel.", "Bağlaç olan “de” ayrı yazılır; doğru."]],
    ["“Şey” sözcüğü her zaman ayrı yazılır", "Doğrusu: her şey"], ["“Şey” sözcüğü nasıl yazılır?", "Bitişik yazılan belirsizlik sözcüklerini hatırla.", "“Herşey” mi, “her şey” mi?"]],
  ["LGS.TR.04.01", "Paragrafta ana düşünce", "paragraf", 4, 75, "Bir konuyu öğrenirken yanlış yapmaktan korkarız. Oysa yanlış, zihnin nerede takıldığını gösteren bir işarettir. Yanlışına dönüp bakan öğrenci, art arda çözdüğü on kolay sorudan öğrenemediğini tek bir yanlıştan öğrenir.\n\nBu paragrafın **ana düşüncesi** hangisidir?",
    "Yanlışlar, üzerinde düşünüldüğünde öğrenmeyi güçlendirir.", [["Başarılı öğrenciler hiç yanlış yapmaz.", "Paragraf tam tersini savunuyor."], ["Öğrenmenin tek yolu çok soru çözmektir.", "Paragraf niceliği değil, yanlışa dönmeyi övüyor."], ["Kolay sorular öğrencinin güvenini artırır.", "Paragrafta güvenden söz edilmiyor."]],
    ["“Oysa” sözcüğünden sonra yazarın asıl görüşü başlar", "Yazar, yanlışa dönüp bakmanın öğrettiğini vurgular"], ["“Oysa”dan sonraki cümleye dikkat et.", "Yazar neyi savunuyor?", "Son cümle düşünceyi özetliyor."]],
];

const TYT_MAT: Ham[] = [
  ["TYT.M.1.2", "Bölünebilme", "islem", 5, 75, "Dört basamaklı $5A2B$ sayısı **çift** olup 5 ve 9 ile tam bölünebildiğine göre $A$ kaçtır?",
    "2", [["1", "Rakamlar toplamı 8 olur; 9'un katı değil."], ["3", "Rakamlar toplamı 10 olur; 9'un katı değil."], ["4", "Rakamlar toplamı 11 olur; 9'un katı değil."], ["6", "$B = 5$ aldın; sayı çift olmalı."]],
    ["Çift ve 5'e bölünen sayının birler basamağı 0'dır: $B = 0$", "$5 + A + 2 + 0 = 7 + A$ sayısı 9'un katı olmalı", "$A = 2$"], ["Hem çift hem 5'e bölünen sayı neyle biter?", "9'a bölünme: rakamlar toplamı.", "$7 + A = 9$"]],
  ["TYT.M.2.2", "Yüzde problemleri", "yeni_nesil", 4, 60, "Etiket fiyatı **200 TL** olan bir ürüne önce %20 zam, ardından zamlı fiyat üzerinden %20 indirim yapılıyor. Son satış fiyatı kaç TL'dir?",
    "192", [["160", "Zammı uygulamadın."], ["196", "Yüzdeleri yanlış tutar üzerinden hesapladın."], ["200", "Zam ve indirimin birbirini götürdüğünü düşündün; tabanlar farklı."], ["208", "İndirimi olduğundan küçük hesapladın."]],
    ["Zamlı fiyat: $200\\cdot 1{,}2 = 240$ TL", "İndirim: $240\\cdot 0{,}2 = 48$ TL", "$240 - 48 = 192$ TL"], ["İndirim hangi fiyat üzerinden yapılıyor?", "Önce zamlı fiyatı bul.", "240'ın %20'sini çıkar."]],
  ["TYT.MAT.02.04", "İşçi problemleri", "islem", 5, 70, "Bir işi Ali tek başına **6 günde**, Berk tek başına **12 günde** bitiriyor. İkisi birlikte bu işi kaç günde bitirir?",
    "4", [["3", "Birlikte bir günde yapılan işi yanlış topladın."], ["6", "Yalnızca Ali'nin süresini yazdın."], ["9", "Sürelerin ortalamasını aldın."], ["18", "Süreleri topladın."]],
    ["Bir günde: $\\dfrac{1}{6} + \\dfrac{1}{12} = \\dfrac{3}{12} = \\dfrac{1}{4}$", "İşin dörtte biri bir günde biterse tamamı 4 günde biter"], ["Bir günde işin ne kadarı biter?", "Paydaları 12'de eşitle.", "$\\dfrac{1}{4}$'ün tersini al."]],
  ["TYT.MAT.02.06", "Hareket problemleri", "islem", 4, 60, "Aralarında **300 km** olan iki araç, saatte 70 km ve 80 km hızla aynı anda birbirine doğru hareket ediyor. Kaç saat sonra karşılaşırlar?",
    "2", [["1", "Toplam yolu iki araca ayrı ayrı bölüştürmedin."], ["3", "Hızlar toplamını 100 aldın."], ["4", "Tek aracın süresine yakın bir değer aldın."], ["30", "Hızları toplamak yerine çıkardın."]],
    ["Birbirine doğru giderken hızlar toplanır: $70 + 80 = 150$", "$300 \\div 150 = 2$ saat"], ["Araçlar birbirine yaklaşıyor.", "Bir saatte kaç km kapanır?", "300'ü 150'ye böl."]],
  ["TYT.MAT.01.08", "Mutlak değer", "islem", 5, 55, "$|x - 3| = 5$ denklemini sağlayan $x$ değerlerinin **toplamı** kaçtır?",
    "6", [["-2", "Yalnızca küçük kökü yazdın."], ["3", "Kökler ortalamasını yazdın."], ["8", "Yalnızca büyük kökü yazdın."], ["10", "Köklerin farkını aldın."]],
    ["$x - 3 = 5 \\Rightarrow x = 8$", "$x - 3 = -5 \\Rightarrow x = -2$", "$8 + (-2) = 6$"], ["Mutlak değerin iki durumu var.", "İçini 5'e ve −5'e eşitle.", "İki kökü topla."]],
  ["TYT.MAT.03.05", "Bileşke fonksiyon", "islem", 5, 60, "$f(x) = 2x + 1$ ve $g(x) = x^{2} - 3$ olduğuna göre $(f \\circ g)(2)$ kaçtır?",
    "3", [["1", "Yalnızca $g(2)$'yi buldun."], ["5", "Yalnızca $f(2)$'yi buldun."], ["6", "$f(2)$ ile $g(2)$'yi topladın."], ["22", "$(g \\circ f)(2)$'yi buldun."]],
    ["$g(2) = 4 - 3 = 1$", "$f(1) = 2\\cdot 1 + 1 = 3$"], ["Bileşkede önce içteki fonksiyon.", "$g(2)$ kaçtır?", "Sonucu $f$'te yerine yaz."]],
  ["TYT.MAT.05.03", "Kombinasyon", "islem", 4, 55, "8 kişilik bir sınıftan **3 kişilik** bir temsilci ekip kaç farklı şekilde seçilebilir?",
    "56", [["11", "Sayıları topladın."], ["24", "Sayıları çarptın."], ["28", "$C(8, 2)$'yi hesapladın."], ["336", "Sıralamayı da hesaba kattın; ekipte sıra önemsiz."]],
    ["Sıra önemsiz → kombinasyon", "$C(8, 3) = \\dfrac{8\\cdot 7\\cdot 6}{3\\cdot 2\\cdot 1}$", "$= 56$"], ["Ekipte sıra önemli mi?", "$C(8, 3)$", "$8\\cdot 7\\cdot 6$'yı $6$'ya böl."]],
  ["TYT.MAT.04.03", "İkinci dereceden denklemler", "islem", 6, 80, "$x^{2} - 5x + 6 = 0$ denkleminin köklerinin **kareleri toplamı** kaçtır?",
    "13", [["5", "Köklerin toplamını yazdın."], ["19", "$25 - 6$ yaptın; $2x_1x_2$ çıkarılmalı."], ["25", "Toplamın karesini yazdın."], ["37", "$2x_1x_2$'yi çıkarmak yerine ekledin."]],
    ["$x_1 + x_2 = 5$, $x_1 x_2 = 6$", "$x_1^{2} + x_2^{2} = 5^{2} - 2\\cdot 6$", "$25 - 12 = 13$"], ["Kökleri bulmadan da çözebilirsin.", "$(a + b)^{2} = a^{2} + b^{2} + 2ab$", "Toplam 5, çarpım 6."]],
  ["TYT.MAT.02.03", "Yaş problemleri", "islem", 5, 65, "Bir anne 36, kızı 8 yaşındadır. Kaç yıl sonra annenin yaşı kızının yaşının **3 katı** olur?",
    "6", [["4", "4 yıl sonra 40 ve 12 olur; 3 katı değil."], ["8", "8 yıl sonra 44 ve 16 olur; 3 katı değil."], ["10", "10 yıl sonra 46 ve 18 olur; 3 katı değil."], ["12", "Annenin yaşına yıl eklemeyi unuttun."]],
    ["$36 + x = 3(8 + x)$", "$36 + x = 24 + 3x$", "$2x = 12$, $x = 6$"], ["$x$ yıl sonra ikisi de $x$ yaş büyür.", "Denklemi kur: anne = 3 × kız.", "Parantezi açmayı unutma."]],
  ["TYT.MAT.01.10", "Köklü sayılar", "islem", 5, 60, "$\\sqrt{50} + \\sqrt{18} - \\sqrt{8}$ işleminin sonucu aşağıdakilerden hangisidir?",
    "$6\\sqrt{2}$", [["$\\sqrt{60}$", "Kök içlerini doğrudan toplayıp çıkardın."], ["$10\\sqrt{2}$", "Son terimi çıkarmak yerine ekledin."], ["$8\\sqrt{2}$", "$\\sqrt{8}$'i çıkarmayı unuttun."], ["$6$", "Kökü sonuca yazmadın."]],
    ["$\\sqrt{50} = 5\\sqrt{2}$, $\\sqrt{18} = 3\\sqrt{2}$, $\\sqrt{8} = 2\\sqrt{2}$", "$(5 + 3 - 2)\\sqrt{2} = 6\\sqrt{2}$"], ["Hepsini $a\\sqrt{2}$ biçiminde yaz.", "$50 = 25\\cdot 2$", "Katsayıları topla, çıkar."]],
];

const TYT_FIZ: Ham[] = [
  ["TYT.FIZ.02.02", "Hareket", "islem", 4, 50, "Durgun hâlden harekete geçen bir araç **4 m/s²** sabit ivmeyle hızlanıyor. 5 saniye sonra hızı kaç m/s olur?",
    "20", [["1,25", "İvmeyi süreye böldün."], ["9", "İvme ile süreyi topladın."], ["10", "Ortalama hızı buldun."], ["50", "Aldığı yolu hesapladın."]],
    ["$v = v_0 + a\\cdot t$", "$v = 0 + 4\\cdot 5 = 20$ m/s"], ["İlk hız sıfır.", "Her saniye hız 4 m/s artar.", "5 saniyede ne kadar artar?"]],
  ["TYT.FIZ.05.02", "Ohm yasası", "islem", 3, 40, "Uçları arasındaki potansiyel fark **12 V**, direnci **4 Ω** olan bir iletkenden geçen akım kaç amperdir?",
    "3", [["0,33", "Direnci potansiyel farka böldün."], ["8", "Çıkardın."], ["16", "Topladın."], ["48", "Çarptın."]],
    ["$V = I\\cdot R$", "$I = 12 \\div 4 = 3$ A"], ["Ohm yasası: $V = I\\cdot R$", "Akımı yalnız bırak.", "12'yi 4'e böl."]],
  ["TYT.FIZ.01.02", "Özkütle", "islem", 3, 40, "Kütlesi **240 g**, hacmi **80 cm³** olan bir cismin özkütlesi kaç g/cm³'tür?",
    "3", [["0,33", "Hacmi kütleye böldün."], ["160", "Çıkardın."], ["320", "Topladın."], ["19200", "Çarptın."]],
    ["$d = \\dfrac{m}{V}$", "$240 \\div 80 = 3$ g/cm³"], ["Özkütle birim hacmin kütlesidir.", "Birim g/cm³ → g'ı cm³'e böl.", "$240 \\div 80$"]],
];

const TYT_TR: Ham[] = [
  ["TYT.TR.05.04", "Anlatım bozukluğu", "kavram", 4, 50, "Aşağıdaki cümlelerin hangisinde **anlatım bozukluğu** vardır?",
    "Yaklaşık üç kilometre kadar yürüdük.", [["Kitabı bitirip kütüphaneye teslim etti.", "Cümle doğru kurulmuş."], ["Toplantı yarın saat onda başlayacak.", "Cümle doğru kurulmuş."], ["Çocuklar bütün gün bahçede oynadı.", "Cümle doğru kurulmuş."], ["Bu konuyu öğretmenimize soralım.", "Cümle doğru kurulmuş."]],
    ["“Yaklaşık” ile “kadar” aynı anlamı verir", "Birini kullanmak yeterlidir: gereksiz sözcük"], ["Aynı anlamı veren iki sözcük ara.", "Birini çıkarınca anlam değişiyor mu?", "“Yaklaşık” ve “kadar”a bak."]],
  ["TYT.TR.03.01", "Ses olayları", "kavram", 4, 45, "Aşağıdaki sözcüklerin hangisinde **ünsüz yumuşaması** vardır?",
    "kitabı", [["simitçi", "Ünsüz benzeşmesi (sertleşme) var."], ["burnu", "Ünlü düşmesi var."], ["hissi", "Ünsüz türemesi var."], ["evler", "Ses olayı yok."]],
    ["kitap + ı → kitabı", "“p” sesi iki ünlü arasında “b”ye dönüşür"], ["p, ç, t, k → b, c, d, g/ğ", "Sözcüklerin köklerini yaz.", "kitap → ?"]],
  ["TYT.T.1.1", "Paragrafta ana düşünce", "paragraf", 4, 75, "Şehirler büyüdükçe sokaklar genişledi ama komşuluk daraldı. Aynı binada yıllarca oturup birbirinin adını bilmeyen insanlar var. Kalabalıklaştık; fakat yan yana durmak, bir arada olmak anlamına gelmiyor.\n\nBu parçada asıl anlatılmak istenen nedir?",
    "Kentleşme, insanlar arasındaki yakınlığı azaltmıştır.", [["Şehirlerdeki sokaklar daha da genişletilmelidir.", "Sokaklar yalnızca karşılaştırma için anılmış."], ["Küçük yerleşim yerlerinde yaşam daha ucuzdur.", "Parçada geçim konusu yok."], ["Kalabalık şehirlerde insanlar daha mutludur.", "Parça tam tersini sezdiriyor."], ["Apartmanda yaşamak daha güvenlidir.", "Güvenlikten söz edilmiyor."]],
    ["“Ama”dan sonra asıl düşünce gelir: komşuluk daraldı", "Son cümle bunu pekiştirir"], ["“Ama” ve “fakat”tan sonrasına bak.", "Yazar neden yakınıyor?", "“Bir arada olmak” ne demek?"]],
];

const HARFLER: readonly Sik[] = ["A", "B", "C", "D", "E"];
const sayi = (m: string): number => (/^[%-]?\d+([.,]\d+)?$/.test(m) ? Number(m.replace("%", "").replace(",", ".")) : Number.NaN);

/** Şıkları dizer: sayısal şıklar küçükten büyüğe, diğerleri sıraya göre döndürülerek. */
function kur(ham: Ham[], sinav: DemoSoru["sinav"], ders: DemoSoru["ders"], kayma: number): DemoSoru[] {
  return ham.map(([kod, konu, tip, zorluk, sureSn, govde, dogru, yanlis, cozum, ipucu], i) => {
    let liste: Array<[string, string | null]> = [[dogru, null], ...yanlis];
    if (liste.every(([m]) => !Number.isNaN(sayi(m)))) liste.sort((a, b) => sayi(a[0]) - sayi(b[0]));
    else {
      const n = (i * 3 + kayma) % liste.length;
      liste = [...liste.slice(n), ...liste.slice(0, n)];
    }
    const siklar: DemoSoru["siklar"] = {};
    const celdirici: DemoSoru["celdirici"] = {};
    let harf: Sik = "A";
    liste.forEach(([m, neden], j) => {
      const h = HARFLER[j] ?? "E";
      siklar[h] = m;
      if (neden === null) harf = h;
      else celdirici[h] = neden;
    });
    return { kod, sinav, ders, konu, tip, zorluk, sureSn, govde, siklar, dogru: harf, cozum, celdirici, ipucu };
  });
}

export const DEMO_SORULAR: readonly DemoSoru[] = [
  ...kur(LGS_MAT, "LGS", "matematik", 1),
  ...kur(LGS_FEN, "LGS", "fen", 2),
  ...kur(LGS_TR, "LGS", "turkce", 1),
  ...kur(TYT_MAT, "TYT", "matematik", 3),
  ...kur(TYT_FIZ, "TYT", "fizik", 0),
  ...kur(TYT_TR, "TYT", "turkce", 2),
];

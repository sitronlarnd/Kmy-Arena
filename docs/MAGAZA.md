# App Store'a yükleme

Mac gerekmez. Uygulama GitHub Actions'ta derlenir, TestFlight'a gider; mağaza sayfasını ikinci bir iş doldurur. KMYAI uygulamasında kullandığın Apple hesabı ve API anahtarı burada da geçerlidir.

| Ne | Nerede |
|---|---|
| Uygulama kimliği | `cloud.kmyai.arena` |
| Ad, alt başlık, açıklama, anahtar kelimeler | `apps/mobile/magaza/metin/tr/` |
| Ekran görüntüleri (6,9" iPhone, 1320×2868, 8 adet) | `apps/mobile/magaza/ekran/tr/` |
| İnceleme notu ve deneme hesabı | `apps/mobile/magaza/metin/review_information/` |
| Derleme → TestFlight | `.github/workflows/ios.yml` |
| Mağaza sayfası → App Store Connect | `.github/workflows/ios-magaza.yml` |

## Adımlar

**1. Önce sunucu.** Uygulama `arena-api.kmyai.cloud` adresine bağlanır; `sunucu/BENIOKU.md` tamamlanmış olmalı. Apple'ın inceleyeceği örnek dershane de yüklü olmalı: GitHub → Actions → **Supabase'e yükle** → `yayin_dosya` = `04_ornek_dershane.sql`.

**2. Uygulama kaydı (bir kez, elle).**
- developer.apple.com → Identifiers → **+** → App IDs → Bundle ID `cloud.kmyai.arena`. Push Notifications şimdilik gerekmez.
- App Store Connect → Apps → **+** → New App: iOS, ad `KMY Arena: LGS ve YKS Soruları`, dil Turkish, Bundle ID `cloud.kmyai.arena`, SKU `kmy-arena`.

**3. Gizli değerler.** GitHub → Kmy-Arena → Settings → Secrets and variables → Actions:

| Ad | Değer |
|---|---|
| `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` | `ai-sohbet` deposundakilerin aynısı |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `INCELEME_SIFRE` | Örnek dershanenin şifresi |
| `INCELEME_AD`, `INCELEME_SOYAD`, `INCELEME_EPOSTA`, `INCELEME_TELEFON` | Apple'ın sana ulaşacağı kişi (telefon `+90…` biçiminde) |

**4. Derle.** Actions → **iOS TestFlight** → Run workflow. TestFlight'a düşünce telefonunda aç, `ogrenci@kuzeyfener.demo` ile giriş yapıp birkaç soru çöz.

**5. Mağaza sayfasını doldur.** Actions → **iOS mağaza sayfası** → sürüm `1.0.0`, "İncelemeye de gönder" kapalı.

**6. App Store Connect'te elle kalanlar.**
- **App Privacy:** Privacy Policy `https://arena.kmyai.cloud/gizlilik`. Toplanan veriler, hepsi "App Functionality", kimliğe bağlı, izleme yok: Name, Email Address, User ID, Other User Content (topluluk ve klan sohbeti), Product Interaction (çözülen sorular).
- **Age Rating:** Formda "User-Generated Content" ve "Messaging and Chat" için **evet**; şiddet, kumar, reklam için **hayır**. Kids Category seçme.
- **Pricing:** Free. **Availability:** Türkiye.
- **EU DSA** sorusu çıkarsa, yalnızca Türkiye'de yayınlıyorsan AB ülkelerini kapalı bırak.

**7. Gönder.** Derlenen sürümü 1.0.0 sayfasında seç ve **Add for Review** de.

## Apple neye bakar

| Kural | Durum |
|---|---|
| 2.1 Çalışan deneme hesabı | Örnek dershanede öğrenci ve veli hesabı var; veli `veli@kuzeyfener.demo` |
| 1.2 Kullanıcı içeriği | Kelime ve kişisel bilgi filtresi, şikâyet, **engelleme**, personel incelemesi, koşullarda uygunsuz içerik maddesi |
| 5.1.1(v) Hesap silme | Profil → Hesabımı sil |
| 3.1.1 Satın alma | Yok. Altın yalnızca soru çözerek kazanılır; uygulamada fiyat ya da satış bağlantısı yoktur |
| 5.1.2 İzleme | Yok, reklam yok |
| 3.2 Kurumsal uygulama | Risk: Apple "yalnızca belirli kurumlara" derse, yanıt: lisans birden çok dershaneye açık, herkes sitedeki formdan başvurabilir |

Örnek dershanenin verisi bugünün tarihine göre kurulur. İnceleme uzarsa `04_ornek_dershane.sql` yeniden çalıştırılır; hesaplar ve şifre değişmez.

## Bilinen eksikler

- **Anlık bildirim ilk sürümde kapalı.** Açmak için Expo hesabında proje (`eas init`), Apple Push anahtarı ve derlemede push izni gerekir. Uygulama bildirimsiz tam çalışır.
- **iPad:** iPhone uygulaması olarak açılır, ayrı iPad ekranı yoktur (`supportsTablet: false`).
- Derleme işi ilk kez senin gizli değerlerinle çalışacak; burada Mac olmadığı için yalnızca iOS projesinin üretilmesi denendi.

## Ekran görüntülerini yenileme

Yerel yığın, örnek dershane ve web derlemesi açıkken:

```bash
node apps/mobile/magaza/ekran-uret.mjs
```

## Google Play

`apps/mobile/eas.json` içindeki `magaza` profili Android paketi (`.aab`) üretir; Expo hesabı gerekir. Metinler aynıdır, kısa açıklama (80 karakter): "LGS ve YKS soruları, düello ve klan savaşları. Dershane davet koduyla girilir."

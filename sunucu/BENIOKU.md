# KMY Arena'yı kendi sunucunda çalıştırma

Arena, KMYAI ile **aynı sunucuda ama ondan bağımsız** çalışır: kendi klasörü (`/opt/kmy-arena`), kendi Docker konteynerleri, kendi portları (yalnızca `127.0.0.1`: 3111–3114), kendi alan adları ve kendi Nginx dosyası vardır. KMYAI'nin dosyalarına, `.env`'sine, pm2 süreçlerine ve Redis'ine dokunmaz. Arena'yı durdurmak KMYAI'yi, KMYAI'yi yeniden başlatmak Arena'yı etkilemez.

| Konteyner | Ne yapar | Alan adı | Üst sınır |
|---|---|---|---|
| `kmy-arena-site` | Tanıtım sitesi, `/demo`, gizlilik, destek | arena.kmyai.cloud | 384 MB |
| `kmy-arena-uygulama` | Öğrenci uygulamasının web sürümü | arena-app.kmyai.cloud | 64 MB |
| `kmy-arena-panel` | Merkez, dershane ve öğretmen panelleri | arena-panel.kmyai.cloud | 768 MB |
| `kmy-arena-api` | API | arena-api.kmyai.cloud | 768 MB |
| `kmy-arena-zamanlayici` | Vercel Cron'un yerine geçer | — | 96 MB |

Veritabanı ve giriş sistemi Supabase'de kalır; sunucuya veritabanı kurulmaz.

## İlk kurulum

**1. Veritabanı.** GitHub → Actions → **Supabase'e yükle** → Run workflow (alanları boş bırak).

**2. Cloudflare → DNS.** Dört A kaydı ekle, hepsi sunucunun IP'sine: `arena`, `arena-app`, `arena-panel`, `arena-api`. Kurulum bitene kadar bulut simgesi **gri** (DNS only) kalsın.

**3. Sunucuda tek komut.** Supabase → Project Settings → API sayfasındaki üç değeri sorar, derler, başlatır, alan adlarını ve HTTPS'i açar. Yarıda kalırsa aynı komut kaldığı yerden sürer:

```bash
git clone https://github.com/sitronlarnd/Kmy-Arena.git /opt/kmy-arena 2>/dev/null; cd /opt/kmy-arena && git pull && bash sunucu/kur.sh hepsi
```

Depo gizliye alınırsa önce sunucuya salt okunur bir deploy anahtarı eklemek gerekir (`ssh-keygen`, GitHub → Settings → Deploy keys).

Derleme en çok 2 çekirdek ve 3,5 GB bellek kullanır. Nginx ayarı hatalı çıkarsa kendini geri alır, KMYAI'nin sitesi açık kalır. Soru havuzu ilk açılışta kendiliğinden dolar.

**4. Cloudflare'de** dört kaydın bulutunu turuncuya çevir. SSL modu "Full (strict)" olmalı.

**5. Supabase → Authentication → URL Configuration:** Site URL `https://arena-app.kmyai.cloud`, Redirect URLs'e `https://arena-panel.kmyai.cloud/**` ekle.

**6. Örnek dershane.** Havuz dolunca **Supabase'e yükle** işini `yayin_dosya` = `04_ornek_dershane.sql` ile çalıştır.

**7. Vercel'i kapat.** Dört adres açılıyorsa Vercel'deki Arena projelerini sil ya da duraklat. İkisi birden açık kalırsa zamanlanmış işler (bildirim, lig kapanışı) iki kez çalışır.

## Güncelleme

```bash
cd /opt/kmy-arena && git pull && bash sunucu/kur.sh
```

## Günlük işler

```bash
cd /opt/kmy-arena && bash sunucu/kur.sh durum
```

```bash
docker logs --tail 100 kmy-arena-api
```

```bash
docker logs --tail 50 kmy-arena-zamanlayici
```

- `sunucu/.env` içindeki alan adı, Supabase adresi, unvan ya da destek adresi değişirse `bash sunucu/kur.sh` yeniden çalıştırılmalı; bu değerler derlemeye girer.
- Yalnızca e-posta ayarları değiştiyse: `docker compose -f sunucu/docker-compose.yml up -d api`.
- Geri dönüş: `git checkout <önceki sürüm>` ve `bash sunucu/kur.sh`.
- Tamamen kaldırma: `bash sunucu/kur.sh kaldir`, ardından `/etc/nginx/sites-enabled/kmy-arena.conf` dosyasını sil ve `nginx -t && systemctl reload nginx`.

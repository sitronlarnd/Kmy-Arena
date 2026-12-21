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

**0. Veritabanı.** Kod `main` dalına alındıktan sonra GitHub → Actions → **Supabase'e yükle** → Run workflow (alanları boş bırak). Yeni tabloları ekler; sunucu bundan sonra kurulmalı.

**1. Cloudflare → DNS.** Dört A kaydı ekle, hepsi sunucunun IP'sine: `arena`, `arena-app`, `arena-panel`, `arena-api`. Kurulum bitene kadar bulut simgesi **gri** (DNS only) kalsın.

**2. Depo anahtarı.** Sunucudaki KMYAI anahtarı yalnızca o depoyu açar; Arena için ayrı bir anahtar gerekir:

```bash
ssh-keygen -t ed25519 -N "" -f ~/.ssh/kmy_arena_deploy && cat ~/.ssh/kmy_arena_deploy.pub
```

Çıkan satırı GitHub → Kmy-Arena → Settings → Deploy keys → Add deploy key bölümüne yapıştır (yazma izni verme).

**3. İndir.**

```bash
GIT_SSH_COMMAND="ssh -i ~/.ssh/kmy_arena_deploy -o IdentitiesOnly=yes" git clone git@github.com:sitronlarnd/Kmy-Arena.git /opt/kmy-arena && git -C /opt/kmy-arena config core.sshCommand "ssh -i ~/.ssh/kmy_arena_deploy -o IdentitiesOnly=yes"
```

**4. Ayar dosyası.** Supabase → Project Settings → API sayfasındaki üç değeri yaz (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`):

```bash
cd /opt/kmy-arena && cp sunucu/.env.ornek sunucu/.env && chmod 600 sunucu/.env && nano sunucu/.env
```

**5. Kur.** Derleme en çok 2 çekirdek ve 3,5 GB bellek kullanır:

```bash
cd /opt/kmy-arena && bash sunucu/kur.sh
```

**6. Alan adları ve HTTPS.** Yalnızca bir kez. Ayar hatalıysa kendini geri alır, KMYAI'nin sitesi açık kalır:

```bash
cd /opt/kmy-arena && bash sunucu/kur.sh nginx
```

**7. Cloudflare'de** dört kaydın bulutunu turuncuya çevir. SSL modu "Full (strict)" olmalı.

**8. Supabase → Authentication → URL Configuration:** Site URL `https://arena-app.kmyai.cloud`, Redirect URLs'e `https://arena-panel.kmyai.cloud/**` ekle.

**9. Soruları ve örnek dershaneyi yükle.** Panelde Merkez → Soru havuzu → **Bütün havuzu doldur**. Bitince GitHub'da **Supabase'e yükle** işini bu kez `yayin_dosya` = `04_ornek_dershane.sql` ile çalıştır.

**10. Vercel'i kapat.** Dört adres açılıyorsa Vercel'deki Arena projelerini sil ya da duraklat. İkisi birden açık kalırsa zamanlanmış işler (bildirim, lig kapanışı) iki kez çalışır.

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

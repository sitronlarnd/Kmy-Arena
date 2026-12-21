#!/usr/bin/env bash
# KMY Arena'yı bu sunucuya kurar ya da günceller. KMYAI'nin dosyalarına, konteynerlerine ve pm2 süreçlerine dokunmaz.
#
#   bash sunucu/kur.sh          # derle ve başlat (güncellemede de aynı komut)
#   bash sunucu/kur.sh hepsi    # ilk kurulum: bilgileri sorar, kurar, alan adlarını açar
#   bash sunucu/kur.sh nginx    # alan adlarını Nginx'e ekle ve HTTPS sertifikası al (bir kez)
#   bash sunucu/kur.sh durum    # konteynerler ve sağlık
#   bash sunucu/kur.sh kaldir   # Arena konteynerlerini durdurup sil (veriler Supabase'de kalır)
set -euo pipefail
cd "$(dirname "$0")"
hata() { echo "✖ $*" >&2; exit 1; }
command -v docker >/dev/null || hata "Docker kurulu değil."
[ -f .env ] || cp .env.ornek .env
chmod 600 .env
oku() { sed -n "s/^$1=//p" .env | tail -1; }
yaz() { local g; g="$(mktemp)"; A="$1" D="$2" awk 'index($0, ENVIRON["A"] "=") == 1 { print ENVIRON["A"] "=" ENVIRON["D"]; next } { print }' .env > "$g"; cat "$g" > .env; rm -f "$g"; }
# Boş Supabase değerleri tek tek sorulur; yapıştırılan anahtar ekranda görünmez.
if [ -t 0 ]; then
  for d in SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY; do
    while [ -z "$(oku $d)" ]; do
      case $d in
        SUPABASE_URL) read -rp "Supabase Project URL (https://….supabase.co): " v; v="$(printf %s "$v" | tr -d '[:space:]')"; v="${v%/}"; [[ "$v" =~ ^https://[a-z0-9.-]+$ ]] || { echo "  https:// ile başlayan adresi yapıştır."; continue; } ;;
        *) [ $d = SUPABASE_ANON_KEY ] && ad="anon public (ya da publishable)" || ad="service_role (ya da secret)"
           read -rsp "Supabase $ad anahtarı (yapıştırınca görünmez, Enter'a bas): " v; echo; v="$(printf %s "$v" | tr -d '[:space:]')"
           [ "${#v}" -ge 30 ] || { echo "  Anahtar eksik görünüyor, yeniden yapıştır."; continue; } ;;
      esac
      yaz $d "$v"
    done
  done
fi
[ -n "$(oku CRON_SECRET)" ] || { SIR="$(openssl rand -hex 24)"; if grep -q '^CRON_SECRET=' .env; then sed -i "s/^CRON_SECRET=.*/CRON_SECRET=$SIR/" .env; else echo "CRON_SECRET=$SIR" >> .env; fi; }
for d in SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY ALAN_SITE ALAN_PANEL ALAN_API ALAN_UYGULAMA; do [ -n "$(oku $d)" ] || hata "sunucu/.env içinde $d boş."; done
DC=(docker compose -f docker-compose.yml)
SERVISLER=(api panel site uygulama zamanlayici)

saglik() {
  local kotu=0
  for s in api:PORT_API:/api/saglik panel:PORT_PANEL:/giris site:PORT_SITE:/ uygulama:PORT_UYGULAMA:/; do
    IFS=: read -r ad degisken yol <<<"$s"
    local k; k="$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "http://127.0.0.1:$(oku "$degisken")$yol" || true)"
    [ "$k" = 200 ] && echo "  ✔ $ad" || { echo "  ✖ $ad ($k)  →  docker logs kmy-arena-$ad"; kotu=1; }
  done
  return $kotu
}

case "${1:-kur}" in
  hepsi)
    bash ./kur.sh kur
    bash ./kur.sh nginx
    ;;
  kur)
    # Port başka bir programdaysa dur.
    for p in PORT_API PORT_PANEL PORT_SITE PORT_UYGULAMA; do
      n="$(oku $p)"
      if ss -ltnH "sport = :$n" 2>/dev/null | grep -q . && ! docker ps --filter name=kmy-arena- --format '{{.Ports}}' | grep -q ":$n->"; then
        hata "$n portunu başka bir program kullanıyor. sunucu/.env içinde $p değerini değiştir."
      fi
    done
    bos=$(df -Pk /var/lib/docker 2>/dev/null | awk 'NR==2{print int($4/1048576)}'); [ "${bos:-99}" -ge 8 ] || hata "Diskte $bos GB yer var; en az 8 GB gerekli."
    # Derleme ayrı ve sınırlı bir kutuda: en çok 2 çekirdek, 3,5 GB bellek. KMYAI yavaşlamasın.
    if [ -z "${BUILDX_BUILDER:-}" ]; then
      docker buildx inspect kmy-arena >/dev/null 2>&1 || docker buildx create --name kmy-arena --driver docker-container \
        --driver-opt "cpu-quota=200000" --driver-opt "cpu-period=100000" --driver-opt "memory=3500m" >/dev/null
      export BUILDX_BUILDER=kmy-arena
    fi
    for s in "${SERVISLER[@]}"; do echo "• $s derleniyor"; "${DC[@]}" build "$s"; done
    echo "• Başlatılıyor"; "${DC[@]}" up -d --wait --wait-timeout 180 || true
    docker image prune -f --filter "label=proje=kmy-arena" >/dev/null 2>&1 || true
    # Yalnızca Arena'nın eski imajları ve kendi derleme önbelleği temizlenir.
    docker buildx prune -f --max-used-space 6gb >/dev/null 2>&1 || true
    saglik && echo "✔ KMY Arena çalışıyor." || hata "Bir servis açılmadı; yukarıdaki günlüğe bak."
    ;;
  nginx)
    command -v nginx >/dev/null || hata "Nginx kurulu değil."
    D=/etc/nginx/sites-available/kmy-arena.conf; B=/etc/nginx/sites-enabled/kmy-arena.conf
    blok() { cat <<N
server {
  listen 80;
  listen [::]:80;
  server_name $1;
  client_max_body_size 12m;
  location / {
    proxy_pass http://127.0.0.1:$2;
    proxy_http_version 1.1;
    proxy_set_header Host \$host;
    proxy_set_header X-Forwarded-Host \$host;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_set_header X-Forwarded-For \$remote_addr;
    proxy_read_timeout 300s;
  }
}
N
    }
    # Dosya varsa dokunulmaz (certbot içine HTTPS yazmıştır); yalnızca eksik sertifikalar tamamlanır.
    if [ ! -e "$D" ]; then
    { echo "# KMY Arena — sunucu/kur.sh nginx üretti"; blok "$(oku ALAN_SITE)" "$(oku PORT_SITE)"; blok "$(oku ALAN_UYGULAMA)" "$(oku PORT_UYGULAMA)"; blok "$(oku ALAN_PANEL)" "$(oku PORT_PANEL)"; blok "$(oku ALAN_API)" "$(oku PORT_API)"; } > "$D"
    ln -sf "$D" "$B"
    if ! nginx -t; then rm -f "$B" "$D"; hata "Nginx ayarı geçersiz; eklenen dosya geri alındı, KMYAI etkilenmedi."; fi
    systemctl reload nginx
    fi
    command -v certbot >/dev/null || hata "Certbot yok; sertifika elle alınmalı."
    for a in ALAN_SITE ALAN_UYGULAMA ALAN_PANEL ALAN_API; do certbot --nginx --redirect --keep-until-expiring --non-interactive --agree-tos -d "$(oku $a)" || hata "$(oku $a) için sertifika alınamadı. Cloudflare'de DNS kaydını ve bulutun gri (DNS only) olduğunu kontrol et, sonra aynı komutu yeniden çalıştır."; done
    echo "✔ Hazır: https://$(oku ALAN_SITE)"
    ;;
  durum) "${DC[@]}" ps; saglik ;;
  kaldir) "${DC[@]}" down; echo "✔ Arena konteynerleri silindi. Nginx dosyası: /etc/nginx/sites-enabled/kmy-arena.conf" ;;
  *) hata "Bilinmeyen komut: $1" ;;
esac

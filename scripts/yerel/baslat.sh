#!/usr/bin/env bash
# Yerel tam yığın: Postgres 16 + Supabase Auth (GoTrue) + PostgREST (Docker) + ağ geçidi.
# Migration'ları, müfredatı ve demo verisini yükler; .env.yerel dosyasını yazar.
#
#   bash scripts/yerel/baslat.sh          # kur ve ağ geçidini aç (Ctrl+C ile durur)
#   bash scripts/yerel/baslat.sh --durdur # konteynerleri sil
#
# Yalnızca kendi açtığı kmy-yerel-* konteynerlerine dokunur; canlı veritabanına bağlanmaz.
set -euo pipefail
KOK="$(cd "$(dirname "$0")/../.." && pwd)"
sil() { docker rm -f kmy-yerel-rest kmy-yerel-auth kmy-yerel-db >/dev/null 2>&1 || true; }
sil
[[ "${1:-}" == "--durdur" ]] && { echo "✔ Durduruldu"; exit 0; }

# Yalnızca yerelde geçerli, herkese açık test sırrı
SIR="yerel-gelistirme-sirri-en-az-otuz-iki-karakter"
jeton() { node -e '
const c=require("node:crypto"),b=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
const g=b({alg:"HS256",typ:"JWT"})+"."+b({role:process.argv[1],iss:"supabase",iat:1700000000,exp:2000000000});
console.log(g+"."+c.createHmac("sha256",process.argv[2]).update(g).digest("base64url"))' "$1" "$SIR"; }
ANON="$(jeton anon)"; SERVIS="$(jeton service_role)"

echo "• Postgres"
docker run -d --name kmy-yerel-db --network host -e POSTGRES_PASSWORD=postgres postgres:16 -p 54322 -c listen_addresses=127.0.0.1 >/dev/null
export PGPASSWORD=postgres
PSQL=(psql "postgresql://postgres@127.0.0.1:54322/postgres" -X -q -v ON_ERROR_STOP=1)
until "${PSQL[@]}" -c "select 1" >/dev/null 2>&1; do sleep 0.5; done
"${PSQL[@]}" >/dev/null <<'SQL'
create schema extensions; create schema auth;
create role anon nologin noinherit; create role authenticated nologin noinherit; create role service_role nologin noinherit bypassrls;
create role authenticator login password 'postgres' noinherit; grant anon, authenticated, service_role to authenticator;
create role supabase_auth_admin login superuser password 'postgres'; alter role supabase_auth_admin set search_path = auth;
grant usage on schema public, extensions, auth to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
SQL

echo "• Auth"
docker run -d --name kmy-yerel-auth --network host \
  -e GOTRUE_API_HOST=127.0.0.1 -e GOTRUE_API_PORT=9999 -e API_EXTERNAL_URL=http://127.0.0.1:54321/auth/v1 \
  -e GOTRUE_DB_DRIVER=postgres -e DATABASE_URL="postgres://supabase_auth_admin:postgres@127.0.0.1:54322/postgres" \
  -e GOTRUE_SITE_URL=http://localhost:3000 -e GOTRUE_JWT_SECRET="$SIR" -e GOTRUE_JWT_EXP=3600 -e GOTRUE_JWT_AUD=authenticated \
  -e GOTRUE_JWT_ADMIN_ROLES=service_role -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated -e GOTRUE_MAILER_AUTOCONFIRM=true \
  -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_MFA_TOTP_ENROLL_ENABLED=true -e GOTRUE_MFA_TOTP_VERIFY_ENABLED=true \
  supabase/gotrue:v2.177.0 >/dev/null
for _ in $(seq 60); do curl -sf http://127.0.0.1:9999/health >/dev/null && break; sleep 0.5; done
curl -sf http://127.0.0.1:9999/health >/dev/null || { docker logs kmy-yerel-auth | tail; exit 1; }
"${PSQL[@]}" -c "grant execute on all functions in schema auth to anon, authenticated, service_role" >/dev/null

echo "• Migration, müfredat, demo verisi"
SUPABASE_DB_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres" bash "$KOK/scripts/db-yukle.sh" --seed | tail -1

docker run -d --name kmy-yerel-rest --network host -e PGRST_SERVER_HOST=127.0.0.1 -e PGRST_SERVER_PORT=3999 \
  -e PGRST_DB_URI="postgres://authenticator:postgres@127.0.0.1:54322/postgres" -e PGRST_DB_SCHEMAS=public \
  -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET="$SIR" postgrest/postgrest:v13.0.4 >/dev/null

cat > "$KOK/.env.yerel" <<ENV
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=$ANON
SUPABASE_SERVICE_ROLE_KEY=$SERVIS
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON
NEXT_PUBLIC_API_URL=http://localhost:3001
EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=$ANON
EXPO_PUBLIC_API_URL=http://localhost:3001
CRON_SECRET=yerel-cron-sirri-1234
MERKEZ_IKI_ADIM=kapali
ENV
echo "✔ Hazır. Uygulamalar: set -a; . ./.env.yerel; set +a; pnpm dev"
exec node "$KOK/scripts/yerel/ag-gecidi.mjs"

#!/usr/bin/env bash
# Tanıtım sitesindeki /demo sayfasının verisini örnek dershaneden (04_ornek_dershane.sql) çıkarır.
# Kullanım: bash scripts/demo-verisi.sh   (yerel yığın açıkken; veritabanı: PG değişkeni)
set -euo pipefail
PG="${PG:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"
KOK="$(cd "$(dirname "$0")/.." && pwd)"
psql "$PG" -v ON_ERROR_STOP=1 -qAt > "$KOK/apps/landing/app/demo/veri.json" <<'SQL'
begin;
create function pg_temp.ol(e text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', app.sabit_uuid('kullanici:' || e || '@kuzeyfener.demo'), 'role', 'authenticated')::text, true) $$;
create temp table cikti (ad text, deger jsonb);
select pg_temp.ol('ogretmen') \g /dev/null
insert into cikti
with a as (select public.panel_sinif_analiz(app.sabit_uuid('sinif:kf-8-A')) j),
o as (select (e.value ->> 'id') id, e.value v, e.ordinality::int - 1 i from a, jsonb_array_elements(j -> 'ogrenciler') with ordinality e),
k as (select (e.value ->> 'id') id, e.value v, row_number() over (order by e.ordinality)::int - 1 i from a, jsonb_array_elements(j -> 'kazanimlar') with ordinality e),
h as (select h.value ->> 0 o, h.value ->> 1 k, h.value ->> 2 u, (h.value ->> 3)::int oran, (h.value ->> 4)::int n from a, jsonb_array_elements(j -> 'hucreler') h)
select 'sinif', jsonb_build_object(
  'ogrenciler', (select jsonb_agg(jsonb_build_object('ad', v ->> 'ad', 'soru', v -> 'soru7', 'dogruluk', v -> 'dogruluk', 'seviye', v -> 'seviye') order by i) from o),
  'konular', (select jsonb_agg(jsonb_build_object('ad', rtrim(v ->> 'aciklama', '.'), 'ders', v ->> 'ders') order by i) from k),
  'hucreler', (select jsonb_agg(jsonb_build_array(o.i, k.i, h.u, h.oran, h.n) order by o.i, k.i) from h join o on o.id = h.o join k on k.id = h.k),
  'zayif', (select jsonb_agg(jsonb_build_object('konu', rtrim(z ->> 'aciklama', '.'), 'ders', z ->> 'ders', 'yanlis', z -> 'yanlis_orani', 'cevap', z -> 'cozulen')) from (select z from a, jsonb_array_elements(j -> 'zayif') z where (z ->> 'cozulen')::int >= 20 limit 4) x));
select pg_temp.ol('kurucu') \g /dev/null
insert into cikti select 'ozet', public.panel_dershane_ozet() - 'gelisenler' - 'lisans' - 'klan_savaslari';
insert into cikti select 'riskliler', (select jsonb_agg(jsonb_build_object('ad', r ->> 'ad', 'puan', r -> 'puan', 'nedenler', r -> 'nedenler')) from jsonb_array_elements(public.panel_rehberlik() -> 'riskliler') r);
select pg_temp.ol('ogrenci') \g /dev/null
insert into cikti select 'gelisim', public.gelisimim() - 'calisilacak' - 'guclu';
select pg_temp.ol('veli') \g /dev/null
insert into cikti select 'veli', (select x - 'id' from jsonb_array_elements(public.veli_ozet()) x limit 1);
select jsonb_object_agg(ad, deger) from cikti;
rollback;
SQL
wc -c "$KOK/apps/landing/app/demo/veri.json"

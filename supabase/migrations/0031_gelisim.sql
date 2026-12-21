-- ─────────────────────────────────────────────────────────────
-- Gelişim ekranı (öğrenci ve veli): haftalık çalışma, 5 haftalık takvim,
-- ders bazında doğruluk ve ustalık, deneme netleri (sınıf ortalamasıyla),
-- güçlü ve çalışılacak konular. Tek çağrı; öğrenci kendisini, veli onaylı
-- bağlı çocuğunu görür. Başka öğrencinin adı ya da neti dönmez.
-- ─────────────────────────────────────────────────────────────
create or replace function public.gelisimim(p_ogrenci uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v uuid := coalesce(p_ogrenci, auth.uid());
  v_sinif uuid;
begin
  if auth.uid() is null then return null; end if;
  if v <> auth.uid() and not exists (
    select 1 from public.veli_bag b where b.veli_id = auth.uid() and b.ogrenci_id = v and b.onay_tarihi is not null
  ) then
    raise exception 'ortak.yetkisiz' using errcode = '42501';
  end if;
  select u.sinif_id into v_sinif from public.sinif_uyelik u where u.kullanici_id = v and u.rol = 'ogrenci' order by u.olusturma desc limit 1;

  return (
    with c as materialized (
      select (cv.olusturma at time zone 'Europe/Istanbul')::date as gun, cv.dogru_mu, cv.sure_ms, cv.kazanim_id
      from public.cevap cv where cv.kullanici_id = v and cv.olusturma > now() - interval '63 days'
    ),
    kz as (
      select k.id, k.kod, k.aciklama, d.id as ders_id, d.ad as ders, d.sira
      from public.sistem_ogrenci_dersleri(v) d
      join public.unite un on un.ders_id = d.id join public.kazanim k on k.unite_id = un.id
    )
    select jsonb_build_object(
      'haftalar', (
        select jsonb_agg(jsonb_build_object('hafta', h.h::date, 'soru', coalesce(x.n, 0), 'dogru', coalesce(x.d, 0), 'dk', coalesce(x.dk, 0)) order by h.h)
        from generate_series(app.hafta_basi(app.bugun()) - 49, app.hafta_basi(app.bugun()), interval '7 days') h(h)
        left join (select app.hafta_basi(gun) as h, count(*) as n, count(*) filter (where dogru_mu) as d, round(sum(least(sure_ms, 300000)) / 60000.0) as dk from c group by 1) x on x.h = h.h::date),
      'takvim', (
        select jsonb_agg(jsonb_build_object('gun', g.g::date, 'soru', coalesce(x.n, 0)) order by g.g)
        from generate_series(app.hafta_basi(app.bugun()) - 28, app.bugun(), interval '1 day') g(g)
        left join (select gun, count(*) as n from c group by 1) x on x.gun = g.g::date),
      'dersler', (
        select coalesce(jsonb_agg(jsonb_build_object('ders', y.ders, 'soru', y.soru, 'dogruluk', y.dogruluk, 'altin', y.altin, 'gumus', y.gumus, 'bronz', y.bronz, 'toplam', y.toplam) order by y.sira), '[]'::jsonb)
        from (select k.ders, k.sira, count(*) as toplam, coalesce(sum(b.cozulen), 0) as soru,
                     round(100.0 * sum(b.dogru) / nullif(sum(b.cozulen), 0)) as dogruluk,
                     count(*) filter (where b.ustalik = 'altin') as altin, count(*) filter (where b.ustalik = 'gumus') as gumus, count(*) filter (where b.ustalik = 'bronz') as bronz
              from kz k left join public.beceri b on b.kazanim_id = k.id and b.kullanici_id = v group by k.ders, k.sira) y),
      'guclu', (
        select coalesce(jsonb_agg(to_jsonb(z)), '[]'::jsonb) from (
          select k.kod, k.aciklama as konu, k.ders, round(100.0 * b.dogru / b.cozulen) as dogruluk from kz k join public.beceri b on b.kazanim_id = k.id and b.kullanici_id = v
          where b.cozulen >= 6 and b.ustalik in ('gumus', 'altin') order by b.dogru::numeric / b.cozulen desc, b.theta desc limit 4) z),
      'calisilacak', (
        select coalesce(jsonb_agg(to_jsonb(z)), '[]'::jsonb) from (
          select k.kod, k.aciklama as konu, k.ders, round(100.0 * b.dogru / b.cozulen) as dogruluk from kz k join public.beceri b on b.kazanim_id = k.id and b.kullanici_id = v
          where b.cozulen >= 5 and b.ustalik in ('kesfedilmedi', 'bronz') and b.dogru::numeric / b.cozulen < 0.7 order by b.dogru::numeric / b.cozulen, b.theta limit 4) z),
      'denemeler', (
        select coalesce(jsonb_agg(jsonb_build_object('id', dn.id, 'ad', dn.ad, 'tarih', dn.tarih, 'tur', dn.sinav_turu, 'net', b.net, 'sinif_ort', s.ort, 'dersler', b.dersler) order by dn.tarih, dn.olusturma), '[]'::jsonb)
        from (select r.deneme_id, sum(r.net) as net,
                     jsonb_agg(jsonb_build_object('ders', r.ders, 'net', r.net, 'dogru', r.dogru, 'yanlis', r.yanlis,
                       'sinif_ort', (select round(avg(o.net), 1) from public.deneme_sonuc o join public.sinif_uyelik u on u.kullanici_id = o.kullanici_id
                                     where o.deneme_id = r.deneme_id and o.ders = r.ders and u.sinif_id = v_sinif and u.rol = 'ogrenci')) order by r.net desc) as dersler
              from public.deneme_sonuc r where r.kullanici_id = v group by r.deneme_id) b
        join public.deneme dn on dn.id = b.deneme_id
        left join lateral (select round(avg(t.net), 1) as ort from (
            select sum(o.net) as net from public.deneme_sonuc o join public.sinif_uyelik u on u.kullanici_id = o.kullanici_id
            where o.deneme_id = dn.id and u.sinif_id = v_sinif and u.rol = 'ogrenci' group by o.kullanici_id) t) s on true
        where dn.tarih > app.bugun() - 400)
    )
  );
end;
$$;
revoke execute on function public.gelisimim(uuid) from public, anon;
grant execute on function public.gelisimim(uuid) to authenticated, service_role;

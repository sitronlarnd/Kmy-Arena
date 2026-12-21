-- ─────────────────────────────────────────────────────────────
-- 0032 · Panel düzeltmeleri
--  • Öğrenci oyun listelerinde (turnuva ağacı, lig) kendini de takma adıyla görür.
--  • Ödev listesi konu adlarını ve hangi sınıfa verildiğini döner.
--  • Öğretmen sayfasındaki "gelişim": sınıflarının son 14 gün doğruluğu ile
--    önceki 14 gün doğruluğu arasındaki puan farkı (önceki ölçüt anlamsızdı).
-- ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION app.gorunen_ad(p_ogrenci uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when k.id is distinct from auth.uid() and app.ogrenci_kimlik_okuyabilir(k.id) then k.ad || ' ' || k.soyad else coalesce(k.takma_ad::text, 'Öğrenci') end
  from public.kullanici k where k.id = p_ogrenci
$function$;

CREATE OR REPLACE FUNCTION public.panel_odevler()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', o.id, 'baslik', o.baslik, 'son_tarih', o.son_tarih, 'olusturma', o.olusturma, 'soru_sayisi', o.soru_sayisi, 'zorluk_modu', o.zorluk_modu,
      'kazanimlar', (select jsonb_agg(kod) from public.kazanim where id = any (o.kazanim_ids)),
      'konular', (select jsonb_agg(aciklama order by kod) from public.kazanim where id = any (o.kazanim_ids)),
      'siniflar', (select jsonb_agg(distinct s.ad) from public.odev_atama a join public.sinif_uyelik u on u.kullanici_id = a.kullanici_id and u.rol = 'ogrenci'
                   join public.sinif s on s.id = u.sinif_id where a.odev_id = o.id),
      'atanan', (select count(*) from public.odev_atama a where a.odev_id = o.id),
      'biten', (select count(*) from public.odev_atama a where a.odev_id = o.id and a.bitis is not null),
      'dogruluk', (select round(sum(a.dogru)::numeric / nullif(sum(a.cozulen), 0) * 100) from public.odev_atama a where a.odev_id = o.id),
      'benim', o.olusturan_id = auth.uid()
    ) order by o.olusturma desc), '[]'::jsonb)
  from public.odev o
  where o.dershane_id = app.dershane_id() and (o.olusturan_id = auth.uid() or app.yetkisi_var('rapor.oku', o.dershane_id))
    and o.olusturma > now() - interval '90 days'
$function$;

CREATE OR REPLACE FUNCTION public.panel_ogretmenler()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_d uuid := app.dershane_id();
begin
  if v_d is null or not app.yetkisi_var('ogretmen.takip', v_d) then raise exception 'panel.yetkisiz'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', k.id, 'ad', k.ad || ' ' || k.soyad, 'son_giris', k.son_giris,
      'siniflar', (select coalesce(jsonb_agg(s.ad order by s.ad), '[]'::jsonb) from public.sinif_uyelik u join public.sinif s on s.id = u.sinif_id where u.kullanici_id = k.id and u.rol = 'ogretmen'),
      'odev30', (select count(*) from public.odev o where o.olusturan_id = k.id and o.olusturma > now() - interval '30 days'),
      'soru30', (select count(*) from public.soru q where q.ogretmen_id = k.id and q.olusturma > now() - interval '30 days' and q.durum = 'dogrulandi'),
      'cozum', (select count(*) from public.soru q where q.ogretmen_id = k.id and q.ogretmen_cozum is not null),
      'anlatim', (select count(*) from public.konu_anlatimi a where a.ogretmen_id = k.id),
      'turnuva30', (select count(*) from public.turnuva t where t.olusturan_id = k.id and t.olusturma > now() - interval '30 days')
                 + (select count(*) from public.canli_oturum c where c.olusturan_id = k.id and c.olusturma > now() - interval '30 days'),
      'onay30', (select count(*) from public.topluluk_cevap c join public.topluluk_soru q on q.id = c.soru_id
                 where q.dershane_id = v_d and c.kabul = 'ogretmen' and c.kabul_zamani > now() - interval '30 days'
                   and exists (select 1 from public.sinif_uyelik u where u.kullanici_id = k.id and u.rol = 'ogretmen' and u.sinif_id = q.sinif_id)),
      'yanit_dk', (select round(avg(extract(epoch from (c.kabul_zamani - q.olusturma)) / 60)) from public.topluluk_cevap c join public.topluluk_soru q on q.id = c.soru_id
                   where q.dershane_id = v_d and c.kabul = 'ogretmen' and c.kabul_zamani > now() - interval '30 days'
                     and exists (select 1 from public.sinif_uyelik u where u.kullanici_id = k.id and u.rol = 'ogretmen' and u.sinif_id = q.sinif_id)),
      'sinif_aktiflik', (select round(avg(case when exists (select 1 from public.cevap c where c.kullanici_id = u2.kullanici_id and c.olusturma > now() - interval '7 days') then 100 else 0 end))
                         from public.sinif_uyelik u join public.sinif_uyelik u2 on u2.sinif_id = u.sinif_id and u2.rol = 'ogrenci'
                         where u.kullanici_id = k.id and u.rol = 'ogretmen'),
      'sinif_gelisim', (select round(100.0 * avg(c.dogru_mu::int) filter (where c.olusturma > now() - interval '14 days')
                              - 100.0 * avg(c.dogru_mu::int) filter (where c.olusturma <= now() - interval '14 days'), 1)
                        from public.cevap c where c.olusturma > now() - interval '28 days' and c.kullanici_id in (
                          select u2.kullanici_id from public.sinif_uyelik u join public.sinif_uyelik u2 on u2.sinif_id = u.sinif_id and u2.rol = 'ogrenci'
                          where u.kullanici_id = k.id and u.rol = 'ogretmen'))
    ) order by k.ad)
    from public.kullanici k
    where k.dershane_id = v_d and k.silinme_talebi is null and exists (select 1 from public.kullanici_rol r where r.kullanici_id = k.id and r.rol_kod = 'ogretmen')), '[]'::jsonb);
end $function$;

-- ═════════════════════════════════════════════════════════════════════
-- 0029: Yapay zekâsız soru havuzu
--   * Yeni kaynaklar: 'sablon' (kodla üretilen), 'banka' (elle yazılmış)
--   * imza: aynı soru havuza iki kez girmez (tekil dizin)
--   * Seçim fonksiyonları öğretmen arşivi dışındaki tüm kaynakları görür
--   * Arka planda çalışan yapay zekâ görevleri durdurulur
-- ═════════════════════════════════════════════════════════════════════

alter table public.soru drop constraint soru_kaynak_check;
alter table public.soru drop constraint soru_check;
alter table public.soru add constraint soru_kaynak_check check (kaynak in ('ai', 'ogretmen', 'sablon', 'banka'));
-- Yalnız öğretmen sorusu bir dershaneye aittir; diğerleri ortak havuzdadır
alter table public.soru add constraint soru_kaynak_dershane check ((kaynak = 'ogretmen') = (dershane_id is not null));

alter table public.soru add column imza text check (imza is null or char_length(imza) between 16 and 64);
comment on column public.soru.imza is 'Soru metni + doğru cevabın özeti; şablon ve banka sorularında tekrarı engeller';
create unique index soru_imza_tekil on public.soru (imza) where kaynak <> 'ogretmen' and imza is not null;

-- 'ai' süzgeci yerine "öğretmen arşivi değil": gövdeler aynı kalır, yalnız süzgeç değişir.
do $$
declare
  f record;
  v_yeni text;
begin
  for f in
    select p.oid, pg_get_functiondef(p.oid) as tanim
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f'
      and p.proname in ('sistem_soru_sec', 'sistem_duello_sorulari', 'sistem_havuz_durumu', 'sistem_canli_olustur', 'panel_canli_baslat', 'sistem_saglik')
  loop
    v_yeni := regexp_replace(f.tanim, '(\w+\.)?kaynak = ''ai''', '\1kaynak <> ''ogretmen''', 'g');
    if v_yeni = f.tanim then raise exception 'kaynak süzgeci bulunamadı: %', f.oid::regprocedure; end if;
    execute v_yeni;
  end loop;
end $$;

-- Öğrencinin bu kazanımda, bu zorluk çevresinde görmediği soru sayısı (anında şablon üretimi için)
create function public.sistem_ogrenci_stok(p_kullanici uuid, p_kazanim uuid, p_zorluk numeric) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.soru s
  where s.kazanim_id = p_kazanim and s.kaynak <> 'ogretmen' and s.durum = 'dogrulandi'
    and abs(coalesce(s.olculmus_zorluk, s.zorluk) - p_zorluk) <= 1
    and not exists (select 1 from public.soru_gosterim g where g.kullanici_id = p_kullanici and g.soru_id = s.id)
$$;
revoke execute on function public.sistem_ogrenci_stok(uuid, uuid, numeric) from public, anon, authenticated;
grant execute on function public.sistem_ogrenci_stok(uuid, uuid, numeric) to service_role;

-- Derste düelloya uygun (az görülmüş) soru sayısı
create function public.sistem_ders_taze(p_ders uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.soru s
  join public.kazanim k on k.id = s.kazanim_id join public.unite u on u.id = k.unite_id
  where u.ders_id = p_ders and s.kaynak <> 'ogretmen' and s.durum = 'dogrulandi' and s.duello_kullanim = 0 and s.gosterim_sayisi <= 3
$$;
revoke execute on function public.sistem_ders_taze(uuid) from public, anon, authenticated;
grant execute on function public.sistem_ders_taze(uuid) to service_role;

-- Maliyet: yapay zekâ tümüyle kapalı başlar (ai_yedek_mod). Merkez > Soru havuzu ve AI'dan açılırsa
-- yalnız öğrencinin kendi başlattığı asistan ve fotoğraf okuma çalışır; otomatik görevler yine durur.
alter table public.uygulama_ayari alter column ai_yedek_mod set default true;
alter table public.uygulama_ayari alter column durdurulan_ai_gorevleri
  set default '{soru_uretim,soru_dogrulama,topluluk_degerlendirme,ogretmen_soru_uretim}';
update public.uygulama_ayari set ai_yedek_mod = true, durdurulan_ai_gorevleri = (
  select array_agg(distinct x) from unnest(durdurulan_ai_gorevleri || '{soru_uretim,soru_dogrulama,topluluk_degerlendirme,ogretmen_soru_uretim}'::text[]) x
);

-- AI kapalıyken uygulama asistan ve fotoğraf düğmelerini hiç göstermez ('ai' satırı: genel durum)
create or replace function public.ozelliklerim() returns table (kod text, acik boolean)
language sql stable security definer set search_path = '' as $$
  with ayar as (select coalesce((select not ai_yedek_mod from public.uygulama_ayari), false) as ai,
                       coalesce((select durdurulan_ai_gorevleri from public.uygulama_ayari), '{}') as dur)
  select k.kod, app.ozellik_acik_mi(k.kod, app.dershane_id())
         and (k.kod <> 'asistan' or (a.ai and not 'asistan' = any (a.dur)))
         and (k.kod <> 'fotograftan_coz' or (a.ai and not 'gorsel_okuma' = any (a.dur)))
  from (select distinct b.kod from public.ozellik_bayragi b) k, ayar a
  where app.dershane_id() is not null
  union all
  select 'ai', a.ai and not 'gorsel_okuma' = any (a.dur) from ayar a where app.dershane_id() is not null
$$;

-- Toplu soru yazma: imzası havuzda olan soru sessizce atlanır (PostgREST kısmi tekil dizinle upsert yapamaz)
create function public.sistem_soru_ekle(p jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_n integer;
begin
  insert into public.soru (kaynak, kazanim_id, sinav_turu, soru_tipi, zorluk, tahmini_sure_sn, govde_md, siklar, dogru, cozum_adimlari,
                           celdirici_notlari, ipuclari, prompt_surumu, durum, imza)
  select x.kaynak, x.kazanim_id, x.sinav_turu, x.soru_tipi, x.zorluk, x.tahmini_sure_sn, x.govde_md, x.siklar, x.dogru, x.cozum_adimlari,
         x.celdirici_notlari, x.ipuclari, x.prompt_surumu, x.durum, x.imza
  from jsonb_to_recordset(p) as x(kaynak text, kazanim_id uuid, sinav_turu text, soru_tipi text, zorluk numeric, tahmini_sure_sn smallint,
       govde_md text, siklar jsonb, dogru character(1), cozum_adimlari jsonb, celdirici_notlari jsonb, ipuclari jsonb, prompt_surumu text, durum text, imza text)
  where x.kaynak in ('sablon', 'banka') and x.imza is not null
  on conflict (imza) where kaynak <> 'ogretmen' and imza is not null do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end $$;
revoke execute on function public.sistem_soru_ekle(jsonb) from public, anon, authenticated;
grant execute on function public.sistem_soru_ekle(jsonb) to service_role;

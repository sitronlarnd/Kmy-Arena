-- ═════════════════════════════════════════════════════════════════════
-- 0030: Dershane tanıtım e-postaları (Merkez > Tanıtım e-postası)
--   Aday listesi, 3 adımlı dizi, günlük sınır, tek tıkla çıkış, engel listesi.
--   Gönderim `aktif = false` başlar ve İYS onayı girilmeden açılamaz.
-- ═════════════════════════════════════════════════════════════════════

create table public.tanitim_ayar (
  id boolean primary key default true check (id),
  aktif boolean not null default false,
  gunluk_sinir smallint not null default 30 check (gunluk_sinir between 1 and 500),
  -- Ticari iletide zorunlu gönderen bilgileri
  unvan text not null default '',
  mersis text not null default '',
  adres text not null default '',
  telefon text not null default '',
  yanit_adresi text not null default '',
  imza text not null default 'KMY Arena ekibi',
  site text not null default '',
  -- [{gun: önceki adımdan kaç gün sonra, konu, govde}]
  adimlar jsonb not null check (jsonb_typeof(adimlar) = 'array' and jsonb_array_length(adimlar) between 1 and 5),
  guncelleme timestamptz not null default now(),
  constraint tanitim_ayar_gonderen check (not aktif or (char_length(unvan) >= 3 and char_length(adres) >= 5 and position('@' in yanit_adresi) > 1 and site ~ '^https?://'))
);

create table public.tanitim_aday (
  id uuid primary key default gen_random_uuid(),
  dershane_adi text not null check (char_length(dershane_adi) between 2 and 160),
  sehir text,
  yetkili text,
  eposta extensions.citext not null unique check (eposta ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  telefon text,
  "not" text,
  -- Adresin nereden alındığı (KVKK aydınlatması ve şikâyet hâlinde gerekir)
  kaynak text not null,
  -- Tek tıkla çıkış bağlantısındaki tahmin edilemez kod
  kod uuid not null unique default gen_random_uuid(),
  durum text not null default 'aday' check (durum in ('aday', 'sirada', 'tamamlandi', 'yanitladi', 'cikti', 'hatali', 'donustu')),
  -- Adres İYS'ye tacir olarak kaydedildi ve ret kontrolü yapıldı
  iys_kontrol timestamptz,
  adim smallint not null default 0,
  sonraki timestamptz,
  son_gonderim timestamptz,
  teklif_id uuid references public.teklif (id) on delete set null,
  olusturma timestamptz not null default now()
);
create index tanitim_aday_sira on public.tanitim_aday (sonraki) where durum = 'sirada';

create table public.tanitim_gonderim (
  id bigint generated always as identity primary key,
  aday_id uuid not null references public.tanitim_aday (id) on delete cascade,
  adim smallint not null,
  konu text not null,
  -- null: gönderiliyor
  basarili boolean,
  hata text,
  saglayici_id text,
  zaman timestamptz not null default now()
);
create index tanitim_gonderim_zaman on public.tanitim_gonderim (zaman);

-- Çıkan adres aday listesinden silinse bile burada kalır; bir daha eklenemez ve gönderilmez
create table public.tanitim_engel (
  eposta extensions.citext primary key,
  neden text not null default 'cikis',
  zaman timestamptz not null default now()
);

alter table public.tanitim_ayar enable row level security;
alter table public.tanitim_aday enable row level security;
alter table public.tanitim_gonderim enable row level security;
alter table public.tanitim_engel enable row level security;
revoke all on public.tanitim_ayar, public.tanitim_aday, public.tanitim_gonderim, public.tanitim_engel from anon, authenticated;
grant all on public.tanitim_ayar, public.tanitim_aday, public.tanitim_gonderim, public.tanitim_engel to service_role;

insert into public.tanitim_ayar (adimlar) values (jsonb_build_array(
  jsonb_build_object('gun', 0, 'konu', '{dershane} öğrencileri evde ne çözüyor?', 'govde',
E'Merhaba {yetkili},\n\nKMY Arena''yı dershaneler için geliştirdik: öğrenci LGS ve YKS konularını oyun gibi çözüyor, siz kimin hangi kazanımda takıldığını panelden görüyorsunuz.\n\nÜç işi kolaylaştırıyor:\n\n• Öğretmen, sınıfın zayıf kazanımını görüp tek tıkla ödev veriyor.\n• Çalışmayı bırakan öğrenci risk listesine düşüyor, siz aileden önce fark ediyorsunuz.\n• Veli, çocuğunun haftalık özetini telefonundan görüyor.\n\nKayıt olmadan 2 dakikada deneyebilirsiniz:\n{demo}\n\n{dershane} için 30 gün ücretsiz pilot açabiliriz. İlgilenirseniz bu e-postayı yanıtlamanız yeterli.\n\nİyi çalışmalar,\n{imza}'),
  jsonb_build_object('gun', 4, 'konu', 'Risk listesi: kim çalışmayı bıraktı?', 'govde',
E'Merhaba {yetkili},\n\nGeçen günlerde KMY Arena''dan söz etmiştik. Bir ekranı ayrıca anlatmak istedik: risk listesi.\n\nSon günlerde çözümü azalan ya da başarısı düşen öğrenciler puanlarıyla sıralanıyor. Rehber öğretmen kimi arayacağını listeden seçiyor, görüşme notunu aynı ekrana yazıyor.\n\nÖrnek ekran burada:\n{demo}\n\nUygunsanız 15 dakikalık bir görüşmede {dershane} için nasıl kullanılacağını gösterelim. Hangi gün size uyar?\n\nİyi çalışmalar,\n{imza}'),
  jsonb_build_object('gun', 7, 'konu', 'Son not: {dershane} için 30 gün ücretsiz pilot', 'govde',
E'Merhaba {yetkili},\n\nBu konuda yazacağımız son e-posta.\n\nPilot şöyle işliyor: bir sınıf seçiyorsunuz, hesapları biz açıyoruz, 30 gün boyunca ücret ya da sözleşme yok. Sürenin sonunda sınıfın hangi kazanımlarda ilerlediğini gösteren bir rapor alıyorsunuz ve kararı siz veriyorsunuz.\n\nBaşlamak isterseniz formu doldurmanız yeterli:\n{pilot}\n\nŞimdi sırası değilse sorun değil; demo sayfası açık kalacak: {demo}\n\nİyi çalışmalar,\n{imza}')
));

-- Bugünkü sınırı aşmadan sıradaki adayları alır. Her aday için "gönderiliyor" kaydı hemen açılır:
-- hem sınıra sayılır hem de çökme hâlinde aynı kişiye ikinci kez gitmesini engeller.
create function public.sistem_tanitim_sec(p_adet integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.tanitim_ayar; v_kalan integer; x public.tanitim_aday; v_g bigint; v_sonuc jsonb := '[]'; v_adim jsonb;
begin
  select * into a from public.tanitim_ayar for update; -- eşzamanlı iki çalıştırma sınırı aşmasın
  if not found or not a.aktif then return v_sonuc; end if;
  v_kalan := least(p_adet, a.gunluk_sinir - (select count(*) from public.tanitim_gonderim
    where (zaman at time zone 'Europe/Istanbul')::date = (now() at time zone 'Europe/Istanbul')::date));
  for x in
    select y.* from public.tanitim_aday y
    where y.durum = 'sirada' and y.sonraki <= now() and y.iys_kontrol is not null
      and not exists (select 1 from public.tanitim_engel e where e.eposta = y.eposta)
    order by y.adim desc, y.sonraki
    limit greatest(0, v_kalan) for update skip locked
  loop
    v_adim := a.adimlar -> x.adim::int;
    if v_adim is null then
      update public.tanitim_aday set durum = 'tamamlandi', sonraki = null where id = x.id;
      continue;
    end if;
    insert into public.tanitim_gonderim (aday_id, adim, konu) values (x.id, x.adim + 1, v_adim ->> 'konu') returning id into v_g;
    update public.tanitim_aday set sonraki = now() + interval '1 day' where id = x.id;
    v_sonuc := v_sonuc || jsonb_build_object('gonderim', v_g, 'aday', to_jsonb(x), 'adim', v_adim);
  end loop;
  return v_sonuc;
end $$;

create function public.sistem_tanitim_sonuc(p_gonderim bigint, p_basarili boolean, p_hata text, p_saglayici text) returns void
language plpgsql security definer set search_path = '' as $$
declare g public.tanitim_gonderim; v_sonraki jsonb;
begin
  update public.tanitim_gonderim set basarili = p_basarili, hata = left(p_hata, 300), saglayici_id = p_saglayici
  where id = p_gonderim and basarili is null returning * into g;
  if not found then return; end if;
  if not p_basarili then
    -- Üçüncü hatada dizi durur
    update public.tanitim_aday set durum = 'hatali', sonraki = null
    where id = g.aday_id and (select count(*) from public.tanitim_gonderim where aday_id = g.aday_id and basarili = false) >= 3;
    return;
  end if;
  select adimlar -> g.adim::int into v_sonraki from public.tanitim_ayar;
  update public.tanitim_aday set adim = g.adim, son_gonderim = now(),
    durum = case when durum = 'sirada' and v_sonraki is null then 'tamamlandi' else durum end,
    sonraki = case when v_sonraki is null then null else now() + make_interval(days => greatest(1, (v_sonraki ->> 'gun')::int)) end
  where id = g.aday_id;
end $$;

-- Tek tıkla çıkış: kod bilinmiyorsa sessizce true döner (adres varlığını sızdırmaz)
create function public.sistem_tanitim_cikis(p_kod uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_e extensions.citext;
begin
  update public.tanitim_aday set durum = 'cikti', sonraki = null where kod = p_kod returning eposta into v_e;
  if v_e is not null then insert into public.tanitim_engel (eposta) values (v_e) on conflict do nothing; end if;
end $$;

-- Aday formu doldurunca dizi durur ve teklif kaydına bağlanır
create function app.tanitim_donustu() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.tanitim_aday set durum = 'donustu', sonraki = null, teklif_id = new.id where eposta = new.eposta and durum <> 'cikti';
  return new;
end $$;
create trigger teklif_tanitim after insert on public.teklif for each row execute function app.tanitim_donustu();

-- Çıkmış adres yeniden eklenemez
create function app.tanitim_engel_kontrol() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.tanitim_engel where eposta = new.eposta) then return null; end if;
  return new;
end $$;
create trigger tanitim_aday_engel before insert on public.tanitim_aday for each row execute function app.tanitim_engel_kontrol();

revoke execute on function public.sistem_tanitim_sec(integer), public.sistem_tanitim_sonuc(bigint, boolean, text, text), public.sistem_tanitim_cikis(uuid) from public, anon, authenticated;
grant execute on function public.sistem_tanitim_sec(integer), public.sistem_tanitim_sonuc(bigint, boolean, text, text), public.sistem_tanitim_cikis(uuid) to service_role;

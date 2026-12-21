-- ─────────────────────────────────────────────────────────────
-- Örnek dershane: "Kuzey Fener Akademi"  (KURGUSAL kurum, kurgusal kişiler)
--
-- Satış görüşmelerinde gösterilecek ve App Store / Google Play incelemesinde
-- kullanılacak, haftalardır çalışıyormuş gibi dolu bir dershane:
--   2 şube · 8 sınıf · 96 öğrenci · 6 öğretmen · ~6 haftalık çalışma geçmişi.
--
-- • Tekrar çalıştırılabilir: her çalıştırmada örnek dershane silinip bugünün
--   tarihine göre yeniden kurulur (görüşmeden önce tazelemek için).
--   Başka hiçbir dershaneye dokunmaz.
-- • Soru havuzu dolu olmalı (cron "havuz-doldur"); değilse açıklayıcı hata verir.
-- • Tüm hesapların şifresi aynıdır; burada yalnızca bcrypt özeti durur.
-- • Adresler gerçek olmayan .demo uzantısındadır; e-posta gönderimi kapalıdır.
-- ─────────────────────────────────────────────────────────────
set local statement_timeout = '10min';
set local search_path = public, extensions;
do $$ begin perform setseed(0.4217); end $$;

do $$ begin
  if (select count(*) from public.soru where durum = 'dogrulandi' and dershane_id is null) < 1500 then
    raise exception 'Soru havuzu henüz dolu değil. Önce havuz-doldur işini çalıştırın (Merkez → Soru havuzu → Bütün havuzu doldur).';
  end if;
end $$;

-- ── 0 · Temizlik ──
delete from auth.users where email like '%@kuzeyfener.demo';
delete from public.dershane where id = app.sabit_uuid('dershane:kuzeyfener');

create or replace function pg_temp.k(p text) returns uuid language sql as $$
  select app.sabit_uuid('kullanici:' || p || '@kuzeyfener.demo') $$;

create or replace function pg_temp.hesap(p_kisa text, p_ad text, p_soyad text, p_tur public.kullanici_turu,
  p_sube uuid, p_takma text, p_dogum integer, p_rol text, p_sinav text default null, p_alan text default null)
returns uuid language plpgsql as $$
declare
  v uuid := pg_temp.k(p_kisa);
  d uuid := app.sabit_uuid('dershane:kuzeyfener');
  e text := p_kisa || '@kuzeyfener.demo';
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', v, 'authenticated', 'authenticated', e, '$2a$10$gsYs7xP6BdVO7FH0CgrcJuGgRM4ZoABRg5TH9g7smEhkBS.Lkz6am',
          now(), '{"provider":"email","providers":["email"]}', '{}', now() - interval '70 days', now(), '', '', '', '');
  insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (v::text, v, jsonb_build_object('sub', v::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  insert into public.kullanici (id, dershane_id, sube_id, tur, ad, soyad, takma_ad, dogum_yili, veli_onayi, veli_onay_tarihi,
                                kvkk_onay_tarihi, son_giris, veli_eposta_acik, sinav_grubu, yks_alani, olusturma)
  values (v, d, p_sube, p_tur, p_ad, p_soyad, p_takma, p_dogum, true, now() - interval '60 days', now() - interval '60 days',
          now() - random() * interval '20 hours', false, p_sinav, p_alan, now() - interval '65 days');
  insert into public.kullanici_rol (kullanici_id, rol_kod, dershane_id, sube_id)
  values (v, p_rol, d, case when p_rol in ('sube_muduru', 'sekreter') then p_sube end);
  return v;
end $$;

-- ── 1 · Kurum, şubeler, sınıflar ──
insert into public.dershane (id, ad, sehir, ana_renk, uygulama_ici_ad, paket_id, ogrenci_limiti, lisans_durumu, lisans_baslangic, lisans_bitis, bireysel, aylik_ucret)
values (app.sabit_uuid('dershane:kuzeyfener'), 'Kuzey Fener Akademi', 'İstanbul', '#1F6FEB', 'Kuzey Fener',
        (select id from public.paket where kod = 'pro'), 250, 'aktif', current_date - 70, current_date + 295, false, 7200);
insert into public.sube (id, dershane_id, ad, sehir) values
  (app.sabit_uuid('sube:kf-sahil'), app.sabit_uuid('dershane:kuzeyfener'), 'Sahil Şubesi', 'İstanbul'),
  (app.sabit_uuid('sube:kf-tepe'), app.sabit_uuid('dershane:kuzeyfener'), 'Tepe Şubesi', 'İstanbul');

create temp table kf_sinif (no int primary key, ad text, sube uuid, tur text, seviye int, alan text, id uuid, dersler text[], guc int) on commit drop;
insert into kf_sinif
select no, ad, app.sabit_uuid('sube:' || sube), tur, sv, alan, app.sabit_uuid('sinif:kf-' || ad), dersler, guc from (values
  (1, '8-A',     'kf-sahil', 'LGS', 8,  null,  array['lgs_turkce','lgs_matematik','lgs_fen','lgs_inkilap','lgs_din','lgs_ingilizce'], 1230),
  (2, '8-B',     'kf-sahil', 'LGS', 8,  null,  array['lgs_turkce','lgs_matematik','lgs_fen','lgs_inkilap','lgs_din','lgs_ingilizce'], 1130),
  (3, '8-C',     'kf-tepe',  'LGS', 8,  null,  array['lgs_turkce','lgs_matematik','lgs_fen','lgs_inkilap','lgs_din','lgs_ingilizce'], 1080),
  (4, '11-SAY',  'kf-tepe',  'TYT', 11, 'SAY', array['tyt_turkce','tyt_matematik','tyt_geometri','tyt_fizik','tyt_kimya','tyt_biyoloji'], 1120),
  (5, '12-SAY',  'kf-sahil', 'TYT', 12, 'SAY', array['tyt_turkce','tyt_matematik','tyt_geometri','tyt_fizik','tyt_kimya','tyt_biyoloji','ayt_matematik','ayt_fizik'], 1260),
  (6, '12-EA',   'kf-sahil', 'TYT', 12, 'EA',  array['tyt_turkce','tyt_matematik','tyt_geometri','tyt_tarih','tyt_cografya','ayt_matematik','ayt_edebiyat'], 1170),
  (7, '12-SÖZ',  'kf-tepe',  'TYT', 12, 'SOZ', array['tyt_turkce','tyt_matematik','tyt_tarih','tyt_cografya','tyt_felsefe','ayt_edebiyat','ayt_tarih'], 1110),
  (8, 'Mezun-SAY','kf-tepe', 'TYT', 13, 'SAY', array['tyt_turkce','tyt_matematik','tyt_geometri','tyt_fizik','tyt_kimya','tyt_biyoloji','ayt_matematik','ayt_kimya'], 1300)
) t (no, ad, sube, tur, sv, alan, dersler, guc);
insert into public.sinif (id, dershane_id, sube_id, ad, sinav_turu, seviye, yks_alani)
select id, app.sabit_uuid('dershane:kuzeyfener'), sube, ad, tur, least(seviye, 12), alan from kf_sinif;

-- ── 2 · Kişiler ──
create temp table kf_ogr (n int primary key, id uuid, sinif int, ad text, guc numeric, tempo numeric, birak int, davranis text) on commit drop;
create temp table kf_ogretmen (kisa text, id uuid, sinif int, brans text) on commit drop;
do $$
declare
  d uuid := app.sabit_uuid('dershane:kuzeyfener');
  sahil uuid := app.sabit_uuid('sube:kf-sahil');
  tepe uuid := app.sabit_uuid('sube:kf-tepe');
  v uuid; s record; r record;
  adlar text[] := array['Deniz','Ela','Kaan','Mira','Atlas','Beren','Toprak','İpek','Poyraz','Nil','Barış','Ada',
    'Rüzgâr','Derin','Emre','Lara','Bora','Naz','Can','Ceren','Doruk','Eylül','Efe','Gökçe',
    'Arda','Irmak','Kuzey','Selen','Mert','Yağmur','Onat','Zehra','Tuna','Melis','Umut','Hazal',
    'Berk','Pelin','Sarp','Cansu','Alp','Buse','Demir','Esila','Koray','Su','Tarık','Yaren'];
  soyadlar text[] := array['Aksoy','Bozkurt','Cengiz','Durmaz','Ergin','Fidan','Gürsoy','Işıksal','Karaca','Limoncu','Menteş',
    'Nalbant','Oral','Parlak','Sezgin','Tuncel','Uysal','Vardar','Yalın','Zengin','Alkan','Baykal','Çetin'];
  veliler text[] := array['Orhan','Sibel','Hakan','Nurcan','Cemal','Aysun','Volkan','Dilek','Erdal','Meltem','Suat','Gülay',
    'Kadir','Özlem','Ferhat','Yeliz','Metin','Songül','İlker','Nihal','Tamer','Şule','Rıza','Bahar'];
  takmalar text[] := array[
    'KutupTilkisi','HızlıKalem','GeceBaykuşu','PiSayısı','Fırtına','Mavi_Balina','Kartopu','Satranççı','ParlakFikir','Göktaşı','Kaptan','Kelebek',
    'Sonsuz','Meteor','Pusula','Zıpkın','Paralel','Kuantum','LimonluÇay','UykucuPanda','Şimşek','TozBulutu','Karanfil','Pergel',
    'Orkide','Volkan','Yelken','AtomKarınca','KiviKuşu','Mercan','RotaDışı','Kozmos','Yıldızlı','Dalgakıran','SessizOrman','Çekirge',
    'NotDefteri','Sincap34','KırmızıBere','ÇizgiRoman','Origami','Teleskop','Yakamoz','Kutupyıldızı','Ahtapot','Bisikletçi','Nehir_Yolu','Kavun_Karpuz',
    'Trampolin','Boyabildiğim','SütlüKahve','Tornavida','Kestane','Mandalina','Fenerci','Denizaltı','Gökkuşağı','Kumsaati','Tırtıl','Yarasa_',
    'Pamukşeker','Kayakçı','Uçurtma07','Zencefil','Martı_Can','Mikroskop','KaplanYıldız','Çaylak','Yosun','Gitarist','Roketçi','Bozayı',
    'Kerkenez','Portakal','Leylek','İnci_Tanesi','SonTren','Basamak','Kalemtraş','Kırlangıç','Defne_Dalı','KaraKalem','Ispanak','Cezve',
    'Turna','Kobalt','Mühür','Ayraç','Tünel','Salkım','Nota_Defteri','Mozaik','Şelale','Zürafa','Kivılcım','Pamukkale'];
begin
  perform pg_temp.hesap('kurucu', 'Sevda', 'Karahan', 'personel', null, null, null, 'kurucu');
  perform pg_temp.hesap('mudur.sahil', 'Levent', 'Özdemir', 'personel', sahil, null, null, 'sube_muduru');
  perform pg_temp.hesap('mudur.tepe', 'Nermin', 'Taş', 'personel', tepe, null, null, 'sube_muduru');
  perform pg_temp.hesap('rehber', 'Aylin', 'Soylu', 'personel', null, null, null, 'rehber_ogretmen');
  perform pg_temp.hesap('sekreter', 'Hande', 'Kurt', 'personel', sahil, null, null, 'sekreter');
  for r in select * from (values
    ('ogretmen',       'Murat',  'Ünal',   sahil, 'matematik', array[1, 2, 5]),
    ('ogretmen.fen',   'Gizem',  'Acar',   sahil, 'fen',       array[1, 2, 5]),
    ('ogretmen.turkce','Tolga',  'Erdem',  sahil, 'turkce',    array[1, 2, 6]),
    ('ogretmen.mat2',  'Pınar',  'Kılıç',  tepe,  'matematik', array[3, 4, 6, 8]),
    ('ogretmen.fen2',  'Serkan', 'Yavuz',  tepe,  'fen',       array[3, 4, 8]),
    ('ogretmen.sosyal','Filiz',  'Aydın',  tepe,  'sosyal',    array[6, 7])
  ) t (kisa, ad, soyad, sube, brans, siniflar) loop
    v := pg_temp.hesap(r.kisa, r.ad, r.soyad, 'personel', r.sube, null, null, 'ogretmen');
    insert into public.sinif_uyelik (dershane_id, sinif_id, kullanici_id, rol)
    select d, ks.id, v, 'ogretmen' from kf_sinif ks where ks.no = any (r.siniflar);
    insert into kf_ogretmen select r.kisa, v, x, r.brans from unnest(r.siniflar) x;
  end loop;

  for n in 1..96 loop
    select * into s from kf_sinif where no = (n - 1) / 12 + 1;
    v := pg_temp.hesap(
      case when n = 1 then 'ogrenci' when n = 49 then 'ogrenci.yks' else 'ogrenci' || lpad(n::text, 2, '0') end,
      adlar[(n - 1) % 48 + 1], soyadlar[(n * 5 + (n - 1) / 48 * 3 - 5) % 23 + 1], 'ogrenci', s.sube,
      takmalar[(n * 11 - 11) % 96 + 1],
      case when s.tur = 'LGS' then 2013 else 2009 - (s.seviye - 11) end,
      'ogrenci', case when s.tur = 'LGS' then 'LGS' else 'YKS' end, s.alan);
    update public.kullanici set ogrenci_no = (1000 + n)::text where id = v;
    insert into public.sinif_uyelik (dershane_id, sinif_id, kullanici_id, rol) values (d, s.id, v, 'ogrenci');
    insert into kf_ogr values (n, v, s.no, adlar[(n - 1) % 48 + 1],
      s.guc + (random() + random() + random() - 1.5) * 330, 0.55 + random() * 0.9, 0, 'normal');
  end loop;
  -- Gösterilecek hikâyeler: başrol öğrenciler ve dikkat isteyen öğrenciler
  update kf_ogr set guc = 1330, tempo = 1.45, davranis = 'yildiz' where n in (1, 49);
  update kf_ogr set birak = 9, tempo = 1.1, davranis = 'birakti' where n in (17);
  update kf_ogr set birak = 7, davranis = 'birakti' where n in (31, 58);
  update kf_ogr set birak = 6, davranis = 'birakti' where n in (74);
  update kf_ogr set davranis = 'yavasladi', tempo = 1.2 where n in (8, 44, 81);
  update kf_ogr set davranis = 'dusuyor', tempo = 1.2 where n in (22, 66);
  update public.kullanici k set son_giris = now() - make_interval(days => o.birak) from kf_ogr o where o.id = k.id and o.birak > 0;

  perform pg_temp.hesap('veli', 'Filiz', 'Aksoy', 'veli', sahil, null, null, 'veli');
  -- Öğrencilerin yaklaşık üçte ikisinin velisi bağlı; 'veli' başrol öğrencinin velisi
  insert into public.veli_bag (dershane_id, veli_id, ogrenci_id, onay_tarihi)
  values (d, pg_temp.k('veli'), pg_temp.k('ogrenci'), now() - interval '50 days');
  for r in select o.n, k.soyad, k.sube_id, k.id from kf_ogr o join public.kullanici k on k.id = o.id where o.n > 1 and o.n % 3 <> 0 loop
    v := pg_temp.hesap('veli' || lpad(r.n::text, 2, '0'), veliler[(r.n * 7) % 24 + 1], r.soyad, 'veli', r.sube_id, null, null, 'veli');
    insert into public.veli_bag (dershane_id, veli_id, ogrenci_id, onay_tarihi) values (d, v, r.id, now() - make_interval(days => 20 + r.n % 30));
  end loop;
  insert into public.davet_kodu (kod, dershane_id, sube_id, sinif_id, rol_kod, max_kullanim, son_gecerlilik) values
    ('KFENER8A', d, sahil, app.sabit_uuid('sinif:kf-8-A'), 'ogrenci', 50, now() + interval '1 year')
  on conflict (kod) do nothing;
end $$;

-- ── 3 · Sınıfların işlediği kazanımlar ve kullanılacak sorular ──
create temp table kf_kz on commit drop as
select row_number() over (partition by s.no order by x.sira_ders, x.sira) as i, s.no as sinif, x.kazanim_id, x.ders_kod, x.ozellik, x.sira,
       -- sınıfın o konudaki güçlü/zayıf yanı (ısı haritasında görünür)
       case when abs(hashtext(s.no || x.kazanim_id::text)) % 100 < 18 then -330 + abs(hashtext('b' || s.no || x.kazanim_id::text)) % 120
            else -90 + abs(hashtext('a' || s.no || x.kazanim_id::text)) % 260 end as fark
from kf_sinif s
join lateral (
  select kz.id as kazanim_id, d.kod as ders_kod, d.ozellik, d.sira as sira_ders,
         row_number() over (partition by d.id order by u.sira, kz.sira) as sira
  from public.ders d join public.unite u on u.ders_id = d.id join public.kazanim kz on kz.unite_id = u.id
  where d.kod = any (s.dersler)
) x on x.sira <= 11;
create index on kf_kz (sinif, i);

create temp table kf_soru on commit drop as
select kazanim_id, row_number() over (partition by kazanim_id order by random()) as i,
       count(*) over (partition by kazanim_id) as adet, id, dogru, siklar, zorluk, tahmini_sure_sn
from public.soru where durum = 'dogrulandi' and dershane_id is null and kazanim_id in (select kazanim_id from kf_kz);
create unique index on kf_soru (kazanim_id, i);
analyze kf_kz; analyze kf_soru;

-- ── 4 · Altı haftalık soru çözme geçmişi ──
do $$
declare
  d uuid := app.sabit_uuid('dershane:kuzeyfener');
  gun0 date := app.bugun();
  o record; kz record; q record; q2 record;
  g int; j int; adet int; kz_say int; sec int; havuz int; baslar timestamptz; t timestamptz;
  gercek numeric; e numeric; dogru boolean; y numeric; carpan numeric;
  tet numeric[]; coz int[]; dog int[]; son text[]; art int; vxp int; sure int; hafta_ilerleme numeric; bag text; harf text;
begin
  for o in select * from kf_ogr order by n loop
    select count(*) into kz_say from kf_kz where sinif = o.sinif;
    -- seviye tespitinden gelen başlangıç becerisi
    select array_agg(round(1000 + (o.guc - 1000) * 0.75 + (abs(hashtext(o.n || k.ders_kod)) % 240 - 120) * 0.6 + k.fark * 0.3) order by k.i) into tet from kf_kz k where k.sinif = o.sinif;
    coz := array_fill(0, array[kz_say]);
    dog := array_fill(0, array[kz_say]); son := array_fill(''::text, array[kz_say]);
    art := 0;
    for g in reverse 41..o.birak loop
      carpan := o.tempo;
      if o.davranis = 'yavasladi' and g < 7 then carpan := carpan * 0.3; end if;
      if g < 14 and o.davranis = 'yildiz' then carpan := carpan * 1.1;
      elsif random() < 0.17 and o.davranis = 'normal' then continue; end if;       -- izinli gün
      if extract(isodow from gun0 - g) in (6, 7) then carpan := carpan * 1.35; end if;
      adet := greatest(3, round((7 + random() * 9) * carpan * (0.75 + (41 - g) * 0.012)));
      baslar := (gun0 - g)::timestamp at time zone 'Europe/Istanbul';
      t := baslar + interval '15 hours' + random() * interval '5 hours';
      if g = 0 then t := baslar + (now() - baslar) * (0.35 + random() * 0.3); end if;
      hafta_ilerleme := 0.35 + 0.65 * (41 - g) / 41.0;                             -- konu konu ilerleme
      for j in 1..adet loop
        -- Her oturumda iki-üç konuya odaklan
        if j % 5 = 1 then
          loop
            sec := 1 + floor(random() * kz_say);   -- (random() sorgu içinde her satırda yeniden hesaplanır)
            select * into kz from kf_kz where sinif = o.sinif and i = sec;
            exit when kz.sira <= ceil(11 * hafta_ilerleme);
          end loop;
          select ks.adet into havuz from kf_soru ks where ks.kazanim_id = kz.kazanim_id and ks.i = 1;
        end if;
        gercek := o.guc + kz.fark + (abs(hashtext(o.n || kz.ders_kod)) % 240 - 120)
                  + (41 - g) * case o.davranis when 'yildiz' then 6 when 'dusuyor' then 1 else 3.2 end
                  - case when o.davranis = 'dusuyor' and g < 7 then 420 else 0 end;
        sec := 1 + floor(random() * havuz);
        select * into q from kf_soru where kazanim_id = kz.kazanim_id and i = sec;
        sec := 1 + floor(random() * havuz);
        select * into q2 from kf_soru where kazanim_id = kz.kazanim_id and i = sec;
        -- iki adaydan beceriye uygun olanı (uygulamadaki uyarlamalı seçim gibi)
        if abs(670 + 130 * q2.zorluk - (tet[kz.i] - 130)) < abs(670 + 130 * q.zorluk - (tet[kz.i] - 130)) then q := q2; end if;
        y := 1 / (1 + power(10::numeric, (670 + 130 * q.zorluk - gercek) / 400));
        dogru := random() < 0.08 + 0.9 * y;
        e := 1 / (1 + power(10::numeric, (670 + 130 * q.zorluk - tet[kz.i]) / 400));
        sure := greatest(6000, round(q.tahmini_sure_sn * 1000 * (0.45 + random() * 0.85)));
        t := t + make_interval(secs => sure / 1000.0 + 6);
        exit when t > now();
        art := case when dogru then art + 1 else 0 end;
        vxp := case when dogru then round(10 * q.zorluk * (0.9 + random() * 0.3) * least(1.5, 1 + art * 0.05)) else 0 end;
        bag := case when random() < 0.7 then 'antrenman' when random() < 0.45 then 'odev' when random() < 0.6 then 'duello' else 'tekrar' end;
        select s into harf from jsonb_object_keys(q.siklar) s where s <> q.dogru order by random() limit 1;
        insert into public.cevap (dershane_id, kullanici_id, soru_id, kazanim_id, baglam, secilen, dogru_mu, sure_ms, ipucu_sayisi,
                                  theta_once, theta_sonra, beklenen, xp, altin, olusturma)
        values (d, o.id, q.id, kz.kazanim_id, bag, case when dogru then q.dogru else harf end, dogru, sure,
                case when random() < 0.12 then 1 else 0 end, tet[kz.i],
                tet[kz.i] + case when coz[kz.i] < 20 then 40 else 24 end * (dogru::int - e), round(e, 3), vxp, case when dogru then 2 else 0 end, t);
        tet[kz.i] := round(greatest(500, tet[kz.i] + case when coz[kz.i] < 20 then 40 else 24 end * (dogru::int - e)), 2);
        coz[kz.i] := coz[kz.i] + 1; dog[kz.i] := dog[kz.i] + dogru::int;
        son[kz.i] := right(son[kz.i] || dogru::int, 10);
      end loop;
    end loop;
    insert into public.beceri (dershane_id, kullanici_id, kazanim_id, theta, cozulen, dogru, son10, ustalik)
    select d, o.id, k.kazanim_id, tet[k.i], coz[k.i], dog[k.i], string_to_array(son[k.i], null)::smallint[],
      case when tet[k.i] >= 1500 and coz[k.i] >= 10 and length(replace(son[k.i], '0', '')) >= 8 then 'altin'
           when tet[k.i] >= 1250 and coz[k.i] >= 10 then 'gumus'
           when tet[k.i] >= 1000 and coz[k.i] >= 5 then 'bronz' else 'kesfedilmedi' end
    from kf_kz k where k.sinif = o.sinif and coz[k.i] > 0;
  end loop;
end $$;
analyze public.cevap;

-- ── 5 · İlerleme, karakter, rozet, hata defteri ──
create temp table kf_gun on commit drop as
select kullanici_id, (olusturma at time zone 'Europe/Istanbul')::date as gun, count(*) as soru, sum(xp) as xp
from public.cevap where dershane_id = app.sabit_uuid('dershane:kuzeyfener') group by 1, 2;
create temp table kf_seri on commit drop as
with ada as (select kullanici_id, gun, gun - (row_number() over (partition by kullanici_id order by gun))::int as grup from kf_gun),
     uz as (select kullanici_id, count(*) as uzun, max(gun) as son from ada group by kullanici_id, grup)
select kullanici_id, coalesce(max(uzun) filter (where son >= app.bugun() - 1), 0) as simdi, max(uzun) as en_uzun, max(son) as son from uz group by 1;

insert into public.ogrenci_ilerleme (kullanici_id, dershane_id, xp, altin, seviye, akis_sirasi, toplam_cevap, toplam_dogru, ozellik_puanlari, son_cevap,
  seri_gun, en_uzun_seri, seri_son_gun, seri_dondurucu, gunluk_gun, gunluk_soru, gunluk_hedef, hafta, haftalik_xp, lig_adim, en_iyi_lig_adim, lig_yukselme,
  temizlenen_hata, gorev_tamamlanan, haftalik_gorev_tamamlanan, sabah_cozum, zor_dogru, ipucusuz_dogru, max_ardisik, topluluk_soru)
select o.id, app.sabit_uuid('dershane:kuzeyfener'), c.xp, 120 + (c.dogru * 0.9)::int, 1 + floor(power(c.xp / 100.0, 0.625))::int, c.n, c.n, c.dogru,
  oz.puan, c.son, s.simdi, s.en_uzun, s.son, 1, app.bugun(), coalesce(b.soru, 0), 10, app.hafta_basi(app.bugun()), coalesce(h.xp, 0),
  least(12, greatest(1, 13 - ceil(rank() over (order by c.xp desc) / 8.0)::int)), least(13, greatest(2, 14 - ceil(rank() over (order by c.xp desc) / 8.0)::int)),
  1 + (o.n % 3), (c.n / 22)::int, (s.en_uzun * 1.6)::int, 2 + o.n % 4, c.n / 30, c.zor, (c.dogru * 0.85)::int, 6 + o.n % 9, o.n % 3
from kf_ogr o
join lateral (select sum(cv.xp)::bigint as xp, count(*)::int as n, count(*) filter (where dogru_mu)::int as dogru, max(cv.olusturma) as son,
                     count(*) filter (where dogru_mu and sr.zorluk >= 8)::int as zor
              from public.cevap cv join public.soru sr on sr.id = cv.soru_id where cv.kullanici_id = o.id) c on true
join kf_seri s on s.kullanici_id = o.id
join lateral (select jsonb_build_object('zeka', 0, 'enerji', 0, 'bilgelik', 0, 'ceviklik', 0, 'strateji', 0) || coalesce(jsonb_object_agg(ozellik, p), '{}') as puan
              from (select kk.ozellik, (sum(bc.dogru) * 0.6)::int as p from public.beceri bc join kf_kz kk on kk.kazanim_id = bc.kazanim_id and kk.sinif = o.sinif
                    where bc.kullanici_id = o.id group by 1) z) oz on true
left join kf_gun b on b.kullanici_id = o.id and b.gun = app.bugun()
left join lateral (select sum(xp)::int as xp from kf_gun where kullanici_id = o.id and gun >= app.hafta_basi(app.bugun())) h on true;

insert into public.karakter (kullanici_id, dershane_id, tur, kostum, cerceve, arka_plan)
select o.id, app.sabit_uuid('dershane:kuzeyfener'),
  (array['kivilcim_tilki','bilge_baykus','ruzgar_atmacasi','demir_ayi','golge_kedi','tas_kaplumbaga'])[(o.n - 1) % 6 + 1],
  case when o.n % 3 = 1 then (array['kostum_atki','kostum_gozluk','kostum_sapka'])[o.n / 3 % 3 + 1] end,
  case when o.n % 2 = 1 then (array['cerceve_mor','cerceve_turuncu','cerceve_yesil','cerceve_altin'])[o.n / 2 % 4 + 1] end,
  case when o.n % 4 = 1 then (array['arka_gece','arka_gunbatimi','arka_orman'])[o.n / 4 % 3 + 1] end
from kf_ogr o;
insert into public.envanter (kullanici_id, dershane_id, esya_kod)
select kullanici_id, dershane_id, e from public.karakter, unnest(array[kostum, cerceve, arka_plan]) e
where dershane_id = app.sabit_uuid('dershane:kuzeyfener') and e is not null;

insert into public.kullanici_rozet (kullanici_id, rozet_kod, dershane_id, olusturma)
select i.kullanici_id, r.kod, i.dershane_id, now() - random() * interval '25 days'
from public.ogrenci_ilerleme i
cross join lateral (values
  ('ilk_soru', true), ('soru_100', i.toplam_cevap >= 100), ('soru_500', i.toplam_cevap >= 500), ('dogru_50', i.toplam_dogru >= 50), ('dogru_250', i.toplam_dogru >= 250),
  ('seri_3', i.en_uzun_seri >= 3), ('seri_7', i.en_uzun_seri >= 7), ('seri_30', i.en_uzun_seri >= 30),
  ('ilk_bronz', exists (select 1 from public.beceri b where b.kullanici_id = i.kullanici_id and b.ustalik <> 'kesfedilmedi')),
  ('ilk_gumus', exists (select 1 from public.beceri b where b.kullanici_id = i.kullanici_id and b.ustalik in ('gumus', 'altin'))),
  ('ilk_altin', exists (select 1 from public.beceri b where b.kullanici_id = i.kullanici_id and b.ustalik = 'altin')),
  ('seviye_10', i.seviye >= 10), ('gorev_10', i.gorev_tamamlanan >= 10), ('lig_altin', i.en_iyi_lig_adim >= 7), ('lig_yukselme', i.lig_yukselme >= 1), ('hata_temiz_1', i.temizlenen_hata >= 1)
) r (kod, var)
where i.dershane_id = app.sabit_uuid('dershane:kuzeyfener') and r.var on conflict do nothing;

insert into public.hata_defteri (dershane_id, kullanici_id, kazanim_id, soru_id, secilen, asama, sonraki_tekrar, tekrar_sayisi, durum, olusturma)
select dershane_id, kullanici_id, kazanim_id, soru_id, secilen, sira % 3, case when sira <= 6 then now() - interval '2 hours' else now() + make_interval(days => (sira % 7)::int) end,
       sira % 3, 'acik', olusturma
from (select distinct on (c.kullanici_id, c.soru_id) c.*, row_number() over (partition by c.kullanici_id order by c.olusturma desc) as sira
      from public.cevap c where c.dershane_id = app.sabit_uuid('dershane:kuzeyfener') and not c.dogru_mu) x
where sira <= 18 on conflict do nothing;

insert into public.tespit_oturumu (dershane_id, kullanici_id, ders_id, theta, hedef_soru, soru_sayisi, dogru, bitis, olusturma)
select app.sabit_uuid('dershane:kuzeyfener'), o.id, dr.id, round(o.guc), 10, 10, 6, now() - interval '40 days', now() - interval '40 days'
from kf_ogr o join kf_sinif s on s.no = o.sinif join public.ders dr on dr.kod = any (s.dersler);

-- Bugünün ve haftanın görevleri: ilerleme çözülen sorularla tutarlı (uygulama görev yoksa sıfırdan üretirdi)
insert into public.kullanici_gorev (dershane_id, kullanici_id, gorev_kod, tur, donem, baslik, hedef, ilerleme, parametre, odul_xp, odul_altin, tamamlandi)
select app.sabit_uuid('dershane:kuzeyfener'), o.id, g.kod, g.tur, g.donem, g.baslik, g.hedef, least(g.hedef, g.ilerleme), g.parametre, g.xp, g.altin,
       case when g.ilerleme >= g.hedef then now() - interval '30 minutes' end
from kf_ogr o
join lateral (select kz.id, u.ad from public.beceri b join public.kazanim kz on kz.id = b.kazanim_id join public.unite u on u.id = kz.unite_id
              where b.kullanici_id = o.id and b.cozulen > 0 order by b.theta limit 1) z on true
cross join lateral (
  select count(*) filter (where c.olusturma >= app.bugun()::timestamp at time zone 'Europe/Istanbul')::int as bugun,
         count(*) filter (where c.olusturma >= app.bugun()::timestamp at time zone 'Europe/Istanbul' and c.dogru_mu)::int as bugun_dogru,
         count(*) filter (where c.olusturma >= app.bugun()::timestamp at time zone 'Europe/Istanbul' and c.kazanim_id = z.id)::int as bugun_zayif,
         count(*)::int as hafta
  from public.cevap c where c.kullanici_id = o.id and c.olusturma >= app.hafta_basi(app.bugun())::timestamp at time zone 'Europe/Istanbul') c
cross join lateral (select count(*) filter (where soru >= 10)::int as gun from kf_gun where kullanici_id = o.id and gun >= app.hafta_basi(app.bugun())) h
cross join lateral (values
  ('zayif_konu', 'gunluk', app.bugun(), 'Zayıf konundan 5 soru çöz: ' || z.ad, 5, c.bugun_zayif, jsonb_build_object('kazanimId', z.id), 40, 30),
  ('soru_10', 'gunluk', app.bugun(), '10 soru çöz', 10, c.bugun, '{}'::jsonb, 30, 30),
  ('dogru_8', 'gunluk', app.bugun(), '8 soruyu doğru yap', 8, c.bugun_dogru, '{}', 30, 30),
  ('h_soru_100', 'haftalik', app.hafta_basi(app.bugun()), 'Bu hafta 100 soru çöz', 100, c.hafta, '{}', 150, 100),
  ('h_hedef_5', 'haftalik', app.hafta_basi(app.bugun()), 'Bu hafta 5 gün günlük hedefini tamamla', 5, h.gun, '{}', 150, 100),
  ('h_ustalik_2', 'haftalik', app.hafta_basi(app.bugun()), '2 kazanımın ustalığını yükselt', 2, least(1, c.hafta / 25), '{}', 150, 100),
  ('h_temizle_5', 'haftalik', app.hafta_basi(app.bugun()), 'Hata defterinden 5 soru temizle', 5, least(4, c.hafta / 12), '{}', 150, 100)
) g (kod, tur, donem, baslik, hedef, ilerleme, parametre, xp, altin);

-- ── 6 · Haftalık lig (son 4 hafta + bu hafta) ──
do $$
declare h date; k int; g uuid; b date := app.hafta_basi(app.bugun());
begin
  for i in reverse 4..0 loop
    h := b - i * 7;
    for k in 1..4 loop
      insert into public.lig_grubu (dershane_id, sezon, hafta, kademe, kapandi)
      values (app.sabit_uuid('dershane:kuzeyfener'), app.sezon_no(h), h, k, case when i > 0 then (h + 7)::timestamptz end) returning id into g;
      insert into public.lig_uyelik (grup_id, kullanici_id, dershane_id, hafta, xp, sira, sonuc)
      select g, x.kullanici_id, app.sabit_uuid('dershane:kuzeyfener'), h, x.xp, case when i > 0 then x.s end,
             case when i > 0 then case when x.s <= 5 then 'yukseldi' when x.s > x.n - 5 then 'dustu' else 'kaldi' end end
      from (select il.kullanici_id, coalesce(sum(kg.xp), 0)::int as xp, rank() over (order by coalesce(sum(kg.xp), 0) desc, il.kullanici_id) as s, count(*) over () as n
            from public.ogrenci_ilerleme il left join kf_gun kg on kg.kullanici_id = il.kullanici_id and kg.gun >= h and kg.gun < h + 7
            where il.dershane_id = app.sabit_uuid('dershane:kuzeyfener') and (il.lig_adim - 1) / 3 + 1 = k group by il.kullanici_id) x;
    end loop;
  end loop;
end $$;

-- ── 7 · Düellolar ve kupalar ──
insert into public.duello (dershane_id, mod, ders_id, a, b, durum, tur_sayisi, gecerli_tur, skor_a, skor_b, sure_a, sure_b, kazanan, kupa_a, kupa_b, baslangic, bitis, olusturma)
select app.sabit_uuid('dershane:kuzeyfener'), case when x.r3 < 0.75 then 'dereceli' else 'arkadas' end, dr.id, x.a, x.b, 'bitti', 5, 5, x.sa, x.sb,
  70000 + (x.r1 * 60000)::int, 70000 + (x.r2 * 60000)::int, case when x.sa > x.sb then 'a' else 'b' end,
  case when x.sa > x.sb then 16 else -14 end, case when x.sb > x.sa then 16 else -14 end, x.t, x.t + interval '4 minutes', x.t
from (
  select a.id as a, b.id as b, a.sinif, y.r1, y.r2, y.r3, y.t,
    case when y.r1 + (a.guc - b.guc) / 900 > 0.5 then 3 + (y.r2 > 0.6)::int else 1 + (y.r2 > 0.5)::int end as sa,
    case when y.r1 + (a.guc - b.guc) / 900 > 0.5 then 1 + (y.r3 > 0.5)::int else 3 + (y.r3 > 0.6)::int end as sb
  from (select g, 1 + floor(random() * 96)::int as an, 1 + floor(random() * 11)::int as kay, random() as r1, random() as r2, random() as r3,
               now() - random() * interval '24 days' - interval '20 minutes' as t from generate_series(1, 420) g) y
  join kf_ogr a on a.n = case when y.g % 14 = 0 then 1 when y.g % 21 = 0 then 49 else y.an end
  join kf_ogr b on b.sinif = a.sinif and b.n = (a.sinif - 1) * 12 + 1 + ((a.n - 1) % 12 + y.kay) % 12
  where a.birak = 0 and b.birak = 0
) x
join lateral (select dersler[1 + (x.r2 * 1000)::int % array_length(dersler, 1)] as kod from kf_sinif where no = x.sinif) dk on true
join public.ders dr on dr.kod = dk.kod;

with t as (
  select k, count(*) as n, count(*) filter (where kz) as g, sum(kupa) as kupa from (
    select a as k, kazanan = 'a' as kz, kupa_a as kupa from public.duello where dershane_id = app.sabit_uuid('dershane:kuzeyfener')
    union all select b, kazanan = 'b', kupa_b from public.duello where dershane_id = app.sabit_uuid('dershane:kuzeyfener')) z group by k)
update public.ogrenci_ilerleme i set duello_toplam = t.n, duello_galibiyet = t.g, kupa = greatest(0, 60 + t.kupa), duello_seri = t.g % 4, en_uzun_duello_seri = 3 + t.g % 5
from t where t.k = i.kullanici_id;

-- ── 8 · Ödevler ──
do $$
declare
  d uuid := app.sabit_uuid('dershane:kuzeyfener'); t record; h int; od uuid; kzler uuid[]; adet int; v_son timestamptz; dk text;
begin
  for t in select distinct on (kt.sinif, kt.brans) kt.*, s.dersler from kf_ogretmen kt join kf_sinif s on s.no = kt.sinif order by kt.sinif, kt.brans, kt.kisa loop
    for h in 0..3 loop
      select x into dk from unnest(t.dersler) x
      where (t.brans = 'matematik' and x ~ 'matematik|geometri') or (t.brans = 'fen' and x ~ 'fen|fizik|kimya|biyoloji')
         or (t.brans = 'turkce' and x ~ 'turkce|edebiyat') or (t.brans = 'sosyal' and x ~ 'tarih|cografya|felsefe') order by random() limit 1;
      continue when dk is null;
      select array_agg(kazanim_id) into kzler from (select kazanim_id from kf_kz where sinif = t.sinif and ders_kod = dk order by fark + random() * 200 limit 2) z;
      adet := 10 + 5 * (random() * 2)::int;
      v_son := (app.bugun() - h * 7 + 2 + (random() * 2)::int)::timestamp at time zone 'Europe/Istanbul' + interval '23 hours 59 minutes';
      insert into public.odev (dershane_id, olusturan_id, baslik, kazanim_ids, soru_sayisi, zorluk_modu, son_tarih, olusturma)
      values (d, t.id, (select ad from public.ders where kod = dk) || ' — ' || (array['bu haftanın tekrarı', 'konu pekiştirme', 'deneme öncesi hazırlık', 'eksik kapatma'])[h + 1],
              kzler, adet, 'uyarlamali', v_son, v_son - interval '5 days') returning id into od;
      insert into public.odev_atama (odev_id, kullanici_id, dershane_id, cozulen, dogru, bitis)
      select od, o.id, d, x.c, round(x.c * least(0.95, greatest(0.3, (o.guc - 700) / 800 + random() * 0.2))),
             case when x.c = adet then least(now() - random() * interval '10 hours', v_son - random() * interval '3 days') end
      from kf_ogr o, lateral (select case
          when o.birak > 0 and h <= 1 then 0
          when o.davranis = 'yavasladi' and h = 1 then 3
          when h = 0 and o.n = 1 then 4
          when h = 0 then (array[0, adet, 4, adet, adet, 7])[1 + (o.n * 7 + t.sinif) % 6]
          when random() < 0.035 and o.davranis <> 'yildiz' then (random() * (adet - 1))::int else adet end as c) x
      where o.sinif = t.sinif;
    end loop;
  end loop;
end $$;

-- ── 9 · Denemeler ──
do $$
declare d uuid := app.sabit_uuid('dershane:kuzeyfener'); i int; dn uuid; v_tur text;
begin
  foreach v_tur in array array['LGS', 'TYT'] loop
    for i in 1..4 loop
      insert into public.deneme (dershane_id, ad, tarih, sinav_turu, olusturan_id)
      values (d, format('Kuzey Fener %s Denemesi %s', v_tur, i), app.bugun() - (33 - i * 7 - case when v_tur = 'TYT' then 1 else 0 end), v_tur, pg_temp.k('kurucu')) returning id into dn;
      insert into public.deneme_sonuc (deneme_id, kullanici_id, dershane_id, ders, dogru, yanlis, net)
      select dn, o.id, d, x.ders, x.dg, x.yn, round(x.dg - x.yn / case when v_tur = 'LGS' then 3.0 else 4.0 end, 2)
      from (
        select o.id, q.ders, dg, least(q.soru - dg, round((q.soru - dg) * (0.45 + random() * 0.4)))::int as yn, o.n
        from kf_ogr o join kf_sinif s on s.no = o.sinif and s.tur = v_tur
        cross join lateral (select * from (values
          ('LGS', 'Türkçe', 20, 'lgs_turkce'), ('LGS', 'Matematik', 20, 'lgs_matematik'), ('LGS', 'Fen Bilimleri', 20, 'lgs_fen'),
          ('LGS', 'T.C. İnkılap Tarihi ve Atatürkçülük', 10, 'lgs_inkilap'), ('LGS', 'Din Kültürü ve Ahlak Bilgisi', 10, 'lgs_din'), ('LGS', 'İngilizce', 10, 'lgs_ingilizce'),
          ('TYT', 'Türkçe', 40, 'tyt_turkce'), ('TYT', 'Temel Matematik', 30, 'tyt_matematik'), ('TYT', 'Geometri', 10, 'tyt_geometri'),
          ('TYT', 'Fizik', 7, 'tyt_fizik'), ('TYT', 'Kimya', 7, 'tyt_kimya'), ('TYT', 'Biyoloji', 6, 'tyt_biyoloji'),
          ('TYT', 'Tarih', 5, 'tyt_tarih'), ('TYT', 'Coğrafya', 5, 'tyt_cografya'), ('TYT', 'Felsefe', 5, 'tyt_felsefe')) v (t, ders, soru, kod) where v.t = v_tur) q
        cross join lateral (select greatest(0, least(q.soru, round(q.soru * (0.25 + (o.guc + (abs(hashtext(o.n || q.kod)) % 240 - 120)
            + i * case o.davranis when 'yildiz' then 45 when 'dusuyor' then -55 when 'birakti' then -25 else 26 * o.tempo end - 900
            - case when q.ders like '%atematik%' then 110 else 0 end) / 900 + (abs(hashtext(o.n || q.kod || i)) % 100) / 1400.0))))::int as dg) p
        where not (i = 4 and o.davranis = 'birakti')
      ) x join kf_ogr o on o.id = x.id;
    end loop;
  end loop;
end $$;

-- ── 10 · Klanlar ──
do $$
declare d uuid := app.sabit_uuid('dershane:kuzeyfener'); r record; k uuid; b uuid; toplam int;
begin
  for r in select * from (values
    ('Deniz Feneri', 'Yolu biz aydınlatırız', '{"kalkan": "kanatli", "simge": "ates", "renk": "#1F6FEB"}', 'acik', 1, 14, 3100),
    ('Pusula', 'Her soru bir yön', '{"kalkan": "yuvarlak", "simge": "yildiz", "renk": "#FFC914"}', 'basvurulu', 15, 26, 2300),
    ('Dalgakıran', 'Zor soru, sağlam duruş', '{"kalkan": "klasik", "simge": "dag", "renk": "#3E9B5A"}', 'acik', 27, 36, 1500),
    ('Kuzey Yıldızı', 'Gözümüz hedefte', '{"kalkan": "tacli", "simge": "yildiz", "renk": "#7C5CFA"}', 'acik', 49, 61, 3600),
    ('Fırtınakuşları', 'Fırtınada uçarız', '{"kalkan": "sivri", "simge": "simsek", "renk": "#F2711C"}', 'basvurulu', 62, 74, 1900),
    ('Limit Sonsuz', 'Durmak yok', '{"kalkan": "klasik", "simge": "kitap", "renk": "#E4572E"}', 'davet', 85, 96, 2700)
  ) t (ad, slogan, amblem, katilim, bas, son, katki) loop
    insert into public.klan (dershane_id, ad, slogan, amblem, katilim_turu, lider_id, olusturan_id, katki_toplam, seviye, kupa, olusturma)
    select d, r.ad, r.slogan, r.amblem::jsonb, r.katilim, id, id, r.katki, app.klan_seviyesi(r.katki), r.katki / 20, now() - interval '55 days' from kf_ogr where n = r.bas
    returning id into k;
    insert into public.klan_uyelik (kullanici_id, klan_id, dershane_id, rol, katilma, toplam_katki, hafta, haftalik_katki, son_katki)
    select o.id, k, d, case when o.n = r.bas then 'lider' when o.n = r.bas + 1 then 'yardimci' else 'uye' end, now() - interval '50 days',
           (r.katki / (r.son - r.bas + 1) * (0.6 + random() * 0.8))::int, app.hafta_basi(app.bugun()),
           coalesce((select sum(soru) from kf_gun g where g.kullanici_id = o.id and g.gun >= app.hafta_basi(app.bugun())), 0), now() - random() * interval '9 hours'
    from kf_ogr o where o.n between r.bas and r.son;
    perform app.klan_hafta_hazirla(k);
    select sum(haftalik_katki) into toplam from public.klan_uyelik where klan_id = k;
    update public.klan_gorev set ilerleme = least(hedef, toplam) where klan_id = k and kod = 'toplam_soru';
    update public.klan_gorev set ilerleme = least(hedef, (select count(*) from public.klan_uyelik where klan_id = k and haftalik_katki >= 30)) where klan_id = k and kod = 'herkes_30';
    select id into b from public.boss where klan_id = k;
    insert into public.boss_hasar (boss_id, kullanici_id, hasar, vurus)
    select b, u.kullanici_id, (12 + random() * 38)::int, 4 + (random() * 9)::int from public.klan_uyelik u where u.klan_id = k and random() < 0.75;
    update public.boss set kalan_can = greatest(can / 5, can - coalesce((select sum(hasar) from public.boss_hasar where boss_id = b), 0)) where id = b;
    insert into public.klan_mesaj (klan_id, dershane_id, kullanici_id, tur, kod, metin, olusturma)
    select k, d, o.id, m.tur, m.kod, m.metin, now() - m.once from (values
      (0, 'hazir', 'selam', null, interval '1 day 3 hours'), (2, 'hazir', 'boss', null, interval '22 hours'),
      (1, 'serbest', null, 'Boss''un canı yarıya indi, akşam bir tur daha girelim', interval '5 hours'),
      (3, 'serbest', null, 'Ben 20 soruluk hakkımı bitirdim, sıra sizde', interval '4 hours'), (0, 'hazir', 'hedef', null, interval '95 minutes')) m (ek, tur, kod, metin, once)
    join kf_ogr o on o.n = r.bas + m.ek order by m.once desc;
  end loop;
end $$;

-- ── 11 · Topluluk, duyuru, etkinlik, rehberlik, turnuva, fatura ──
do $$
declare
  d uuid := app.sabit_uuid('dershane:kuzeyfener'); r record; s uuid; tr uuid; m int; a uuid; b uuid; kz uuid; ds uuid; galip uuid[];
begin
  for r in select * from (values
    (3, 2, 'lgs_matematik', 'Bir sayının karekökünün hangi iki tam sayı arasında olduğunu hızlıca nasıl buluyorsunuz? √75 için hep deneyerek gidiyorum.',
      'Tam kare sayıları ezberle: 64 < 75 < 81 olduğu için √75, 8 ile 9 arasında. 75, 81''e daha yakın olduğundan 9''a daha yakındır.', 'ogretmen', 7),
    (5, 1, 'lgs_fen', 'Basınç sorularında temas yüzeyi yarıya inince basınç neden iki katına çıkıyor?',
      'Basınç = kuvvet / yüzey. Ağırlık aynı kalıp yüzey yarıya inince bölüm iki katına çıkar. 60 N, 2 m²: 30 Pa; 60 N, 1 m²: 60 Pa.', 'soran', 26),
    (1, 9, 'lgs_turkce', 'Fiilimsi ile çekimli fiili karıştırıyorum. "Koşarak geldi" cümlesinde hangisi fiilimsi?',
      '"Koşarak" fiilimsi (zarf-fiil), çünkü -arak eki almış ve kişi eki almıyor. "Geldi" ise zaman ve kişi alan çekimli fiil.', 'soran', 50),
    (49, 52, 'tyt_matematik', 'Üslü denklemlerde tabanlar farklıysa nereden başlamalıyım? 4^(x+1) = 8^x gibi.',
      'İkisini de aynı tabanda yaz: 4 = 2², 8 = 2³. O zaman 2x + 2 = 3x, buradan x = 2 çıkar. Yerine koy: 4³ = 64, 8² = 64.', 'ogretmen', 9),
    (53, 49, 'tyt_fizik', 'Sabit hızla giden cisme etki eden net kuvvet neden sıfır, hareket ediyor sonuçta?',
      'Kuvvet hareketi değil, hızdaki değişimi sağlar. Hız sabitse ivme sıfırdır, F = m·a olduğundan net kuvvet de sıfırdır.', 'soran', 31),
    (63, 65, 'tyt_cografya', 'Türkiye''de yerel saat farkını hesaplarken hangi iki meridyeni alıyoruz?',
      'En batı 26° Doğu, en doğu 45° Doğu. Arada 19 meridyen var, her biri 4 dakika: 19 × 4 = 76 dakika.', 'soran', 75),
    (10, null, 'lgs_matematik', 'EBOB mu EKOK mu kullanacağımı sorudan nasıl anlarım?', null, null, 2),
    (55, null, 'tyt_kimya', 'Mol sorularında hangi formülü seçeceğimi karıştırıyorum, siz bir yol izliyor musunuz?', null, null, 3)
  ) t (soran, cevaplayan, ders, metin, cevap, kabul, saat) loop
    insert into public.topluluk_soru (dershane_id, sube_id, sinif_id, soran_id, gorunurluk, ders_id, metin, durum, olusturma)
    select d, ks.sube, ks.id, o.id, 'dershane', (select id from public.ders where kod = r.ders), r.metin, case when r.kabul is null then 'acik' else 'cozuldu' end, now() - make_interval(hours => r.saat)
    from kf_ogr o join kf_sinif ks on ks.no = o.sinif where o.n = r.soran returning id into s;
    if r.cevap is not null then
      insert into public.topluluk_cevap (soru_id, dershane_id, cevaplayan_id, aciklama, ai_durum, kabul, kabul_zamani, xp, altin, ornek_cozum, olusturma)
      select s, d, o.id, r.cevap, 'tamam', r.kabul, now() - make_interval(hours => r.saat - 2), 40, 20, r.kabul = 'ogretmen', now() - make_interval(hours => r.saat) + interval '50 minutes' from kf_ogr o where o.n = r.cevaplayan;
      update public.ogrenci_ilerleme i set topluluk_kabul = topluluk_kabul + 1 from kf_ogr o where o.n = r.cevaplayan and i.kullanici_id = o.id;
    end if;
  end loop;

  insert into public.duyuru (dershane_id, sube_id, sinif_id, olusturan_id, baslik, metin, olusturma) values
    (d, null, null, pg_temp.k('kurucu'), 'Hafta sonu etüt saatleri', 'Cumartesi ve pazar etütleri 10.00-16.00 arasında. Tekrar listeni uygulamadan açıp getirmeyi unutma.', now() - interval '20 hours'),
    (d, null, app.sabit_uuid('sinif:kf-8-A'), pg_temp.k('ogretmen'), 'Üslü ifadeler ödevi', 'Son 5 soruyu birlikte çözeceğiz. Takıldığın soruyu toplulukta sor, sınıfta oradan başlayalım.', now() - interval '2 days'),
    (d, app.sabit_uuid('sube:kf-sahil'), null, pg_temp.k('mudur.sahil'), 'Veli görüşmeleri', 'Görüşmeler çarşamba günü 17.00''de başlıyor. Randevu için sekreterliğe uğrayabilirsiniz.', now() - interval '4 days'),
    (d, null, null, pg_temp.k('kurucu'), 'Deneme sonuçları açıklandı', 'Dördüncü denemenin sonuçları Gelişimim sayfasında. Zayıf çıkan dersler için telafi ödevleri atandı.', now() - interval '5 days');

  insert into public.etkinlik (dershane_id, ad, aciklama, tur, baslangic, bitis, sinif_ids, odul, olusturan_id) values
    (d, 'LGS Deneme 5', 'Tüm 8. sınıflar, kendi şubesinde.', 'deneme', ((app.bugun() + 5)::timestamp + time '10:00') at time zone 'Europe/Istanbul', ((app.bugun() + 5)::timestamp + time '12:30') at time zone 'Europe/Istanbul',
      (select array_agg(id) from kf_sinif where tur = 'LGS'), null, pg_temp.k('kurucu')),
    (d, 'Yılbaşı bilgi yarışması', 'Akşam canlı yarışma. Telefonundan katıl.', 'canli', ((app.bugun() + 8)::timestamp + time '20:00') at time zone 'Europe/Istanbul', ((app.bugun() + 8)::timestamp + time '20:30') at time zone 'Europe/Istanbul', null, 'İlk üçe kitap seti', pg_temp.k('kurucu')),
    (d, 'Matematik turnuvası finali', '8-A final maçı', 'turnuva', ((app.bugun() - 6)::timestamp + time '19:00') at time zone 'Europe/Istanbul', ((app.bugun() - 6)::timestamp + time '20:00') at time zone 'Europe/Istanbul', array[app.sabit_uuid('sinif:kf-8-A')], 'Kablosuz kulaklık', pg_temp.k('ogretmen'));

  insert into public.rehberlik_not (dershane_id, ogrenci_id, yazar_id, tur, metin, plan_tarihi, tamamlandi, olusturma)
  select d, o.id, pg_temp.k('rehber'), x.tur, x.metin, x.plan, x.bitti, now() - x.once from (values
    (17, 'gorusme', 'Bir haftadır soru çözmüyor. Ailesiyle görüşülecek, okul sınavları denk gelmiş olabilir.', now() + interval '1 day', false, interval '1 day'),
    (31, 'not', 'Derse geliyor ama evde çalışmıyor. Günde 10 soruluk küçük hedefle başlayacağız.', null, false, interval '2 days'),
    (8, 'gorusme', 'Tempo düştü. Görüşmede sınav kaygısından bahsetti, haftalık plan yapıldı.', now() - interval '2 days', true, interval '4 days'),
    (22, 'hedef', 'Matematikte doğruluk oranını iki haftada %60''ın üstüne çıkarmak.', now() + interval '10 days', false, interval '3 days'),
    (1, 'hedef', 'Deneme netini 80 bandında sabitlemek. İnkılap tekrarları cuma günlerine alındı.', now() + interval '14 days', false, interval '6 days'),
    (58, 'gorusme', 'Mezun arkadaş grubundan etkilenmiş. Çalışma saatlerini akşama aldık.', now() + interval '2 days', false, interval '1 day')
  ) x (n, tur, metin, plan, bitti, once) join kf_ogr o on o.n = x.n;

  -- 8 kişilik tamamlanmış sınıf turnuvası
  select id into ds from public.ders where kod = 'lgs_matematik';
  insert into public.turnuva (dershane_id, sinif_id, olusturan_id, ad, ders_id, boyut, durum, tur, kazanan_id, odul, olusturma, bitis)
  values (d, app.sabit_uuid('sinif:kf-8-A'), pg_temp.k('ogretmen'), '8-A Matematik Turnuvası', ds, 8, 'bitti', 3, pg_temp.k('ogrenci'), 'Kablosuz kulaklık', now() - interval '8 days', now() - interval '6 days') returning id into tr;
  select array_agg(id order by n) into galip from kf_ogr where n in (1, 2, 3, 4, 5, 6, 7, 9);
  insert into public.turnuva_mac (turnuva_id, dershane_id, tur, sira, a, b, kazanan, durum) values
    (tr, d, 1, 1, galip[1], galip[2], galip[1], 'bitti'), (tr, d, 1, 2, galip[3], galip[4], galip[4], 'bitti'),
    (tr, d, 1, 3, galip[5], galip[6], galip[5], 'bitti'), (tr, d, 1, 4, galip[7], galip[8], galip[8], 'bitti'),
    (tr, d, 2, 1, galip[1], galip[4], galip[1], 'bitti'), (tr, d, 2, 2, galip[5], galip[8], galip[5], 'bitti'),
    (tr, d, 3, 1, galip[1], galip[5], galip[1], 'bitti');
  insert into public.odul (dershane_id, kaynak, kaynak_id, baslik, kazanan_id, odul)
  values (d, 'turnuva', tr, '8-A Matematik Turnuvası birincisi', galip[1], 'Kablosuz kulaklık');

  -- Öğretmenlerin eklediği kısa konu notları
  insert into public.konu_anlatimi (dershane_id, ogretmen_id, kazanim_id, baslik, tur, metin, izlenme, olusturma)
  select d, pg_temp.k(x.kim), kz.id, x.baslik, 'metin', x.metin, x.izlenme, now() - x.once
  from (values
    ('ogretmen', 'LGS.MAT.02.04', 'Kareköklü ifadeyi iki tam sayı arasına yerleştirme', E'Önce yakındaki **tam kareleri** yaz.\n\n$\\sqrt{30}$ için: $25 < 30 < 36$ olduğundan $5 < \\sqrt{30} < 6$.\n\n30 sayısı 25''e daha yakın; o hâlde sonuç 5,5''ten küçüktür.', 41, interval '12 days'),
    ('ogretmen', 'M.8.1.2.2', 'Üslü ifadelerde en sık yapılan iki hata', E'1. $-2^4$ ile $(-2)^4$ aynı değildir: ilki $-16$, ikincisi $16$.\n2. Tabanlar aynıysa çarpmada üsler **toplanır**, tabanlar çarpılmaz: $3^2 \\cdot 3^4 = 3^6$.', 57, interval '20 days'),
    ('ogretmen.fen', 'TYT.FIZ.02.03', 'Net kuvvet sorularında üç adım', E'1. Cisme etki eden bütün kuvvetleri çiz.\n2. Aynı doğrultudakileri topla, zıt olanları çıkar.\n3. $F_{net} = m \\cdot a$ yaz ve birimleri kontrol et.', 33, interval '9 days'),
    ('ogretmen.turkce', 'LGS.TR.02.02', 'Mecaz mı, terim mi?', E'Sözcüğü bir bilim ya da meslek dalı kendi anlamıyla kullanıyorsa **terim**dir.\nGerçek anlamından tamamen uzaklaştıysa **mecaz**dır: "sıcak karşılamak".', 28, interval '16 days')
  ) x (kim, kod, baslik, metin, izlenme, once) join public.kazanim kz on kz.kod = x.kod;

  insert into public.fatura (dershane_id, donem, tutar, vade, durum, odeme_tarihi, aciklama)
  select d, to_char(app.bugun() - make_interval(months => i), 'YYYY-MM'), 7200, (date_trunc('month', app.bugun()) - make_interval(months => i))::date + 27,
         case when i = 0 then 'bekliyor' else 'odendi' end, case when i > 0 then (date_trunc('month', app.bugun()) - make_interval(months => i))::date + 9 end, 'Aylık kullanım'
  from generate_series(0, 2) i;
end $$;

-- Kurulum sırasında tetiklenen bildirimler gönderilmesin
delete from public.bildirim_kuyruk where kullanici_id in (select id from public.kullanici where dershane_id = app.sabit_uuid('dershane:kuzeyfener'));

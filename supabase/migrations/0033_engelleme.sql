-- 0033 · Öğrenci engelleme (App Store 1.2, Google Play kullanıcı içeriği kuralı)
-- Engellenen kişinin klan mesajları, topluluk soruları ve cevapları engelleyene görünmez;
-- engelleyene takma adla düello da gönderemez. Engellenen kişiye haber verilmez, personel her şeyi görmeyi sürdürür.

create table public.kullanici_engel (
  engelleyen_id uuid not null references public.kullanici (id) on delete cascade,
  engellenen_id uuid not null references public.kullanici (id) on delete cascade,
  dershane_id   uuid not null references public.dershane (id) on delete cascade,
  olusturma     timestamptz not null default now(),
  primary key (engelleyen_id, engellenen_id),
  check (engelleyen_id <> engellenen_id)
);
create index kullanici_engel_engellenen on public.kullanici_engel (engellenen_id);
create index kullanici_engel_dershane on public.kullanici_engel (dershane_id);
alter table public.kullanici_engel enable row level security;
revoke all on public.kullanici_engel from anon, authenticated;

create or replace function app.engelli_mi(p_kullanici uuid, p_diger uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.kullanici_engel where engelleyen_id = p_kullanici and engellenen_id = p_diger)
$$;

/** İçeriğin yazarını engeller. Yazarın kimliği istemciye gitmez; bu yüzden içerik numarasıyla çağrılır. */
create or replace function public.yazari_engelle(p_hedef_tur text, p_hedef_id text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v uuid := auth.uid();
  v_d uuid;
  v_yazar uuid;
begin
  select dershane_id into v_d from public.kullanici where id = v and tur = 'ogrenci';
  if v_d is null then raise exception 'ortak.yetkisiz' using errcode = '42501'; end if;
  if p_hedef_tur = 'klan_mesaj' then
    select m.kullanici_id into v_yazar from public.klan_mesaj m
    join public.klan_uyelik u on u.klan_id = m.klan_id and u.kullanici_id = v where m.id = p_hedef_id::bigint;
  elsif p_hedef_tur = 'topluluk_soru' then
    select soran_id into v_yazar from public.topluluk_soru where id = p_hedef_id::uuid and dershane_id = v_d;
  elsif p_hedef_tur = 'topluluk_cevap' then
    select cevaplayan_id into v_yazar from public.topluluk_cevap where id = p_hedef_id::uuid and dershane_id = v_d;
  end if;
  if v_yazar is null or v_yazar = v then raise exception 'sikayet.gecersiz'; end if;
  insert into public.kullanici_engel (engelleyen_id, engellenen_id, dershane_id) values (v, v_yazar, v_d) on conflict do nothing;
end $$;

create or replace function public.engellediklerim()
returns table (id uuid, takma_ad text) language sql stable security definer set search_path = '' as $$
  select k.id, k.takma_ad::text from public.kullanici_engel e join public.kullanici k on k.id = e.engellenen_id
  where e.engelleyen_id = auth.uid() order by e.olusturma desc
$$;

create or replace function public.engeli_kaldir(p_kullanici uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.kullanici_engel where engelleyen_id = auth.uid() and engellenen_id = p_kullanici
$$;

revoke all on function public.yazari_engelle(text, text), public.engellediklerim(), public.engeli_kaldir(uuid) from public, anon;
grant execute on function public.yazari_engelle(text, text), public.engellediklerim(), public.engeli_kaldir(uuid) to authenticated;

-- ── Okuma yolları: engellenenin içeriği süzülür ──
create or replace function app.topluluk_gorebilir(p_kullanici uuid, p_soru public.topluluk_soru)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select k.dershane_id = p_soru.dershane_id
    and not app.engelli_mi(p_kullanici, p_soru.soran_id)
    -- LGS öğrencisine AYT Kimya sorusu gelmesin: yalnızca kendi dersleri (sorduğu soru her zaman görünür)
    and (p_soru.soran_id = p_kullanici or p_soru.ders_id is null or p_soru.ders_id in (select id from public.sistem_ogrenci_dersleri(p_kullanici)))
    and (p_soru.durum <> 'gizli' or p_soru.soran_id = p_kullanici)
    and (
      p_soru.soran_id = p_kullanici
      or p_soru.gorunurluk = 'dershane'
      or (p_soru.gorunurluk = 'sube' and k.sube_id is not distinct from p_soru.sube_id)
      or (p_soru.gorunurluk = 'sinif' and exists (
            select 1 from public.sinif_uyelik su where su.kullanici_id = p_kullanici and su.sinif_id = p_soru.sinif_id))
    )
  from public.kullanici k where k.id = p_kullanici
$$;

create or replace function public.sistem_topluluk_detay(p_kullanici uuid, p_soru uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_s public.topluluk_soru;
begin
  select * into v_s from public.topluluk_soru where id = p_soru;
  if not found or not app.topluluk_gorebilir(p_kullanici, v_s) then raise exception 'topluluk.bulunamadi'; end if;
  return jsonb_build_object(
    'id', v_s.id, 'metin', v_s.metin, 'gorsel_yol', v_s.gorsel_yol, 'durum', v_s.durum, 'gorunurluk', v_s.gorunurluk,
    'olusturma', v_s.olusturma, 'benim', v_s.soran_id = p_kullanici,
    'soran', (select takma_ad::text from public.kullanici where id = v_s.soran_id),
    'ders', (select ad from public.ders where id = v_s.ders_id),
    'sinav_turu', (select sinav_turu from public.ders where id = v_s.ders_id),
    'kazanim', (select jsonb_build_object('kod', kod, 'aciklama', aciklama) from public.kazanim where id = v_s.kazanim_id),
    'ai_ipucu', v_s.ai_ipucu, 'ai_cozum', v_s.ai_cozum,
    'cevaplar', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'sik', c.sik, 'aciklama', c.aciklama, 'gorsel_yol', c.gorsel_yol, 'olusturma', c.olusturma,
        'cevaplayan', k.takma_ad::text, 'benim', c.cevaplayan_id = p_kullanici,
        'ai_durum', c.ai_durum, 'ai_dogru', c.ai_dogru, 'ai_aciklama_yeterli', c.ai_aciklama_yeterli,
        'kabul', c.kabul, 'ornek_cozum', c.ornek_cozum, 'xp', c.xp,
        'mentor', (select count(*) >= 10 from public.topluluk_cevap c2
                   join public.topluluk_soru s2 on s2.id = c2.soru_id
                   join public.beceri b on b.kullanici_id = c2.cevaplayan_id and b.kazanim_id = s2.kazanim_id and b.ustalik = 'altin'
                   where c2.cevaplayan_id = c.cevaplayan_id and c2.kabul is not null))
        order by (c.kabul is not null) desc, c.olusturma)
      from public.topluluk_cevap c join public.kullanici k on k.id = c.cevaplayan_id
      where c.soru_id = v_s.id and (not c.gizli or c.cevaplayan_id = p_kullanici)
        and not app.engelli_mi(p_kullanici, c.cevaplayan_id)), '[]'::jsonb)
  );
end;
$$;

create or replace function public.sistem_klan_mesajlar(p_kullanici uuid, p_sonra bigint default 0, p_limit integer default 50)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(x order by x.id), '[]'::jsonb) from (
    select m.id, m.tur, m.kod, m.metin, m.olusturma, m.kullanici_id = p_kullanici as benim,
      k.takma_ad::text as takma_ad, kr.tur as karakter,
      case when m.soru_id is not null then jsonb_build_object('id', s.id, 'govde_md', s.govde_md, 'siklar', s.siklar) end as soru
    from public.klan_mesaj m
    join public.klan_uyelik u on u.klan_id = m.klan_id and u.kullanici_id = p_kullanici
    left join public.kullanici k on k.id = m.kullanici_id
    left join public.karakter kr on kr.kullanici_id = m.kullanici_id
    left join public.soru s on s.id = m.soru_id
    where m.id > coalesce(p_sonra, 0) and not m.gizli and not app.engelli_mi(p_kullanici, m.kullanici_id)
    order by m.id desc
    limit p_limit
  ) x
$$;

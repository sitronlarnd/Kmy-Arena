import { t } from "@kmy/shared/i18n";
import { useQuery } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { ArrowRight, CalendarDays, ClipboardCheck, Layers, Sparkles, Star, Target, TrendingUp } from "lucide-react-native";
import { useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { Ekran } from "@/bilesenler/Ekran";
import { Basilabilir, Bolum, Cip, Dugme, Kart, Metin } from "@/bilesenler/ui";
import { konuAdi } from "@/lib/konu";
import { supabase } from "@/lib/supabase";
import { useOturum } from "@/lib/oturum";
import { useTema } from "@/lib/tema";

interface Konu { kod: string; konu: string; ders: string; dogruluk: number }
interface DenemeDersi { ders: string; net: number; dogru: number; yanlis: number; sinif_ort: number | null }
interface Deneme { id: string; ad: string; tarih: string; tur: string; net: number; sinif_ort: number | null; dersler: DenemeDersi[] }
interface Gelisim {
  haftalar: Array<{ hafta: string; soru: number; dogru: number; dk: number }>;
  takvim: Array<{ gun: string; soru: number }>;
  dersler: Array<{ ders: string; soru: number; dogruluk: number | null; altin: number; gumus: number; bronz: number; toplam: number }>;
  guclu: Konu[];
  calisilacak: Konu[];
  denemeler: Deneme[];
}

const sayi = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
const kisaTarih = (g: string) => new Date(`${g}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
/** Ustalık seviyesi renkleri (harita ve albümle aynı) */
const USTALIK = { altin: "#E8A200", gumus: "#8E9AAF", bronz: "#B8733A" } as const;

function useGenislik() {
  const [g, setG] = useState(0);
  return { g, olc: (e: LayoutChangeEvent) => setG(e.nativeEvent.layout.width) };
}

/** Haftalık soru sütunları. Dokununca o haftanın ayrıntısı üstte yazar. */
function HaftaSutunlari({ haftalar }: { haftalar: Gelisim["haftalar"] }) {
  const tema = useTema();
  const [secili, setSecili] = useState(haftalar.length - 1);
  const enCok = Math.max(1, ...haftalar.map((h) => h.soru));
  const s = haftalar[secili];
  return (
    <View style={{ gap: 12 }}>
      {s && (
        <Metin tur="kucuk" soluk>
          {`${kisaTarih(s.hafta)} haftası: ${s.soru} soru, %${s.soru > 0 ? Math.round((100 * s.dogru) / s.soru) : 0} doğru, ${s.dk} dakika`}
        </Metin>
      )}
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 6, height: 140 }}>
        {haftalar.map((h, i) => {
          const son = i === haftalar.length - 1;
          return (
            <View key={h.hafta} style={{ flex: 1 }}>
              <Basilabilir onPress={() => setSecili(i)} secili={i === secili} etiket={`${kisaTarih(h.hafta)}: ${h.soru} ${t("gelisim.soru")}`}>
                <View style={{ height: 140, justifyContent: "flex-end", alignItems: "center", gap: 4 }}>
                  {(i === secili || h.soru === enCok) && <Metin tur="kucuk" stil={{ fontSize: 11, lineHeight: 14 }}>{h.soru}</Metin>}
                  <View
                    style={{
                      width: "72%", maxWidth: 26, height: Math.max(3, (h.soru / enCok) * 94), borderTopLeftRadius: 4, borderTopRightRadius: 4,
                      backgroundColor: son ? `${tema.vurguMetin}55` : tema.vurguMetin, opacity: i === secili ? 1 : 0.75,
                      borderWidth: son ? 1.5 : 0, borderBottomWidth: 0, borderColor: tema.vurguMetin, borderStyle: "dashed",
                    }}
                  />
                  <Metin tur="kucuk" soluk numberOfLines={1} stil={{ fontSize: 10, lineHeight: 13 }}>{kisaTarih(h.hafta)}</Metin>
                </View>
              </Basilabilir>
            </View>
          );
        })}
      </View>
      <Metin tur="kucuk" soluk stil={{ fontSize: 12 }}>{t("gelisim.haftalikNot")}</Metin>
    </View>
  );
}

/** Son beş hafta: gün başına bir kare, koyulaştıkça daha çok soru. */
function Takvim({ gunler }: { gunler: Gelisim["takvim"] }) {
  const tema = useTema();
  const ton = (n: number) => (n === 0 ? (tema.koyu ? "#ffffff0d" : "#0000000a") : `${tema.vurguMetin}${n < 10 ? "44" : n < 20 ? "88" : n < 30 ? "BB" : "FF"}`);
  const haftalar: Array<Gelisim["takvim"]> = [];
  for (let i = 0; i < gunler.length; i += 7) haftalar.push(gunler.slice(i, i + 7));
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((g) => <View key={g} style={{ flex: 1 }}><Metin tur="kucuk" soluk ortala stil={{ fontSize: 11 }}>{g}</Metin></View>)}
      </View>
      {haftalar.map((h) => (
        <View key={h[0]?.gun} style={{ flexDirection: "row", gap: 6 }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const g = h[i];
            return (
              <View key={g?.gun ?? `bos${i}`} accessibilityLabel={g ? `${kisaTarih(g.gun)}: ${g.soru} soru` : undefined}
                style={{ flex: 1, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: g ? ton(g.soru) : "transparent" }}>
                {g && g.soru > 0 && <Metin tur="kucuk" renk={g.soru >= 20 ? (tema.koyu ? "#0B0C1A" : "#fff") : tema.metin} stil={{ fontSize: 12 }}>{g.soru}</Metin>}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** Deneme netleri: öğrenci çizgisi + sınıf ortalaması (gri kesikli). Tek eksen. */
function NetGrafigi({ denemeler }: { denemeler: Deneme[] }) {
  const tema = useTema();
  const { g, olc } = useGenislik();
  const Y = 170;
  const ust = 26;
  const alt = 24;
  const degerler = denemeler.flatMap((d) => [d.net, d.sinif_ort ?? d.net]);
  const enAz = Math.max(0, Math.floor((Math.min(...degerler) - 6) / 10) * 10);
  const enCok = Math.ceil((Math.max(...degerler) + 4) / 10) * 10;
  const x = (i: number) => (denemeler.length === 1 ? g / 2 : 30 + (i * (g - 60)) / (denemeler.length - 1));
  const y = (n: number) => ust + ((enCok - n) / Math.max(1, enCok - enAz)) * (Y - ust - alt);
  const yol = (f: (d: Deneme) => number | null) => denemeler.map((d, i) => [x(i), f(d)] as const).filter((p): p is readonly [number, number] => p[1] !== null).map(([a, b], i) => `${i === 0 ? "M" : "L"}${a} ${y(b)}`).join(" ");
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><View style={{ width: 18, height: 3, borderRadius: 2, backgroundColor: tema.vurguMetin }} /><Metin tur="kucuk">{t("gelisim.sen")}</Metin></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><View style={{ width: 18, height: 0, borderTopWidth: 2, borderStyle: "dashed", borderColor: tema.soluk }} /><Metin tur="kucuk" soluk>{t("gelisim.sinif")}</Metin></View>
      </View>
      <View onLayout={olc} style={{ height: Y }}>
        {g > 0 && (
          <>
            <Svg width={g} height={Y}>
              {[enAz, (enAz + enCok) / 2, enCok].map((n) => <Line key={n} x1={0} x2={g} y1={y(n)} y2={y(n)} stroke={tema.kenar} strokeWidth={1} />)}
              <Path d={yol((d) => d.sinif_ort)} stroke={tema.soluk} strokeWidth={2} strokeDasharray="5 5" fill="none" />
              <Path d={yol((d) => d.net)} stroke={tema.vurguMetin} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
              {denemeler.map((d, i) => <Circle key={d.id} cx={x(i)} cy={y(d.net)} r={5} fill={tema.vurguMetin} stroke={tema.yuzey} strokeWidth={2} />)}
            </Svg>
            {denemeler.map((d, i) => (
              <View key={d.id} pointerEvents="none" style={{ position: "absolute", left: x(i) - 30, width: 60, top: Math.max(0, y(d.net) - 24), alignItems: "center" }}>
                <Metin tur="kucuk">{sayi(Math.round(d.net * 10) / 10)}</Metin>
              </View>
            ))}
            {denemeler.map((d, i) => (
              <View key={d.tarih} pointerEvents="none" style={{ position: "absolute", left: x(i) - 30, width: 60, bottom: 0, alignItems: "center" }}>
                <Metin tur="kucuk" soluk stil={{ fontSize: 11 }}>{kisaTarih(d.tarih)}</Metin>
              </View>
            ))}
          </>
        )}
      </View>
    </View>
  );
}

function DenemeKarti({ denemeler }: { denemeler: Deneme[] }) {
  const tema = useTema();
  const turler = [...new Set(denemeler.map((d) => d.tur))];
  const [tur, setTur] = useState(turler[turler.length - 1]);
  const liste = denemeler.filter((d) => d.tur === tur).slice(-6);
  const son = liste[liste.length - 1];
  if (!son) return null;
  const fark = son.sinif_ort === null ? null : Math.round((son.net - son.sinif_ort) * 10) / 10;
  const enBuyuk = Math.max(1, ...son.dersler.map((d) => d.dogru + d.yanlis), ...son.dersler.map((d) => d.net));
  return (
    <Kart sira={2}>
      {turler.length > 1 && <View style={{ flexDirection: "row", gap: 8 }}>{turler.map((x) => <Cip key={x} baslik={x} secili={x === tur} onPress={() => setTur(x)} />)}</View>}
      <NetGrafigi denemeler={liste} />
      {fark !== null && Math.abs(fark) >= 0.1 && <Metin tur="kucuk" soluk>{t("gelisim.fark", { n: sayi(Math.abs(fark)), yon: t(fark > 0 ? "gelisim.ustunde" : "gelisim.altinda") })}</Metin>}
      <View style={{ height: 1, backgroundColor: tema.kenar }} />
      <Metin tur="etiket" soluk>{t("gelisim.sonDeneme")}</Metin>
      {son.dersler.map((d) => (
        <View key={d.ders} style={{ gap: 4 }} accessibilityLabel={`${d.ders}: ${sayi(d.net)} net, sınıf ortalaması ${d.sinif_ort ?? "-"}`}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Metin tur="kucuk" stil={{ flex: 1 }} numberOfLines={1}>{d.ders}</Metin>
            <Metin tur="kucuk">{sayi(d.net)}</Metin>
            {d.sinif_ort !== null && <Metin tur="kucuk" soluk>ort. {sayi(d.sinif_ort)}</Metin>}
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: tema.koyu ? "#ffffff12" : "#00000010" }}>
            <View style={{ height: 8, borderRadius: 4, width: `${Math.max(0, Math.min(100, (100 * d.net) / enBuyuk))}%`, backgroundColor: tema.vurguMetin }} />
            {d.sinif_ort !== null && <View style={{ position: "absolute", left: `${Math.min(99, (100 * d.sinif_ort) / enBuyuk)}%`, top: -3, width: 2, height: 14, backgroundColor: tema.metin }} />}
          </View>
        </View>
      ))}
    </Kart>
  );
}

function UstalikSeridi({ d }: { d: Gelisim["dersler"][number] }) {
  const tema = useTema();
  const { g, olc } = useGenislik();
  const kalan = d.toplam - d.altin - d.gumus - d.bronz;
  let x = 0;
  const parcalar = ([["altin", d.altin, USTALIK.altin], ["gumus", d.gumus, USTALIK.gumus], ["bronz", d.bronz, USTALIK.bronz], ["bos", kalan, tema.koyu ? "#ffffff12" : "#00000010"]] as const).filter(([, n]) => n > 0);
  return (
    <View onLayout={olc} style={{ height: 10 }}>
      {g > 0 && (
        <Svg width={g} height={10}>
          {parcalar.map(([ad, n, renk]) => {
            const w = (n / d.toplam) * g;
            const r = <Rect key={ad} x={x} y={0} width={Math.max(2, w - 2)} height={10} rx={3} fill={renk} />;
            x += w;
            return r;
          })}
        </Svg>
      )}
    </View>
  );
}

export default function GelisimEkrani() {
  const tema = useTema();
  const p = useLocalSearchParams<{ ogrenci?: string; ad?: string }>();
  const id = useOturum((s) => s.oturum?.user.id);
  const kendim = !p.ogrenci;
  const q = useQuery({
    queryKey: ["gelisim", p.ogrenci ?? id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("gelisimim", p.ogrenci ? { p_ogrenci: p.ogrenci } : {});
      if (error) throw error;
      return data as Gelisim;
    },
  });
  const d = q.data;
  const bu = d?.haftalar[d.haftalar.length - 1];
  const gecen = d?.haftalar[d.haftalar.length - 2];
  const oran = (h?: Gelisim["haftalar"][number]) => (h && h.soru > 0 ? Math.round((100 * h.dogru) / h.soru) : 0);
  const bos = d && d.haftalar.every((h) => h.soru === 0) && d.denemeler.length === 0;

  return (
    <Ekran baslik={p.ad ? t("gelisim.baslikVeli", { ad: p.ad }) : t("gelisim.baslik")} altBaslik={kendim ? t("gelisim.aciklama") : undefined} yukleniyor={q.isLoading}>
      <Stack.Screen options={{ headerShown: false }} />
      {q.isError && <Kart><Metin renk={tema.yanlis}>{t("ortak.hata")}</Metin><Dugme tur="ikincil" baslik={t("ortak.yenidenDene")} onPress={() => void q.refetch()} /></Kart>}
      {bos && <Kart><Metin soluk ortala>{t("gelisim.bos")}</Metin></Kart>}
      {d && !bos && (
        <>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {[
              { ad: t("gelisim.soru"), n: String(bu?.soru ?? 0), once: String(gecen?.soru ?? 0) },
              { ad: t("gelisim.dogruluk"), n: `%${oran(bu)}`, once: `%${oran(gecen)}` },
              { ad: t("gelisim.dakika"), n: String(bu?.dk ?? 0), once: String(gecen?.dk ?? 0) },
            ].map((x, i) => (
              <View key={x.ad} style={{ flex: 1 }}>
                <Kart ic={12} sira={i}>
                  <View>
                    <Metin tur="baslik">{x.n}</Metin>
                    <Metin tur="kucuk">{x.ad}</Metin>
                  </View>
                  <Metin tur="kucuk" soluk stil={{ fontSize: 11, lineHeight: 15 }}>{t("gelisim.gecenHafta", { n: x.once })}</Metin>
                </Kart>
              </View>
            ))}
          </View>

          <Bolum baslik={t("gelisim.denemeler")} ikon={ClipboardCheck} />
          {d.denemeler.length > 0 ? <DenemeKarti denemeler={d.denemeler} /> : <Kart><Metin soluk>{t("gelisim.denemeYok")}</Metin></Kart>}

          {d.calisilacak.length > 0 && (
            <>
              <Bolum baslik={t("gelisim.calisilacak")} ikon={Target} />
              <Kart sira={3}>
                {d.calisilacak.map((k) => (
                  <Basilabilir key={k.kod} pasif={!kendim} etiket={`${konuAdi(k.konu)}, ${t("gelisim.calis")}`} onPress={() => router.push({ pathname: "/soru", params: { mod: "antrenman", kazanimKodu: k.kod, baslik: k.ders } })}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 4 }}>
                      <View style={{ flex: 1 }}>
                        <Metin stil={{ fontSize: 15, lineHeight: 21 }}>{konuAdi(k.konu)}</Metin>
                        <Metin tur="kucuk" soluk>{`${k.ders} · %${k.dogruluk} doğru`}</Metin>
                      </View>
                      {kendim && <ArrowRight size={20} color={tema.vurguMetin} />}
                    </View>
                  </Basilabilir>
                ))}
              </Kart>
            </>
          )}

          <Bolum baslik={t("gelisim.haftalik")} ikon={TrendingUp} />
          <Kart sira={4}><HaftaSutunlari haftalar={d.haftalar} /></Kart>

          <Bolum baslik={t("gelisim.takvim")} ikon={CalendarDays} />
          <Kart sira={5}><Takvim gunler={d.takvim} /></Kart>

          <Bolum baslik={t("gelisim.dersler")} ikon={Layers} />
          <Kart sira={6}>
            <View style={{ flexDirection: "row", gap: 14 }}>
              {(["altin", "gumus", "bronz"] as const).map((u) => (
                <View key={u} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: USTALIK[u] }} /><Metin tur="kucuk" soluk>{t(`harita.ustalik.${u}`)}</Metin></View>
              ))}
            </View>
            {d.dersler.map((x) => (
              <View key={x.ders} style={{ gap: 6 }}>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Metin tur="kucuk" stil={{ flex: 1 }} numberOfLines={1}>{x.ders}</Metin>
                  <Metin tur="kucuk" soluk>{x.dogruluk === null ? t("gelisim.dersBos") : t("gelisim.dersOzet", { n: x.soru, oran: x.dogruluk })}</Metin>
                </View>
                <UstalikSeridi d={x} />
              </View>
            ))}
          </Kart>

          {d.guclu.length > 0 && (
            <>
              <Bolum baslik={t("gelisim.guclu")} ikon={Star} />
              <Kart sira={7}>
                {d.guclu.map((k) => (
                  <View key={k.kod} style={{ flexDirection: "row", gap: 10 }}>
                    <Sparkles size={18} color={tema.dogru} style={{ marginTop: 3 }} />
                    <View style={{ flex: 1 }}>
                      <Metin stil={{ fontSize: 15, lineHeight: 21 }}>{konuAdi(k.konu)}</Metin>
                      <Metin tur="kucuk" soluk>{`${k.ders} · %${k.dogruluk} doğru`}</Metin>
                    </View>
                  </View>
                ))}
              </Kart>
            </>
          )}
        </>
      )}
    </Ekran>
  );
}

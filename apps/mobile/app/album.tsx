import type { Ustalik } from "@kmy/shared";
import { t } from "@kmy/shared/i18n";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import { Crown, Medal, Star } from "lucide-react-native";
import { View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Ekran } from "@/bilesenler/Ekran";
import { Cubuk, Etiket, Kart, Metin } from "@/bilesenler/ui";
import { konuAdi } from "@/lib/konu";
import { useBeceriler, useMufredat } from "@/lib/sorgular";
import { GRADYAN, OYUN, useTema } from "@/lib/tema";

const KART: Record<Exclude<Ustalik, "kesfedilmedi">, { renk: readonly [string, string]; ikon: typeof Star }> = {
  bronz: { renk: ["#C27A42", "#7F4417"], ikon: Medal },
  gumus: { renk: ["#8C9AB3", "#55627B"], ikon: Star },
  altin: { renk: ["#D99A00", "#A86200"], ikon: Crown },
};

/** Kazanım kart albümü: Bronz/Gümüş/Altın olan kazanımın kartı albüme girer. Kartın tek kaynağı soru çözmek. */
export default function Album() {
  const tema = useTema();
  const dersler = useMufredat().data ?? [];
  const beceriler = useBeceriler();
  const beceri = beceriler.data ?? new Map();
  return (
    <Ekran baslik={t("oyun.album")} altBaslik={t("oyun.albumAciklama")} yukleniyor={beceriler.isLoading}>
      <Stack.Screen options={{ headerShown: false }} />
      {dersler.map((d, di) => {
        const kazanimlar = d.uniteler.flatMap((u) => u.kazanimlar);
        const toplanan = kazanimlar.filter((k) => (beceri.get(k.id)?.ustalik ?? "kesfedilmedi") !== "kesfedilmedi").length;
        const tam = toplanan === kazanimlar.length && kazanimlar.length > 0;
        return (
          <Kart key={d.id} sira={di} vurgu={tam ? OYUN.altin : undefined}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Metin tur="altbaslik" stil={{ flex: 1 }}>{d.ad}</Metin>
              {tam && <Etiket metin={t("oyun.tamSet")} renk={OYUN.altin} ikon={Crown} />}
              <Metin tur="kucuk" soluk>{toplanan}/{kazanimlar.length}</Metin>
            </View>
            <Cubuk oran={toplanan / Math.max(1, kazanimlar.length)} gradyan={GRADYAN.altin} yukseklik={8} />
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {kazanimlar.map((k, i) => {
                const u: Ustalik = beceri.get(k.id)?.ustalik ?? "kesfedilmedi";
                if (u === "kesfedilmedi") return null;
                const x = KART[u];
                return (
                  <Animated.View key={k.id} entering={ZoomIn.delay(Math.min(i, 20) * 25).springify()} accessibilityLabel={`${konuAdi(k.aciklama)}, ${t(`harita.ustalik.${u}`)}`} style={{ flexBasis: "30%", flexGrow: 1, minWidth: 92, maxWidth: "48%" }}>
                    <LinearGradient colors={x.renk} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ minHeight: 124, borderRadius: 14, alignItems: "center", gap: 6, padding: 10, borderWidth: 1.5, borderColor: "#ffffff66" }}>
                      <x.ikon size={24} color="#fff" fill="#ffffff44" />
                      <Metin tur="kucuk" renk="#fff" ortala numberOfLines={5} stil={{ fontSize: 11, lineHeight: 14 }}>{konuAdi(k.aciklama)}</Metin>
                    </LinearGradient>
                  </Animated.View>
                );
              })}
              {toplanan < kazanimlar.length && (
                <View style={{ flexBasis: "30%", flexGrow: 1, minWidth: 92, minHeight: 124, borderRadius: 14, borderWidth: 1.5, borderStyle: "dashed", borderColor: tema.kenar, alignItems: "center", justifyContent: "center", padding: 10 }}>
                  <Metin tur="baslik" soluk>+{kazanimlar.length - toplanan}</Metin>
                  <Metin tur="kucuk" soluk ortala stil={{ fontSize: 11, lineHeight: 14 }}>{t("oyun.albumKalan")}</Metin>
                </View>
              )}
            </View>
          </Kart>
        );
      })}
    </Ekran>
  );
}

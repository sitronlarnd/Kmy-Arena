import { t } from "@kmy/shared/i18n";
import { LinearGradient } from "expo-linear-gradient";
import { router, useSegments } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Basilabilir, Metin } from "./ui";
import { BOYUT, useTema } from "@/lib/tema";

/** Geri düğmesi: geçmiş yoksa (bildirimden ya da adresten açıldıysa) ana ekrana döner. */
export function Geri() {
  const tema = useTema();
  return (
    <Basilabilir onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} etiket={t("ortak.geri")}>
      <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: tema.yuzey, borderWidth: 1, borderColor: tema.kenar }}>
        <ArrowLeft size={22} color={tema.metin} strokeWidth={2.4} />
      </View>
    </Basilabilir>
  );
}

const KOK_BOLUMLER = ["(sekmeler)", "(auth)", "veli", "yonetim", "sifre"];

/** Ekran iskeleti: üstte vurgu renginden zemine akan hafif degrade hâle, büyük başlık. Sekme dışı ekranlarda geri düğmesi çıkar. */
export function Ekran({ baslik, altBaslik, sag, children, baslikGizli, yukleniyor }: { baslik: string; altBaslik?: string; sag?: ReactNode; children?: ReactNode; baslikGizli?: boolean; yukleniyor?: boolean }) {
  const tema = useTema();
  const bolumler: readonly string[] = useSegments();
  const geri = !KOK_BOLUMLER.includes(bolumler[0] ?? "(sekmeler)");
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tema.zemin }}>
      <LinearGradient
        pointerEvents="none"
        colors={[`${tema.vurgu}${tema.koyu ? "40" : "26"}`, `${tema.vurgu}00`]}
        style={{ position: "absolute", left: 0, right: 0, top: 0, height: 320 }}
      />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: BOYUT.bosluk, maxWidth: 720, width: "100%", alignSelf: "center" }}>
        {!baslikGizli && (
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              {geri && <Geri />}
              <Metin tur="baslik" accessibilityRole="header" stil={{ flex: 1 }}>{baslik}</Metin>
              {sag}
            </View>
            {altBaslik && <Metin tur="kucuk" soluk>{altBaslik}</Metin>}
          </View>
        )}
        {yukleniyor ? <ActivityIndicator color={tema.vurguMetin} size="large" style={{ marginTop: 60 }} /> : children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Yakinda() {
  return <Metin soluk>{t("yakinda")}</Metin>;
}

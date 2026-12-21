import { hazirMesaj, KLAN_HAZIR_MESAJLAR, type Sik } from "@kmy/shared";
import { Flag, Send } from "lucide-react-native";
import { t, type MetinAnahtari } from "@kmy/shared/i18n";
import { Stack } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { Cip, Dugme, Metin } from "@/bilesenler/ui";
import { Geri } from "@/bilesenler/Ekran";
import { MatematikMetni } from "@/bilesenler/MatematikMetni";
import { api, ApiHatasi } from "@/lib/api";
import { useOturum } from "@/lib/oturum";
import { BOYUT, useTema, yazi } from "@/lib/tema";

interface Mesaj {
  id: number;
  tur: "hazir" | "soru" | "serbest" | "sistem";
  kod: string | null;
  metin: string | null;
  benim: boolean;
  takma_ad: string | null;
  soru: { id: string; govde_md: string; siklar: Partial<Record<Sik, string>> } | null;
}

export default function KlanSohbet() {
  const tema = useTema();
  const serbest = useOturum((s) => s.ozellikler.klan_sohbeti_serbest === true);
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [metin, setMetin] = useState("");
  const [hata, setHata] = useState<string | null>(null);
  const [bilgi, setBilgi] = useState<string | null>(null);
  const sonId = useRef(0);
  const kaydir = useRef<ScrollView>(null);

  const yenile = useCallback(async () => {
    try {
      const y = await api<Mesaj[]>("/api/klan/mesajlar", { sonra: sonId.current });
      if (y.length > 0) {
        sonId.current = Math.max(sonId.current, ...y.map((m) => m.id));
        setMesajlar((o) => [...o, ...y.filter((m) => !o.some((x) => x.id === m.id))].slice(-200));
        setTimeout(() => kaydir.current?.scrollToEnd({ animated: true }), 50);
      }
    } catch (h) {
      setHata(t((h instanceof ApiHatasi ? h.message : "ortak.hata") as MetinAnahtari));
    }
  }, []);

  useEffect(() => {
    void yenile();
    const i = setInterval(() => void yenile(), 5000);
    return () => clearInterval(i);
  }, [yenile]);

  const gonder = async (govde: Record<string, unknown>) => {
    setHata(null);
    setBilgi(null);
    try {
      await api("/api/klan/mesaj", govde);
      setMetin("");
      await yenile();
    } catch (h) {
      setHata(t((h instanceof ApiHatasi ? h.message : "ortak.hata") as MetinAnahtari));
    }
  };

  const sikayet = async (id: number) => {
    try {
      await api("/api/klan/sikayet", { hedefTur: "klan_mesaj", hedefId: id, sebep: "uygunsuz" });
      setBilgi(t("klan.sikayetEdildi"));
    } catch (h) {
      setHata(t((h instanceof ApiHatasi ? h.message : "ortak.hata") as MetinAnahtari));
    }
  };

  const icerik = (m: Mesaj): string => {
    if (m.tur === "sistem") return t(`klan.sistem_${m.kod ?? "kuruldu"}` as MetinAnahtari, { ad: m.takma_ad ?? "", metin: m.metin ?? "" });
    if (m.tur === "hazir") return hazirMesaj(m.kod) ?? "";
    if (m.tur === "soru") return t("klan.takildim");
    return m.metin ?? "";
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tema.zemin }}>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingVertical: 12 }}>
        <Geri />
        <Metin tur="baslik" accessibilityRole="header">{t("klan.sohbet")}</Metin>
      </View>
      <ScrollView ref={kaydir} contentContainerStyle={{ padding: BOYUT.bosluk, gap: 8 }}>
        {mesajlar.length === 0 && <Metin soluk ortala>{t("klan.sohbetBos")}</Metin>}
        {mesajlar.map((m) =>
          m.tur === "sistem" ? (
            <View key={m.id} style={{ alignSelf: "center", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, backgroundColor: `${tema.vurgu}1A` }}><Metin tur="kucuk" renk={tema.vurguMetin}>{icerik(m)}</Metin></View>
          ) : (
            <View key={m.id} style={{ alignSelf: m.benim ? "flex-end" : "flex-start", maxWidth: "85%" }}>
              {!m.benim && <Metin tur="kucuk" soluk stil={{ marginBottom: 3, marginLeft: 4 }}>{m.takma_ad}</Metin>}
              <Animated.View entering={m.benim ? FadeInUp.springify() : FadeInDown.springify()} style={{ borderRadius: 18, borderTopRightRadius: m.benim ? 6 : 18, borderTopLeftRadius: m.benim ? 18 : 6, overflow: "hidden", borderWidth: m.benim ? 0 : 1, borderColor: tema.kenar }}>
                <LinearGradient colors={m.benim ? tema.vurguGradyan : [tema.yuzey, tema.yuzey]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 12, gap: 6 }}>
                  <Metin renk={m.benim ? "#fff" : tema.metin}>{icerik(m)}</Metin>
                  {m.soru && <MatematikMetni md={m.soru.govde_md} renk={m.benim ? "#fff" : tema.metin} boyut={BOYUT.govde} />}
                </LinearGradient>
              </Animated.View>
              {!m.benim && (
                <Pressable onPress={() => void sikayet(m.id)} accessibilityRole="button" hitSlop={10} style={{ paddingVertical: 4, marginLeft: 4 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><Flag size={11} color={tema.soluk} /><Metin tur="kucuk" soluk stil={{ fontSize: 11 }}>{t("klan.sikayet")}</Metin></View>
                </Pressable>
              )}
            </View>
          ),
        )}
      </ScrollView>
      <View style={{ padding: 12, gap: 8, borderTopWidth: 1, borderColor: tema.kenar, backgroundColor: tema.yuzey }}>
        {hata && <Metin tur="kucuk" renk={tema.yanlis}>{hata}</Metin>}
        {bilgi && <Metin tur="kucuk" renk={tema.dogru}>{bilgi}</Metin>}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {KLAN_HAZIR_MESAJLAR.map((h) => (
            <Cip key={h.kod} baslik={h.metin} onPress={() => void gonder({ tur: "hazir", kod: h.kod })} />
          ))}
        </ScrollView>
        {serbest && (
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TextInput value={metin} onChangeText={setMetin} maxLength={300} placeholder={t("klan.serbestYaz")} placeholderTextColor={tema.soluk}
              accessibilityLabel={t("klan.serbestYaz")}
              style={[yazi("kalin"), { flex: 1, minHeight: BOYUT.dokunma, borderWidth: 1.5, borderColor: tema.kenar, borderRadius: 24, paddingHorizontal: 16, color: tema.metin, backgroundColor: tema.yuzey2, fontSize: 15 }]} />
            <Dugme ikon={Send} baslik={t("klan.gonder")} pasif={!metin.trim()} onPress={() => void gonder({ tur: "serbest", metin })} />
          </View>
        )}
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

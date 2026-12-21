import { t, type MetinAnahtari } from "@kmy/shared/i18n";
import { Ban, Flag } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { supabase } from "@/lib/supabase";
import { useTema } from "@/lib/tema";
import { Metin } from "./ui";

/** Başkasının yazdığı içeriğin altındaki iki işlem: şikâyet et, yazarını engelle (ikinci dokunuş onaylar). */
export function SikayetEngelle({ tur, id, sikayet, engellendi, hata }: {
  tur: "klan_mesaj" | "topluluk_soru" | "topluluk_cevap";
  id: string | number;
  sikayet: () => void;
  engellendi: () => void;
  hata: (metin: string) => void;
}) {
  const tema = useTema();
  const [onay, setOnay] = useState(false);
  const engelle = async () => {
    if (!onay) { setOnay(true); return; }
    const { error } = await supabase.rpc("yazari_engelle", { p_hedef_tur: tur, p_hedef_id: String(id) });
    setOnay(false);
    if (error) hata(t((error.message.includes(".") ? error.message : "ortak.hata") as MetinAnahtari));
    else engellendi();
  };
  return (
    <View style={{ flexDirection: "row", gap: 18, marginLeft: 4 }}>
      <Pressable onPress={sikayet} accessibilityRole="button" hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6 }}>
        <Flag size={12} color={tema.soluk} />
        <Metin tur="kucuk" soluk stil={{ fontSize: 12 }}>{t("topluluk.sikayet")}</Metin>
      </Pressable>
      <Pressable onPress={() => void engelle()} accessibilityRole="button" hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6 }}>
        <Ban size={12} color={onay ? tema.yanlis : tema.soluk} />
        <Metin tur="kucuk" renk={onay ? tema.yanlis : tema.soluk} stil={{ fontSize: 12 }}>{t(onay ? "engel.onay" : "engel.engelle")}</Metin>
      </Pressable>
    </View>
  );
}

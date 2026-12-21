/** Kazanım açıklamasından ekranda gösterilecek konu adı: "TR.03.02" gibi kodlar öğrenciye hiçbir şey söylemez. */
export function konuAdi(aciklama: string | null | undefined): string {
  const s = (aciklama ?? "").trim().replace(/\.$/, "");
  return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
}

import { servis } from "@/lib/servis";
import { merkezYetkisi, paneliKoru } from "@/lib/yetki";

export const dynamic = "force-dynamic";

/** Bekleyen adayların adresleri: İYS'ye "TACIR" alıcı tipiyle toplu yükleme için. */
export async function GET(): Promise<Response> {
  await paneliKoru("merkez");
  await merkezYetkisi("merkez.satis");
  const satirlar: string[] = ["alici;alici_tipi;tur;dershane"];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await servis().from("tanitim_aday").select("eposta, dershane_adi").eq("durum", "aday").order("olusturma").range(i, i + 999);
    if (error) return new Response("Liste alınamadı", { status: 500 });
    // Başta =,+,-,@ olan hücreler tabloda formül gibi çalışmasın
    for (const x of data) satirlar.push([x.eposta, "TACIR", "EPOSTA", String(x.dershane_adi).replace(/[;"\r\n]/g, " ").replace(/^[=+\-@]/, "'$&")].join(";"));
    if (data.length < 1000) break;
  }
  return new Response(`\uFEFF${satirlar.join("\r\n")}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="iys-tacir-listesi.csv"' } });
}

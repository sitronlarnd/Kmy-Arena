import { soruSablonu } from "@/lib/soru-tablosu";

export async function GET() {
  return new Response(new Uint8Array(await soruSablonu()), {
    headers: { "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "content-disposition": 'attachment; filename="kmy-arena-soru-sablonu.xlsx"' },
  });
}

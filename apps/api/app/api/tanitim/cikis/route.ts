import { servisIstemcisi } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const sayfa = (icerik: string, durum = 200) =>
  new Response(`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>KMY Arena</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f3fb;font:17px/1.5 -apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#17142b"><main style="max-width:420px;padding:32px;text-align:center">${icerik}</main></body></html>`,
    { status: durum, headers: { "content-type": "text/html; charset=utf-8" } });

const kod = (istek: Request): string | null => {
  const k = new URL(istek.url).searchParams.get("k") ?? "";
  return /^[0-9a-f-]{36}$/i.test(k) ? k : null;
};

/** Sayfa yalnız onay ister: e-posta tarayıcılarının bağlantıyı açması kimseyi listeden çıkarmasın. */
export function GET(istek: Request): Response {
  const k = kod(istek);
  if (!k) return sayfa("<h1>Bağlantı geçersiz</h1><p>E-postadaki bağlantıyı eksiksiz açtığınızdan emin olun.</p>", 400);
  return sayfa(`<h1 style="font-size:24px">Tanıtım e-postalarını durduralım mı?</h1><p>Onaylarsanız bu adrese bir daha tanıtım iletisi göndermeyiz.</p>
<form method="post"><button style="margin-top:12px;padding:14px 24px;border:0;border-radius:999px;background:#6246ea;color:#fff;font:inherit;font-weight:700;cursor:pointer">Listeden çık</button></form>`);
}

/** Düğme ya da posta istemcisinin tek tıkla çıkışı (RFC 8058). */
export async function POST(istek: Request): Promise<Response> {
  const k = kod(istek);
  if (!k) return sayfa("<h1>Bağlantı geçersiz</h1>", 400);
  const { error } = await servisIstemcisi().rpc("sistem_tanitim_cikis", { p_kod: k });
  if (error) {
    console.error("tanıtım çıkışı işlenemedi", error.message);
    return sayfa("<h1>Bir sorun oluştu</h1><p>Lütfen e-postayı “çıkar” yazarak yanıtlayın; elle çıkaralım.</p>", 500);
  }
  return sayfa("<h1 style=\"font-size:24px\">Listeden çıktınız</h1><p>Bu adrese bir daha tanıtım e-postası göndermeyeceğiz.</p>");
}

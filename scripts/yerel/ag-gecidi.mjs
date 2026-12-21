// Yerel Supabase ağ geçidi: tek adresten (54321) Auth ve REST'e yönlendirir.
// YALNIZCA yerel demo/test içindir. Realtime ve Storage yoktur; uygulama
// bunlar olmadan yoklama (polling) yedeğiyle çalışır.
import process from "node:process";
import http from "node:http";

const HEDEF = [
  ["/auth/v1", 9999],
  ["/rest/v1", 3999],
];
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*, authorization, apikey, content-type, x-client-info, prefer, accept-profile, content-profile, x-supabase-api-version, range",
  "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS",
  "access-control-expose-headers": "content-range, x-total-count",
};

http.createServer((istek, yanit) => {
  if (istek.method === "OPTIONS") { yanit.writeHead(204, CORS); yanit.end(); return; }
  if (istek.url.startsWith("/realtime/v1/api/broadcast")) { yanit.writeHead(202, CORS); yanit.end(); return; }
  const h = HEDEF.find(([on]) => istek.url.startsWith(on));
  if (!h) { yanit.writeHead(404, CORS); yanit.end("{}"); return; }
  const basliklar = { ...istek.headers, host: `127.0.0.1:${h[1]}` };
  if (!basliklar.authorization && basliklar.apikey) basliklar.authorization = `Bearer ${basliklar.apikey}`;
  const ileri = http.request({ host: "127.0.0.1", port: h[1], path: istek.url.slice(h[0].length) || "/", method: istek.method, headers: basliklar }, (r) => {
    const b = Object.fromEntries(Object.entries(r.headers).filter(([k]) => !k.startsWith("access-control-")));
    yanit.writeHead(r.statusCode ?? 502, { ...b, ...CORS });
    r.pipe(yanit);
  });
  ileri.on("error", () => { yanit.writeHead(502, CORS); yanit.end("{}"); });
  istek.pipe(ileri);
}).listen(54321, "127.0.0.1", () => process.stdout.write("Yerel Supabase: http://127.0.0.1:54321\n"));

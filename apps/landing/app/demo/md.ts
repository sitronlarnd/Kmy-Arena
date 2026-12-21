import "server-only";
import katex from "katex";

const kacir = (m: string) => m.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Soru metni (**kalın**, $matematik$, satır sonu) → HTML. Sunucuda çalışır; tarayıcıya matematik kitaplığı inmez. */
export function html(md: string): string {
  return md
    .split(/(\$[^$\n]+\$)/)
    .map((p) =>
      /^\$[^$]+\$$/.test(p)
        ? katex.renderToString(p.slice(1, -1), { throwOnError: false, output: "html", strict: false })
        : kacir(p).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>"),
    )
    .join("");
}

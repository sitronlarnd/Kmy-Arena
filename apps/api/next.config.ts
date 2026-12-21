import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@kmy/shared", "@kmy/ai", "@kmy/realtime"],
  poweredByHeader: false,
  // Kendi sunucumuzdaki Docker imajı için (sunucu/Dockerfile); yalnızca gereken dosyalar kopyalanır.
  ...(process.env.DOCKER_DERLEME === "1" ? { output: "standalone" as const, outputFileTracingRoot: path.join(import.meta.dirname, "../..") } : {}),
};

export default config;

# KMY Arena — tek Dockerfile, beş hedef: api, panel, site, uygulama, zamanlayici
# Derleme: bash sunucu/kur.sh
FROM node:22-bookworm-slim AS temel
ENV NEXT_TELEMETRY_DISABLED=1 EXPO_NO_TELEMETRY=1 CI=1
WORKDIR /is
RUN npm install -g pnpm@10.28.0

FROM temel AS bagimlilik
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/panel/package.json apps/panel/
COPY apps/landing/package.json apps/landing/
COPY apps/mobile/package.json apps/mobile/
COPY packages/ai/package.json packages/ai/
COPY packages/realtime/package.json packages/realtime/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile

FROM bagimlilik AS kaynak
COPY . .
# Tarayıcıya giden, gizli olmayan adresler derleme anında koda yazılır.
ARG SUPABASE_URL SUPABASE_ANON_KEY API_ADRESI PANEL_ADRESI SITE_ADRESI UYGULAMA_ADRESI SIRKET_UNVANI DESTEK_EPOSTA
ENV DOCKER_DERLEME=1 NODE_OPTIONS=--max-old-space-size=2048 \
    NEXT_PUBLIC_SUPABASE_URL=$SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY \
    NEXT_PUBLIC_API_URL=$API_ADRESI NEXT_PUBLIC_PANEL_URL=$PANEL_ADRESI \
    NEXT_PUBLIC_SIRKET_UNVANI=$SIRKET_UNVANI NEXT_PUBLIC_DESTEK_EPOSTA=$DESTEK_EPOSTA \
    EXPO_PUBLIC_SUPABASE_URL=$SUPABASE_URL EXPO_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY \
    EXPO_PUBLIC_API_URL=$API_ADRESI EXPO_PUBLIC_PANEL_URL=$PANEL_ADRESI EXPO_PUBLIC_SITE_URL=$SITE_ADRESI

FROM kaynak AS api-derle
RUN pnpm --filter @kmy/api build
FROM kaynak AS panel-derle
RUN pnpm --filter @kmy/panel build
FROM kaynak AS site-derle
RUN pnpm --filter @kmy/landing build
FROM kaynak AS uygulama-derle
RUN pnpm --filter @kmy/mobile build

FROM node:22-bookworm-slim AS calistir
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 TZ=UTC
WORKDIR /is
USER node

FROM calistir AS api
COPY --from=api-derle --chown=node /is/apps/api/.next/standalone ./
CMD ["node", "apps/api/server.js"]

FROM calistir AS panel
COPY --from=panel-derle --chown=node /is/apps/panel/.next/standalone ./
COPY --from=panel-derle --chown=node /is/apps/panel/.next/static ./apps/panel/.next/static
CMD ["node", "apps/panel/server.js"]

FROM calistir AS site
COPY --from=site-derle --chown=node /is/apps/landing/.next/standalone ./
COPY --from=site-derle --chown=node /is/apps/landing/.next/static ./apps/landing/.next/static
COPY --from=site-derle --chown=node /is/apps/landing/public ./apps/landing/public
CMD ["node", "apps/landing/server.js"]

FROM nginx:1.29-alpine AS uygulama
COPY sunucu/uygulama.conf /etc/nginx/conf.d/default.conf
COPY --from=uygulama-derle /is/apps/mobile/dist /usr/share/nginx/html

FROM calistir AS zamanlayici
COPY sunucu/zamanlayici.mjs ./
COPY apps/api/vercel.json ./isler.json
CMD ["node", "zamanlayici.mjs"]

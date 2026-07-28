# syntax=docker/dockerfile:1

# --- Étape 1 : dépendances ---
FROM node:22-alpine AS deps
WORKDIR /app
# Outils nécessaires à la compilation native de better-sqlite3 (node-gyp).
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
RUN npm ci

# --- Étape 2 : build ---
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# --- Étape 3 : image d'exécution ---
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Volume persistant fly.io (base SQLite + images uploadées).
ENV DATA_DIR=/data

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Le build "standalone" embarque le serveur et les dépendances minimales
# (dont le binaire natif de better-sqlite3, tracé par Next).
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Migrations SQL appliquées au démarrage par src/lib/db/index.ts.
COPY --from=builder --chown=nextjs:nodejs /app/drizzle ./drizzle

# Point de montage du volume (créé/écrit par l'app au runtime).
RUN mkdir -p /data && chown nextjs:nodejs /data

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]

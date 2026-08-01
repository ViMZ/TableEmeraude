import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Build autonome optimisé pour l'image Docker déployée sur fly.io
  output: "standalone",
  // Fixe la racine du projet : un lockfile parent (~/package-lock.json) fait
  // sinon inférer un mauvais dossier racine et casse le bundle standalone.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: {
    root: path.join(__dirname),
  },
  experimental: {
    // Upload de documents de référence : les Server Actions sont plafonnées à
    // 1 Mo par défaut. On monte la limite au-delà des 25 Mo autorisés (+ overhead
    // multipart : bornes, en-têtes de parties, métadonnées).
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
};

export default nextConfig;

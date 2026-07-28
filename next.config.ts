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
};

export default nextConfig;

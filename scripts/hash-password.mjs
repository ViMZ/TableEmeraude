#!/usr/bin/env node
// Génère un hash scrypt pour le mot de passe MJ.
// Usage : npm run hash-mj-password -- "monMotDePasse"
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password) {
  console.error('Usage : npm run hash-mj-password -- "monMotDePasse"');
  process.exit(1);
}

const salt = randomBytes(16);
const derived = scryptSync(password, salt, 64);
const hash = `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`;

// Dans un fichier .env, Next (`@next/env`) interprète `$xxx` comme une
// référence de variable et corromprait le hash. On échappe donc les `$`
// avec `\` pour la ligne à coller dans .env.local. En prod (fly secrets),
// la valeur est injectée telle quelle : on garde le hash brut.
const envLine = `MJ_PASSWORD_HASH=${hash.replaceAll("$", "\\$")}`;

console.log("\n→ Pour .env.local (dev), colle cette ligne telle quelle :\n");
console.log(envLine);
console.log("\n→ Pour fly.io (prod), valeur brute (sans échappement) :\n");
console.log(`fly secrets set MJ_PASSWORD_HASH='${hash}'\n`);

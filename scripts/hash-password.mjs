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

console.log("\nMJ_PASSWORD_HASH :\n");
console.log(hash);
console.log(
  "\nAjoute-le à .env.local (dev) ou : fly secrets set MJ_PASSWORD_HASH='...'\n",
);

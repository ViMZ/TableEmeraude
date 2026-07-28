<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# JDRoad

Site support de parties de JDR maison entre amis : cartes, fiches de personnage,
prises de notes. Hébergé sur fly.io.

## Stack
- Next.js 16 (App Router), React 19, TypeScript, `src/` + alias `@/*`.
- Tailwind CSS v4 (config CSS dans `src/app/globals.css` via `@theme`).
- Build `standalone` → image Docker → fly.io (`Dockerfile`, `fly.toml`).

## Conventions
- **Langue : français** partout (UI, commentaires, contenu).
- Thème sombre inspiré de Discord. Utiliser les tokens de couleur définis dans
  `globals.css` : `blurple`, `base-900`→`base-400`, `content-strong/muted/faint`,
  `divider`, `green`. Ne pas coder de couleurs en dur.
- Composants réutilisables dans `src/components/`.
- Navigation : liens dans `src/components/Navbar.tsx` (`NAV_LINKS`).

## Architecture (cloisonnement)
- **DB** : SQLite (`better-sqlite3`) + Drizzle. Schéma `src/lib/db/schema.ts`,
  client + migration au démarrage `src/lib/db/index.ts`, migrations dans `drizzle/`.
- **Auth** : mono-MJ par mot de passe unique (`MJ_PASSWORD_HASH`, scrypt) ; joueurs
  = profils nom+mot de passe scopés par JDR. Sessions JWT (`jose`, `SESSION_SECRET`).
- **DAL** `src/lib/auth/dal.ts` = frontière de sécurité (`requireMj`,
  `requirePlayer`, `getPlayerSession`). `src/proxy.ts` = redirection MJ optimiste.
- **Cloisonnement** : cookie joueur scopé `pg_<gameId>` ; toute requête filtrée par
  le `gameId` de la session ; chaque Server Action re-vérifie l'appartenance.
- **Route groups** : `(site)` (public + navbar), `mj/` (espace MJ), `j/[token]/`
  (espace joueur via lien d'invitation).
- **Env** : `SESSION_SECRET`, `MJ_PASSWORD_HASH`, `DATA_DIR`. Dev : `.env.local`
  (mot de passe MJ de dev = `mj-dev`). `npm run hash-mj-password` pour (re)générer.
  ⚠️ Le hash scrypt contient des `$` (`scrypt$sel$clé`) ; dans `.env.local`, Next
  (`@next/env`) interprète `$xxx` comme une variable et **corrompt le hash**. Il
  faut échapper chaque `$` en `\$` (le script `hash-mj-password` sort déjà la ligne
  prête à coller). En prod (fly secrets), la valeur brute est injectée telle quelle.

## État
Phases 1-3 faites (fondations, espace MJ, flux joueur — cloisonnement vérifié e2e).
Restent, en placeholders « en construction » : **fiches de personnage** (phase 4),
**cartes** + upload/déverrouillage (phase 5), **notes** (phase 6). Le contenu de la
fiche perso dépend du système de JDR maison → à définir avec l'utilisateur.

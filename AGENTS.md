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
Phases 1-4 faites (fondations, espace MJ, flux joueur, fiches de personnage —
cloisonnement vérifié e2e). Restent, en placeholders « en construction » :
**cartes** + upload/déverrouillage (phase 5), **notes** (phase 6).

**Fiches (phase 4)** : `src/lib/sheets/` = système de gabarit (types, schéma Zod,
normalisation défensive). Le MJ compose un gabarit (sections empilables) stocké dans
`games.config.sheet` ; le joueur remplit `characterSheets.data` (**autosave debouncé**,
plus de bouton). `coerceData` est la frontière de validation des valeurs joueur
(défauts injectés, orphelins ignorés, bornes) → robuste aux évolutions du gabarit.
Sections : **attributs** (valeur figée MJ, éditée par le joueur) ; **compétences**
(kind interne `aptitudes`) = jets nommés (nom + effet), base MJ + perso joueur ;
**modificateurs** = altèrent (±) la valeur d'un attribut ciblé, base MJ + perso
joueur, **sans jet** ; chaque modificateur a un toggle actif/inactif côté joueur
(base : ids `disabledBase` ; perso : champ `active`), seuls les actifs comptent ;
**inventaire/armes/armures** (cards/lignes libres joueur) ;
**jauges** (kind interne `jauge`) = section conteneur : le MJ empile autant de
jauges qu'il veut (nom + emoji + max + valeur de départ) ; le joueur édite le
courant **et** le max (override joueur du max via `JaugeData.max`, présence =
surcharge, absence = héritage du gabarit). ⚠️ le kind `aptitudes` s'affiche
« Compétences ». Non fait : consultation des fiches joueur par le MJ.

**Jets de dés** : `src/lib/dice.ts` (types `d4…d100`, `resolveOverride`). Un `dice?`
est attaché aux items du gabarit (attributs/compétences) et aux items joueur
(objets/armes/armures/compétences perso) ; le joueur override le dé des éléments MJ
(records `dice`/`baseDice` dans `characterSheets.data`, présence = override). Jet
**côté serveur** (`rollDice`, `crypto.randomInt`, dé seul) → table `dice_rolls`.
Journal partagé `RollLog` (`src/components/dice/`) rafraîchi par **polling** (~5 s,
pas de websockets) : joueur sur sa fiche, MJ sur `/mj/[slug]/des`. Le MJ ne lance
pas → extension future.

**Conditions de réussite** : chaque élément à dé peut porter un opérateur
(`CompareOp` : `<,≤,=,≥,>,≠`) ; le seuil = la **valeur effective de l'attribut**
(base + somme des modificateurs, affichée en lecture seule près de l'attribut), ou
un **seuil fixe** (`threshold`) pour compétences/objets/armes/armures. `rollDice`
calcule l'issue (`evaluate`) et la logue (`op`/`threshold`/`success` sur
`dice_rolls`) ; le résultat est **coloré** vert/rouge dans `RollButton` et `RollLog`.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# La Table d'Émeraude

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
- **Auth** : **multi-MJ cloisonnés** (table `mjs`). Connexion **par mot de passe
  seul** (le mdp identifie le compte → hash distincts, imposé à la création) ;
  session JWT porte `mjId`. Le 1ᵉʳ compte (amorcé depuis `MJ_PASSWORD_HASH` au
  démarrage, `src/lib/db/index.ts`) est `isAdmin` et gère les autres (`/mj/comptes`,
  store `src/lib/mj/store.ts`). Joueurs = profils nom+mot de passe scopés par JDR.
  Sessions JWT (`jose`, `SESSION_SECRET`).
- **DAL** `src/lib/auth/dal.ts` = frontière de sécurité (`requireMj`,
  `requireAdmin`, `getCurrentMj`, `requirePlayer`, `getPlayerSession`).
  `src/proxy.ts` = redirection MJ optimiste.
- **Cloisonnement MJ** : `systems.mjId` = propriétaire ; **`getSystemBySlug` est
  scellé au MJ courant** (point unique — toutes les pages système font
  `getSystemBySlug → notFound`, donc l'arbre entier est isolé). Routes API
  cartes/documents scellées via `mjOwnsSystem`. `getSystemById` reste non scellé
  (usage joueur). Supprimer un MJ efface ses systèmes en cascade **applicative**
  (la FK `systems.mj_id` n'a pas d'`ON DELETE`, limite `ALTER TABLE` SQLite).
- **Cloisonnement joueur** : cookie joueur scopé `pg_<gameId>` ; toute requête
  filtrée par le `gameId` de la session ; chaque Server Action re-vérifie
  l'appartenance.
- **Route groups** : `(site)` (public + navbar), `mj/` (espace MJ), `j/[token]/`
  (espace joueur via lien d'invitation).
- **Env** : `SESSION_SECRET`, `MJ_PASSWORD_HASH` (amorce le **compte admin** au
  1ᵉʳ démarrage si la table `mjs` est vide ; ensuite les mots de passe vivent en
  base), `DATA_DIR` (option. `MJ_NAME` = nom de l'admin amorcé). Dev : `.env.local`
  (mot de passe MJ de dev = `mj-dev`). `npm run hash-mj-password` pour (re)générer.
  ⚠️ Le hash scrypt contient des `$` (`scrypt$sel$clé`) ; dans `.env.local`, Next
  (`@next/env`) interprète `$xxx` comme une variable et **corrompt le hash**. Il
  faut échapper chaque `$` en `\$` (le script `hash-mj-password` sort déjà la ligne
  prête à coller). En prod (fly secrets), la valeur brute est injectée telle quelle.

## État
Toutes les phases faites (fondations, espace MJ, flux joueur, fiches de
personnage, jets de dés, notes rich text, documents de référence, cartes —
cloisonnement vérifié e2e). Plus de placeholder « en construction ».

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
pas → extension future. **Matérialisation visuelle** (`DiceTray.tsx`, contexte
`useDiceTray`) : après le tirage serveur, `RollButton` appelle
`throwDie(dice, result, success)` → un dé **culbute sur un tapis de feutre vert**
(bas droite, CSS pur, `key`/remontage par jet), défile un chiffre aléatoire
décoratif puis **se verrouille sur le résultat serveur** (jamais un rand client),
coloré selon la réussite ; respecte `prefers-reduced-motion`. Purement local au
lanceur ; `DiceTrayProvider` enveloppe `CharacterSheetForm`.

**Conditions de réussite** : chaque élément à dé peut porter un opérateur
(`CompareOp` : `<,≤,=,≥,>,≠`) ; le seuil = la **valeur effective de l'attribut**
(base + somme des modificateurs, affichée en lecture seule près de l'attribut), ou
un **seuil fixe** (`threshold`) pour compétences/objets/armes/armures. `rollDice`
calcule l'issue (`evaluate`) et la logue (`op`/`threshold`/`success` sur
`dice_rolls`) ; le résultat est **coloré** vert/rouge dans `RollButton` et `RollLog`.

**Notes** : table `notes` (`owner` = `'mj'` ou id joueur). MJ et joueurs créent
**plusieurs notes** (titre + contenu **rich text TipTap**, stocké en **JSON
ProseMirror** stringifié — jamais d'HTML/`innerHTML`, pas de surface XSS).
`src/lib/notes/` : `content.ts` (`sanitizeNoteContent` = frontière de validation,
doc vide si invalide, taille bornée) + `store.ts` (CRUD **toujours filtré par
`gameId` ET `owner`** → notes privées ; `owner` re-dérivé de la session). UI
partagée `src/components/notes/` : `NotesManager` (maître-détail, **autosave
debouncé 700 ms** par note, basculement **Aperçu**/**Édition**) + `RichTextEditor`
(TipTap `StarterKit`, `immediatelyRender: false` requis en SSR ; `editable=false`
= mode lecture épuré). Pages MJ `/mj/[slug]/notes`, joueur `/j/[token]/notes`.

**Documents de référence** : table `documents` (verrouillable comme les cartes :
`is_unlocked`). Le **MJ uploade** (`/mj/[slug]/documents`, Server Action ;
`experimental.serverActions.bodySizeLimit` monté à 30 Mo car défaut = 1 Mo),
**verrouillé** par défaut, puis toggle 🔒/🔓. Fichiers sur disque
`getUploadsDir()/documents/<gameId>/<uuid>.<ext>` (`file_name` = uuid serveur →
pas de path traversal). `src/lib/documents/constants.ts` = allowlist ext↔MIME
(PDF, images, docx/odt/xlsx/txt/md), 25 Mo, `isInlineViewable`. Service par le
**Route Handler** `/api/documents/[id]` (Web `Request`/`Response`) : auth = MJ OU
joueur du même JDR **et** document déverrouillé ; `?download=1` →
`Content-Disposition: attachment` (nom RFC 5987), sinon `inline`. Joueur
`/j/[token]/documents` : liste **déverrouillés uniquement**, consulter/télécharger.

**Cartes** : table `maps` (verrouillable, `is_unlocked`), même modèle que les
documents mais **toujours des images**, affichées **dans l'app** (lightbox).
`src/lib/maps/constants.ts` = allowlist images (png/jpg/webp/gif, 15 Mo ; réutilise
`extOf`/`formatSize` des documents). Upload MJ (`/mj/[slug]/cartes`, Server Action),
verrouillé par défaut, toggle 🔒/🔓. Image sur disque
`getUploadsDir()/maps/<gameId>/<uuid>.<ext>` (`image_path` = uuid serveur). Service
par le **Route Handler** `/api/maps/[id]` (auth = MJ OU joueur du JDR **et** carte
déverrouillée ; toujours `inline`, `Content-Type` dérivé de l'extension).
UI `src/components/maps/` : `Lightbox` (plein écran, Échap/clic pour fermer) +
`MapGallery` (grille de vignettes → lightbox, joueur) ; MJ `MapManager` (upload +
grille admin avec toggle/suppression + preview lightbox). Joueur `/j/[token]/cartes`
= galerie des cartes **déverrouillées uniquement**.

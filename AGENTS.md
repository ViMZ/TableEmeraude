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

## État
Structure initiale posée : page d'accueil, navbar, logo. Les pages `/cartes`,
`/fiches`, `/notes` restent à concevoir (liens présents mais routes absentes).

# La Table d'Émeraude

Site web support pour des parties de jeu de rôle (JDR) maison entre amis :
cartes, fiches de personnage et prises de notes de séance.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** — thème sombre inspiré de Discord (voir `src/app/globals.css`)
- Déploiement **fly.io** via image Docker (`output: "standalone"`)

## Faire tourner le projet en local

```bash
# 1. Installer les dépendances (une seule fois, ou après un changement de package.json)
npm install

# 2. Lancer le serveur de développement
npm run dev
```

Ouvre ensuite **http://localhost:3000** dans ton navigateur.

Le mode dev active le **rechargement à chaud** (hot reload) : dès que tu
enregistres un fichier (`.tsx`, `.css`…), la page se met à jour toute seule dans
le navigateur, sans avoir à relancer quoi que ce soit. C'est le mode à utiliser
pour concevoir et voir les modifications en direct.

> La première ouverture d'une page peut prendre quelques secondes : Next.js la
> compile à la demande. Les suivantes sont instantanées.

Pour arrêter le serveur : `Ctrl + C` dans le terminal.

### Autres commandes

```bash
npm run build    # build de production (vérifie aussi les erreurs TypeScript)
npm run start    # sert le build de production en local
npm run lint     # analyse ESLint
```

## Structure

```
src/
  app/
    layout.tsx      # layout global (navbar, métadonnées, langue FR)
    page.tsx        # page d'accueil
    globals.css     # thème Tailwind / palette Discord
  components/
    Navbar.tsx      # barre de navigation
    Logo.tsx        # logo La Table d'Émeraude (D20 + route)
```

Les sections `/cartes`, `/fiches` et `/notes` sont pour l'instant de simples
liens dans la navigation — les pages seront conçues au fur et à mesure.

## Déploiement sur fly.io

Prérequis : `flyctl` installé et connecté (`fly auth login`).

```bash
# Première fois : crée l'app (le nom "table-emeraude" est peut-être déjà pris,
# fly proposera une alternative ou édite fly.toml).
fly launch --no-deploy   # réutilise le Dockerfile et fly.toml existants

# Déploiements suivants
fly deploy
```

La config `fly.toml` expose le port interne `3000`, force le HTTPS et met la
machine en veille automatique quand il n'y a pas de trafic (`min_machines_running = 0`).

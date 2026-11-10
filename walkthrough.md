# CV Module Editor — Walkthrough

## Résumé

Application web locale d'édition de CV modulaires basée sur JSON, construite avec **Vite + React + TypeScript + Tailwind CSS v4 + Zustand + react-grid-layout v2**.

## Architecture

```
src/
├── types/cv.ts              — Interfaces CvBlock, CvDocument, CvFileEntry
├── store/useCvStore.ts      — Zustand store (DirectoryHandle, currentCv, UI state)
├── services/
│   ├── fileSystem.ts        — File System Access API (CRUD, archivage, init)
│   └── aiService.ts         — handleAiUpdate() simulée
├── pages/
│   ├── Welcome.tsx          — Sélection du dossier projet
│   ├── Dashboard.tsx        — Liste des CVs, preview, navigation
│   └── Editor.tsx           — react-grid-layout, drag & drop, toolbar
├── components/
│   ├── BlockRenderer.tsx    — Rendu par type (header, experience, formation, competence)
│   ├── CvPreview.tsx        — Panneau latéral d'aperçu
│   └── AiPanel.tsx          — Panneau IA avec commandes texte
├── App.tsx                  — Router (/, /dashboard, /editor/:filename)
├── main.tsx                 — Point d'entrée
├── index.css                — Design system complet (dark theme, glassmorphism, animations)
└── vite-env.d.ts            — Types File System Access API
```

## Fonctionnalités implémentées

### ✅ File System Access API
- `showDirectoryPicker({ mode: 'readwrite' })` avec gestion d'erreur stricte
- Création automatique de `data/cvs/` et `data/archives/`
- Fichier `default_cv.json` initial avec blocs d'exemple
- Redirect vers Welcome si permission refusée

### ✅ Dashboard
- Liste des fichiers `.json` dans `/data/cvs/`
- **Clic simple** → aperçu stylisé dans un panneau latéral slide-in
- **Double-clic** → ouverture dans l'éditeur

### ✅ Éditeur (react-grid-layout v2)
- Drag & drop et redimensionnement des blocs
- `gridConfig: { cols: 12, rowHeight: 60 }` 
- `verticalCompactor` pour compaction automatique
- Blocs `locked: true` → `static: true` (non déplaçables)
- Bouton **"Basculer les bordures"** → `border border-dashed border-gray-400`
- Édition inline du JSON pour chaque bloc

### ✅ Versionnage
- **Save** : archive dans `/data/archives/[nom]_[YYYYMMDD_HHmm].json` puis écrit la nouvelle version
- **Save As** : nouveau fichier, pas d'archivage
- **Auto-save** : debounce 5 secondes après modification

### ✅ Panneau IA (simulé)
Commandes reconnues :
- `change title to [titre]` — modifie le bloc header
- `add experience` / `add competence` / `add formation`
- `delete block [id]` — supprime un bloc non-locked
- `lock/unlock [id]` — bascule le verrouillage

### ✅ State Management (Zustand)
- `useCvStore` centralise `DirectoryHandle`, `currentCv`, `cvFiles`, et UI state
- Pas de prop-drilling des handles

## Validation

| Test | Résultat |
|------|----------|
| `tsc --noEmit` | ✅ 0 erreurs |
| `npm run build` | ✅ Build propre, 0 warnings |
| `npm run dev` | ✅ Server lancé sur http://localhost:5173/ |

## Design

- Dark theme premium avec glassmorphism
- Orbes animés sur la page Welcome
- Transitions fluides (slide-in panels, hover effects)
- Couleurs par type de bloc (indigo=header, vert=experience, jaune=formation, rose=competence)
- Scrollbar personnalisée, police Inter

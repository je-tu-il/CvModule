# CV Module Editor — Application d'édition de CV modulaires

Application web locale Vite + React + TypeScript + Tailwind CSS v4 pour l'édition de CV modulaires basés sur JSON, avec persistance locale via la File System Access API.

## Decisions Applied

- **State** : Zustand (`useCvStore`) — centralise `DirectoryHandle` et `currentCv`. Pas de prop-drilling des handles.
- **Grid** : `useCSSTransforms={true}`, coordonnées `x, y, w, h` en entiers stricts.
- **FS Errors** : Permission refusée → blocage Dashboard/Editor → redirect Welcome.
- **Versionnage** : Pattern `[nom]_[YYYYMMDD_HHmm].json` dans `/data/archives/`. Le fichier dans `/data/cvs/` est toujours la version courante.
- **IA** : Panneau IA avec `handleAiUpdate()` simulée (pas de modèle local, pas d'API externe).

---

## Proposed Changes

### 1. Scaffolding & Configuration du projet

#### [NEW] Projet Vite + React + TypeScript
```bash
npm create vite@latest ./ -- --template react-ts
npm install tailwindcss @tailwindcss/vite
npm install react-grid-layout
npm install react-router-dom
```

#### [NEW] [vite.config.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/vite.config.ts)
- Plugin `@vitejs/plugin-react`
- Plugin `@tailwindcss/vite`

#### [MODIFY] [index.css](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/index.css)
- Import Tailwind v4 : `@import "tailwindcss";`
- Thème personnalisé via `@theme` (couleurs, polices Inter/Outfit)
- Import des CSS de react-grid-layout et react-resizable
- Variables CSS pour le design system (glassmorphism, gradients, animations)

---

### 2. Types & Schéma de données

#### [NEW] [src/types/cv.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/types/cv.ts)
```typescript
interface CvBlock {
  id: string;
  type: 'header' | 'experience' | 'formation' | 'competence';
  content: string;
  locked: boolean;
  grid: { x: number; y: number; w: number; h: number };
}

interface CvDocument {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  blocks: CvBlock[];
}
```

---

### 3. File System Access API — Couche de persistance

#### [NEW] [src/services/fileSystem.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/services/fileSystem.ts)
Fonctions clés :
- `pickProjectDirectory()` — Appel de `showDirectoryPicker({ mode: 'readwrite' })`
- `initProjectStructure(rootHandle)` — Création de `data/cvs/` et `data/archives/`, écriture de `default_cv.json`
- `listCvFiles(rootHandle)` — Itération sur `data/cvs/` pour lister les `.json`
- `readCvFile(rootHandle, filename)` — Lecture et parse JSON
- `writeCvFile(rootHandle, filename, data)` — Écriture JSON avec archivage préalable
- `archiveFile(rootHandle, filename)` — Copie du fichier courant dans `data/archives/` avec timestamp

#### [NEW] [src/hooks/useFileSystem.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/hooks/useFileSystem.ts)
- Hook React encapsulant le state du `DirectoryHandle`
- Persistance du handle via `navigator.storage` (IndexedDB) pour éviter de re-demander le dossier
- Fonctions exposées : `selectDirectory`, `listFiles`, `readFile`, `writeFile`

---

### 4. Contexte global & Routing

#### [NEW] [src/context/AppContext.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/context/AppContext.tsx)
- State global : `directoryHandle`, `cvList`, `selectedCv`, `isInitialized`
- Provider wrappant l'application

#### [MODIFY] [src/App.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/App.tsx)
- `react-router-dom` avec 3 routes :
  - `/` → Page d'accueil (si pas de dossier sélectionné)
  - `/dashboard` → Dashboard avec liste des CVs
  - `/editor/:filename` → Éditeur de CV

---

### 5. Page d'accueil (Welcome)

#### [NEW] [src/pages/Welcome.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/pages/Welcome.tsx)
- Design premium avec gradient animé, glassmorphism card
- Bouton "Sélectionner le dossier de projet" (large, animé)
- Appelle `pickProjectDirectory()` puis `initProjectStructure()`
- Redirige vers `/dashboard` après succès

---

### 6. Dashboard

#### [NEW] [src/pages/Dashboard.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/pages/Dashboard.tsx)
- Header avec titre et bouton "Nouveau CV"
- Grille de cartes listant les fichiers `.json` de `/data/cvs/`
- **Clic simple** → sélection + aperçu dans panneau latéral
- **Double-clic** → navigation vers `/editor/:filename`

#### [NEW] [src/components/CvCard.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/components/CvCard.tsx)
- Carte avec nom, date, type de blocs, hover effect
- Gestion onClick / onDoubleClick

#### [NEW] [src/components/CvPreview.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/components/CvPreview.tsx)
- Panneau latéral (slide-in) affichant un aperçu stylisé du CV sélectionné
- Rendu des blocs header, experience, formation, competence
- Bouton "Ouvrir dans l'éditeur"

---

### 7. Éditeur (Editor)

#### [NEW] [src/pages/Editor.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/pages/Editor.tsx)
- Charge le fichier JSON correspondant au paramètre de route
- Intègre `react-grid-layout` (ResponsiveGridLayout + WidthProvider)
- **Toolbar** :
  - Bouton retour Dashboard
  - Bouton "Basculer les bordures" (toggle `showBorders`)
  - Bouton "Sauvegarder" (Save)
  - Bouton "Sauvegarder sous" (Save As)
  - Toggle panneau IA
- **Zone de grille** : Rendu des `CvBlock` en tant qu'items draggable/resizable
- Les blocs avec `locked: true` ont `static: true` dans le layout react-grid-layout (non déplaçables)

#### [NEW] [src/components/BlockRenderer.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/components/BlockRenderer.tsx)
- Composant switch sur `block.type` pour le rendu approprié
- Classe conditionnelle `border border-dashed border-gray-400` quand `showBorders === true`
- Indicateur visuel de verrouillage (icône cadenas) si `locked: true`
- Édition inline du `content` (contenteditable ou textarea)

#### [NEW] [src/components/AiPanel.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/components/AiPanel.tsx)
- Panneau latéral (slide-in depuis la droite)
- Textarea pour coller un prompt
- Bouton "Appliquer"
- Affiche un diff visuel des modifications proposées avant application
- Appelle `handleAiUpdate(prompt, currentBlocks)`

#### [NEW] [src/services/aiService.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/services/aiService.ts)
```typescript
function handleAiUpdate(prompt: string, currentBlocks: CvBlock[]): CvBlock[] {
  // 1. Parse le prompt pour identifier l'intention
  // 2. Filtre les blocs locked (ne pas modifier)
  // 3. Applique les modifications simulées aux blocs non-locked
  // 4. Retourne le nouveau tableau de blocs
}
```
Exemples de commandes simulées :
- `"change title to ..."` → modifie le bloc header
- `"add experience ..."` → ajoute un bloc experience
- `"reorder blocks"` → réorganise la grille
- `"delete block [id]"` → supprime un bloc non-locked

---

### 8. Versionnage & Archivage

La logique est dans [src/services/fileSystem.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/CvModule/src/services/fileSystem.ts) :
- **Save** : Archive la version courante dans `/data/archives/{filename}_{timestamp}.json`, puis écrit la nouvelle version
- **Save As** : Demande un nouveau nom, écrit directement sans archiver
- **Auto-save** : Debounce 5s après modification, archive puis écrit

---

## Architecture des fichiers

```
e:/Reste/Faut_trier/PROJET_PERSO/CvModule/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── types/
    │   └── cv.ts
    ├── services/
    │   ├── fileSystem.ts
    │   └── aiService.ts
    ├── hooks/
    │   └── useFileSystem.ts
    ├── context/
    │   └── AppContext.tsx
    ├── pages/
    │   ├── Welcome.tsx
    │   ├── Dashboard.tsx
    │   └── Editor.tsx
    └── components/
        ├── CvCard.tsx
        ├── CvPreview.tsx
        ├── BlockRenderer.tsx
        └── AiPanel.tsx
```

---

## Verification Plan

### Automated Tests
```bash
npm run dev       # Vérifier que l'app compile et démarre
npm run build     # Vérifier le build production
```

### Manual Verification
1. **Welcome** : Cliquer "Sélectionner le dossier" → vérifier que l'arborescence `data/cvs/` et `data/archives/` est créée, et que `default_cv.json` existe
2. **Dashboard** : Vérifier la liste des CVs, le clic simple (preview), le double-clic (navigation éditeur)
3. **Editor** : Drag & drop des blocs, toggle bordures, sauvegarde avec archivage
4. **AI Panel** : Tester `handleAiUpdate` avec différents prompts simulés
5. **Versionnage** : Vérifier que les archives sont créées dans `/data/archives/` avec timestamp

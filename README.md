# 📄 CvModule — Éditeur Modulaire de CV Local

> **Application web d'édition de CV modulaires et interactifs**, basée sur un format de données JSON local, avec grille dynamique drag & drop, versionnage automatique et assistant IA textuel.

---

## 🎯 Vue d'ensemble & Objectif

CvModule permet de concevoir, réorganiser et personnaliser des CV modulaires sans dépendre d'un backend distant. Toutes les données sont stockées localement sur le disque de l'utilisateur grâce à la **File System Access API**.

L'application offre :
- Une organisation par blocs déplaçables et redimensionnables (`react-grid-layout v2`).
- Un système de verrouillage de blocs (`locked: true`) pour figer certaines sections.
- Un versionnage automatique horodaté lors des sauvegardes (`data/archives/`).
- Un panneau de commandes IA textuelles simulant des modifications intelligentes (extensible vers un LLM comme Gemini ou Claude).
- Une interface moderne sombre (dark mode, glassmorphism) stylisée avec Tailwind CSS v4.

---

## 🏗️ Architecture & Arborescence

```
CvModule/
├── dist/                      # Fichiers de production compilés (build Vite)
├── public/                    # Assets statiques publics
├── src/
│   ├── components/            # Composants UI
│   │   ├── AiPanel.tsx        # Console de commandes IA avec historique des logs
│   │   ├── BlockRenderer.tsx  # Rendu graphique par type de bloc (header, exp, skill...)
│   │   └── CvPreview.tsx      # Panneau latéral d'aperçu rapide (Dashboard)
│   ├── pages/                 # Vues principales de l'application
│   │   ├── Welcome.tsx        # Accueil : sélection du dossier de travail (FS API)
│   │   ├── Dashboard.tsx      # Gestionnaire des CVs existants et création
│   │   └── Editor.tsx         # Grille interactive (react-grid-layout) & toolbar
│   ├── services/              # Logique métier et interfaces système
│   │   ├── aiService.ts       # Moteur d'interprétation des commandes IA
│   │   └── fileSystem.ts      # File System Access API (CRUD JSON, dossiers, archives)
│   ├── store/
│   │   └── useCvStore.ts      # Store global Zustand (état CV, handle dossier, UI)
│   ├── types/
│   │   └── cv.ts              # Types TypeScript (CvBlock, CvDocument, CvGridItem)
│   ├── App.tsx                # Configuration du routeur (React Router v7)
│   ├── index.css              # Design system Tailwind v4 & animations glassmorphism
│   ├── main.tsx               # Point d'entrée React 19
│   └── vite-env.d.ts          # Déclarations de types pour File System Access API
├── index.html                 # Template HTML racine
├── package.json               # Dépendances et scripts
├── tsconfig.json              # Configuration TypeScript
├── vite.config.ts             # Configuration du bundler Vite
├── implementation_plan.md     # Spécifications initiales d'implémentation
└── walkthrough.md             # Guide pas-à-pas de l'architecture
```

---

## 🛠️ Stack Technique

- **Framework** : React 19
- **Langage** : TypeScript 5.8+ / 6.0
- **Bundler & Dev Server** : Vite 8
- **Styling** : Tailwind CSS v4 + `@tailwindcss/vite`
- **Grille Drag & Drop** : `react-grid-layout` v2
- **Gestion d'état** : Zustand 5
- **Routage** : React Router DOM v7
- **Stockage** : File System Access API native du navigateur

---

## 🚀 Installation & Lancement

### Prérequis
- **Node.js** >= 18 (testé et validé sous Node v24.16.0)
- **Navigateur Chromium** (Google Chrome, Microsoft Edge, Brave, Opera) pour supporter la `File System Access API` (`showDirectoryPicker`).

### Commandes
```bash
# Installation des dépendances
npm install

# Démarrage du serveur de développement (HMR)
npm run dev

# Vérification TypeScript et build de production
npm run build

# Prévisualisation du build de production
npm run preview
```

---

## 🔍 État Actuel & Tests Effectués

| Test | Résultat | Remarques |
|---|---|---|
| `npm install` | ✅ Succès | 178 paquets installés sans conflit |
| `npm run build` | ✅ Succès | Compilation TypeScript et bundling Vite propres |
| `tsc -b` | ✅ 0 erreur | Typage strict validé |

### Fonctionnalités Opérationnelles
1. **Sélecteur de dossier** : création automatique de `data/cvs/` et `data/archives/` dans le répertoire choisi.
2. **Initialisation** : création automatique de `default_cv.json` s'il n'existe pas.
3. **Éditeur dynamique** : glisser-déposer, redimensionnement sur grille 12 colonnes, respect du verrouillage des blocs.
4. **Auto-save & Historique** : sauvegarde automatique avec debounce de 5s et archivage horodaté lors des sauvegardes manuelles.
5. **Panneau IA** : commandes simulées pour ajouter/supprimer des blocs ou modifier le titre.

---

## ⚠️ Limitations & Bugs Identifiés

1. **Compatibilité navigateurs** : `window.showDirectoryPicker` n'est pas supporté par Mozilla Firefox ni Apple Safari sur iOS/macOS. Une alternative basée sur IndexedDB ou sur l'input file HTML standard serait nécessaire pour une portabilité 100% multi-navigateurs.
2. **Export PDF manquant** : La conversion en PDF (par exemple via `html2pdf.js` ou l'API d'impression CSS `@media print`) n'est pas encore nativement intégrée dans l'interface de l'éditeur.
3. **IA simulée** : Le service `aiService.ts` fonctionne actuellement par expressions régulières (Regex) en local. Il n'appelle pas encore de véritable LLM via API (Gemini / OpenAI / Ollama).

---

## 🤖 Guide de Reprise pour une IA

Si vous devez faire évoluer ou corriger ce projet :
1. **Intégration d'un LLM réel** :
   - Modifier `src/services/aiService.ts` pour accepter une clé API (ou un proxy local / backend) et appeler l'API Google Gemini (`@google/genai`) avec du structured output (JSON de `CvBlock[]`).
2. **Ajout de l'export PDF** :
   - Ajouter un bouton d'export dans `src/pages/Editor.tsx`.
   - Utiliser `window.print()` avec une feuille de style `@media print` masquant la sidebar et les contrôles de grille pour un rendu A4 parfait.
3. **Nouveaux types de blocs** :
   - Étendre l'union `CvBlockType` dans `src/types/cv.ts` (ex: `languages`, `certifications`, `projects`).
   - Ajouter le composant de rendu correspondant dans `src/components/BlockRenderer.tsx`.
4. **Fallback LocalStorage / IndexedDB** :
   - Fournir un adaptateur dans `src/services/fileSystem.ts` pour que l'app fonctionne dans Firefox et Safari sans bloquer à l'écran d'accueil.

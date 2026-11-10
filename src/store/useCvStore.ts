import { create } from 'zustand';
import type { CvDocument, CvFileEntry } from '../types/cv';

interface CvStore {
  // ── File System ────────────────────────────────────────────────────
  directoryHandle: FileSystemDirectoryHandle | null;
  setDirectoryHandle: (handle: FileSystemDirectoryHandle | null) => void;

  // ── CV List ────────────────────────────────────────────────────────
  cvFiles: CvFileEntry[];
  setCvFiles: (files: CvFileEntry[]) => void;

  // ── Current CV ─────────────────────────────────────────────────────
  currentCv: CvDocument | null;
  currentFilename: string | null;
  setCurrentCv: (cv: CvDocument | null, filename?: string | null) => void;
  updateCurrentCv: (cv: CvDocument) => void;

  // ── UI State ───────────────────────────────────────────────────────
  showBorders: boolean;
  toggleBorders: () => void;
  showAiPanel: boolean;
  toggleAiPanel: () => void;
  selectedPreview: string | null;
  setSelectedPreview: (filename: string | null) => void;
}

export const useCvStore = create<CvStore>((set) => ({
  // File System
  directoryHandle: null,
  setDirectoryHandle: (handle) => set({ directoryHandle: handle }),

  // CV List
  cvFiles: [],
  setCvFiles: (files) => set({ cvFiles: files }),

  // Current CV
  currentCv: null,
  currentFilename: null,
  setCurrentCv: (cv, filename = null) =>
    set({ currentCv: cv, currentFilename: filename }),
  updateCurrentCv: (cv) => set({ currentCv: cv }),

  // UI State
  showBorders: false,
  toggleBorders: () => set((s) => ({ showBorders: !s.showBorders })),
  showAiPanel: false,
  toggleAiPanel: () => set((s) => ({ showAiPanel: !s.showAiPanel })),
  selectedPreview: null,
  setSelectedPreview: (filename) => set({ selectedPreview: filename }),
}));

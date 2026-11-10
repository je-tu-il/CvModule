import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  GridLayout,
  verticalCompactor,
  type Layout,
  type LayoutItem,
} from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

import { useCvStore } from '../store/useCvStore';
import { readCvFile, saveCvFile, saveAsCvFile } from '../services/fileSystem';
import BlockRenderer from '../components/BlockRenderer';
import AiPanel from '../components/AiPanel';
import type { CvBlock, CvDocument } from '../types/cv';

const GRID_COLS = 12;
const ROW_HEIGHT = 60;

export default function Editor() {
  const { filename } = useParams<{ filename: string }>();
  const navigate = useNavigate();
  const directoryHandle = useCvStore((s) => s.directoryHandle);
  const showBorders = useCvStore((s) => s.showBorders);
  const toggleBorders = useCvStore((s) => s.toggleBorders);
  const showAiPanel = useCvStore((s) => s.showAiPanel);
  const toggleAiPanel = useCvStore((s) => s.toggleAiPanel);

  const [cv, setCv] = useState<CvDocument | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(960);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  const decodedFilename = filename ? decodeURIComponent(filename) : null;

  // Guard: redirect if no handle
  useEffect(() => {
    if (!directoryHandle) {
      navigate('/', { replace: true });
    }
  }, [directoryHandle, navigate]);

  // Load CV
  useEffect(() => {
    if (!directoryHandle || !decodedFilename) return;
    readCvFile(directoryHandle, decodedFilename)
      .then(setCv)
      .catch((err) => {
        console.error('Failed to load CV:', err);
        navigate('/dashboard', { replace: true });
      });
  }, [directoryHandle, decodedFilename, navigate]);

  // Measure container width for grid layout
  useEffect(() => {
    const container = gridContainerRef.current;
    if (!container) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Auto-save debounce
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduleAutoSave = useCallback(
    (updatedCv: CvDocument) => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
      autoSaveTimer.current = setTimeout(async () => {
        if (!directoryHandle || !decodedFilename) return;
        try {
          await saveCvFile(directoryHandle, decodedFilename, updatedCv);
          setSaveStatus('Auto-sauvegardé ✓');
          setTimeout(() => setSaveStatus(null), 2000);
        } catch (err) {
          console.error('Auto-save failed:', err);
        }
      }, 5000);
    },
    [directoryHandle, decodedFilename]
  );

  // Layout change handler
  const handleLayoutChange = useCallback(
    (layout: Layout) => {
      if (!cv) return;
      const updatedBlocks = cv.blocks.map((block) => {
        const item = layout.find((l) => l.i === block.id);
        if (item) {
          return {
            ...block,
            grid: {
              x: Math.round(item.x),
              y: Math.round(item.y),
              w: Math.round(item.w),
              h: Math.round(item.h),
            },
          };
        }
        return block;
      });
      const updated = { ...cv, blocks: updatedBlocks };
      setCv(updated);
      scheduleAutoSave(updated);
    },
    [cv, scheduleAutoSave]
  );

  // Content change handler
  const handleContentChange = useCallback(
    (id: string, newContent: string) => {
      if (!cv) return;
      const updatedBlocks = cv.blocks.map((b) =>
        b.id === id ? { ...b, content: newContent } : b
      );
      const updated = { ...cv, blocks: updatedBlocks };
      setCv(updated);
      scheduleAutoSave(updated);
    },
    [cv, scheduleAutoSave]
  );

  // Toggle lock
  const handleToggleLock = useCallback(
    (id: string) => {
      if (!cv) return;
      const updatedBlocks = cv.blocks.map((b) =>
        b.id === id ? { ...b, locked: !b.locked } : b
      );
      const updated = { ...cv, blocks: updatedBlocks };
      setCv(updated);
    },
    [cv]
  );

  // Manual save
  const handleSave = useCallback(async () => {
    if (!directoryHandle || !decodedFilename || !cv) return;
    setSaving(true);
    try {
      await saveCvFile(directoryHandle, decodedFilename, cv);
      setSaveStatus('Sauvegardé ✓');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (err) {
      console.error('Save failed:', err);
      setSaveStatus('Erreur de sauvegarde ✗');
    } finally {
      setSaving(false);
    }
  }, [directoryHandle, decodedFilename, cv]);

  // Save As
  const handleSaveAs = useCallback(async () => {
    if (!directoryHandle || !cv) return;
    const newName = window.prompt(
      'Nom du nouveau fichier (sans .json) :',
      cv.name
    );
    if (!newName) return;
    const safeName = newName.replace(/[^a-zA-Z0-9_-]/g, '_') + '.json';
    setSaving(true);
    try {
      await saveAsCvFile(directoryHandle, safeName, { ...cv, name: newName });
      setSaveStatus(`Enregistré : ${safeName} ✓`);
      navigate(`/editor/${encodeURIComponent(safeName)}`, { replace: true });
    } catch (err) {
      console.error('Save As failed:', err);
      setSaveStatus('Erreur ✗');
    } finally {
      setSaving(false);
    }
  }, [directoryHandle, cv, navigate]);

  // AI update
  const handleAiApply = useCallback(
    (updatedBlocks: CvBlock[]) => {
      if (!cv) return;
      const updated = { ...cv, blocks: updatedBlocks };
      setCv(updated);
      scheduleAutoSave(updated);
    },
    [cv, scheduleAutoSave]
  );

  if (!cv || !directoryHandle) {
    return (
      <div className="editor-loading">
        <div className="dashboard-spinner" />
        <p>Chargement du CV…</p>
      </div>
    );
  }

  // Build react-grid-layout items
  const layout: LayoutItem[] = cv.blocks.map((block) => ({
    i: block.id,
    x: block.grid.x,
    y: block.grid.y,
    w: block.grid.w,
    h: block.grid.h,
    static: block.locked,
    minW: 2,
    minH: 2,
  }));

  return (
    <div className="editor-page">
      {/* Toolbar */}
      <header className="editor-toolbar">
        <div className="editor-toolbar-left">
          <button
            className="editor-btn editor-btn--back"
            onClick={() => navigate('/dashboard')}
          >
            ← Dashboard
          </button>
          <h2 className="editor-filename">{decodedFilename?.replace('.json', '')}</h2>
          {saveStatus && <span className="editor-save-status">{saveStatus}</span>}
        </div>
        <div className="editor-toolbar-right">
          <button
            className={`editor-btn ${showBorders ? 'editor-btn--active' : ''}`}
            onClick={toggleBorders}
          >
            {showBorders ? '◻ Masquer bordures' : '▣ Afficher bordures'}
          </button>
          <button
            className={`editor-btn ${showAiPanel ? 'editor-btn--active' : ''}`}
            onClick={toggleAiPanel}
          >
            🤖 IA
          </button>
          <button
            className="editor-btn editor-btn--save"
            onClick={handleSave}
            disabled={saving}
          >
            💾 Sauvegarder
          </button>
          <button
            className="editor-btn"
            onClick={handleSaveAs}
            disabled={saving}
          >
            📄 Enregistrer sous
          </button>
        </div>
      </header>

      {/* Main area */}
      <div className="editor-main">
        {/* Grid editor */}
        <div
          className={`editor-grid-container ${showAiPanel ? 'editor-grid-container--with-panel' : ''}`}
          ref={gridContainerRef}
        >
          <GridLayout
            className="editor-grid"
            layout={layout}
            width={containerWidth}
            gridConfig={{
              cols: GRID_COLS,
              rowHeight: ROW_HEIGHT,
            }}
            dragConfig={{
              cancel: '.block-edit-textarea,.block-lock-btn,.block-edit-summary',
            }}
            compactor={verticalCompactor}
            onLayoutChange={handleLayoutChange}
          >
            {cv.blocks.map((block) => (
              <div key={block.id} className="editor-grid-item">
                <BlockRenderer
                  block={block}
                  showBorders={showBorders}
                  onContentChange={handleContentChange}
                  onToggleLock={handleToggleLock}
                />
              </div>
            ))}
          </GridLayout>
        </div>

        {/* AI Panel */}
        <AiPanel
          blocks={cv.blocks}
          onApply={handleAiApply}
          visible={showAiPanel}
          onClose={toggleAiPanel}
        />
      </div>
    </div>
  );
}

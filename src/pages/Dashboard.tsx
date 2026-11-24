import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCvStore } from '../store/useCvStore';
import { listCvFiles, readCvFile } from '../services/fileSystem';
import CvPreview from '../components/CvPreview';
import type { CvDocument } from '../types/cv';

export default function Dashboard() {
  const navigate = useNavigate();
  const directoryHandle = useCvStore((s) => s.directoryHandle);
  const cvFiles = useCvStore((s) => s.cvFiles);
  const setCvFiles = useCvStore((s) => s.setCvFiles);
  const selectedPreview = useCvStore((s) => s.selectedPreview);
  const setSelectedPreview = useCvStore((s) => s.setSelectedPreview);

  const [previewCv, setPreviewCv] = useState<CvDocument | null>(null);
  const [loading, setLoading] = useState(true);

  // Guard: redirect to Welcome if no directory handle
  useEffect(() => {
    if (!directoryHandle) {
      navigate('/', { replace: true });
    }
  }, [directoryHandle, navigate]);

  // Load file list
  const refreshFiles = useCallback(async () => {
    if (!directoryHandle) return;
    setLoading(true);
    try {
      const files = await listCvFiles(directoryHandle);
      setCvFiles(files);
    } catch (err) {
      console.error('Failed to list CV files:', err);
      navigate('/', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [directoryHandle, setCvFiles, navigate]);

  useEffect(() => {
    refreshFiles();
  }, [refreshFiles]);

  // Load preview when selection changes
  useEffect(() => {
    if (!selectedPreview || !directoryHandle) {
      setPreviewCv(null);
      return;
    }
    readCvFile(directoryHandle, selectedPreview)
      .then(setPreviewCv)
      .catch(() => setPreviewCv(null));
  }, [selectedPreview, directoryHandle]);

  const handleClick = (filename: string) => {
    setSelectedPreview(selectedPreview === filename ? null : filename);
  };

  const openEditor = (filename: string) => {
    navigate(`/editor/${encodeURIComponent(filename)}`);
  };

  if (!directoryHandle) return null;

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="dashboard-header">
        <div className="dashboard-header-left">
          <h1 className="dashboard-title">Mes CV</h1>
          <span className="dashboard-count">
            {cvFiles.length} fichier{cvFiles.length > 1 ? 's' : ''}
          </span>
        </div>
        <div className="dashboard-header-right">
          <button className="dashboard-btn dashboard-btn--refresh" onClick={refreshFiles}>
            ↻ Actualiser
          </button>
          <button
            className="dashboard-btn dashboard-btn--change"
            onClick={() => {
              useCvStore.getState().setDirectoryHandle(null);
              navigate('/');
            }}
          >
            Changer de dossier
          </button>
        </div>
      </header>

      {/* Content */}
      {loading ? (
        <div className="dashboard-loading">
          <div className="dashboard-spinner" />
          <p>Chargement des fichiers…</p>
        </div>
      ) : cvFiles.length === 0 ? (
        <div className="dashboard-empty">
          <p>Aucun CV trouvé dans ce dossier.</p>
        </div>
      ) : (
        <div className="dashboard-grid">
          {cvFiles.map((entry) => (
            <div
              key={entry.name}
              className={`cv-card ${selectedPreview === entry.name ? 'cv-card--selected' : ''}`}
            >
              <div className="cv-card-icon">
                <svg viewBox="0 0 40 48" fill="none" className="w-10 h-12">
                  <rect x="2" y="2" width="36" height="44" rx="3" stroke="currentColor" strokeWidth="2" />
                  <line x1="10" y1="14" x2="30" y2="14" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
                  <line x1="10" y1="20" x2="28" y2="20" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
                  <line x1="10" y1="26" x2="24" y2="26" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
                  <line x1="10" y1="32" x2="20" y2="32" stroke="currentColor" strokeWidth="1.5" opacity="0.2" />
                </svg>
              </div>
              <div className="cv-card-info">
                <h3 className="cv-card-name">{entry.name.replace('.json', '')}</h3>
                <div className="cv-card-actions">
                  <button
                    type="button"
                    className="dashboard-btn dashboard-btn--refresh"
                    aria-pressed={selectedPreview === entry.name}
                    onClick={() => handleClick(entry.name)}
                  >
                    Aperçu
                  </button>
                  <button type="button" className="dashboard-btn dashboard-btn--change" onClick={() => openEditor(entry.name)}>
                    Modifier
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview panel */}
      <CvPreview
        cv={previewCv}
        filename={selectedPreview}
        onClose={() => setSelectedPreview(null)}
        onOpenEditor={openEditor}
      />
    </div>
  );
}

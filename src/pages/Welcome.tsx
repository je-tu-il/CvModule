import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCvStore } from '../store/useCvStore';
import {
  pickProjectDirectory,
  initProjectStructure,
} from '../services/fileSystem';

export default function Welcome() {
  const navigate = useNavigate();
  const setDirectoryHandle = useCvStore((s) => s.setDirectoryHandle);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectFolder = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const handle = await pickProjectDirectory();
      await initProjectStructure(handle);
      setDirectoryHandle(handle);
      navigate('/dashboard');
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError(null); // User cancelled — not an error
      } else {
        const errorMsg = err instanceof Error ? err.message : String(err);
        setError(
          `Impossible d'accéder au dossier. (${errorMsg}) Vérifiez les permissions et réessayez. (Sur Brave, l'API File System peut être bloquée par défaut).`
        );
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, setDirectoryHandle]);

  return (
    <div className="welcome-page">
      {/* Animated background orbs */}
      <div className="welcome-orb welcome-orb--1" />
      <div className="welcome-orb welcome-orb--2" />
      <div className="welcome-orb welcome-orb--3" />

      <div className="welcome-card">
        <div className="welcome-icon">
          <svg
            viewBox="0 0 48 48"
            width="64"
            height="64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-16 h-16"
          >
            <rect
              x="6"
              y="4"
              width="36"
              height="40"
              rx="4"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
            />
            <circle cx="18" cy="16" r="5" stroke="currentColor" strokeWidth="2" fill="none" />
            <line x1="12" y1="28" x2="36" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="33" x2="30" y2="33" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="38" x2="24" y2="38" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <h1 className="welcome-title">CV Module</h1>
        <p className="welcome-subtitle">
          Éditeur de CV modulaire avec drag &amp; drop.
          <br />
          Sélectionnez un dossier pour stocker vos fichiers.
        </p>

        <button
          onClick={handleSelectFolder}
          disabled={loading}
          className="welcome-btn"
        >
          {loading ? (
            <span className="welcome-btn-loader" />
          ) : (
            <>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                <line x1="12" y1="11" x2="12" y2="17" />
                <line x1="9" y1="14" x2="15" y2="14" />
              </svg>
              Sélectionner le dossier de projet
            </>
          )}
        </button>

        {error && <p className="welcome-error">{error}</p>}

        <p className="welcome-hint">
          Fonctionne sur Chrome et Edge (File System Access API)
        </p>
      </div>
    </div>
  );
}

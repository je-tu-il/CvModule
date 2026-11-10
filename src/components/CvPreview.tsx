import type { CvDocument } from '../types/cv';

interface CvPreviewProps {
  cv: CvDocument | null;
  onClose: () => void;
  onOpenEditor: (filename: string) => void;
  filename: string | null;
}

function parseContent(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw);
  } catch {
    return { text: raw };
  }
}

export default function CvPreview({
  cv,
  onClose,
  onOpenEditor,
  filename,
}: CvPreviewProps) {
  if (!cv) return null;

  return (
    <div className="preview-overlay" onClick={onClose}>
      <div className="preview-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="preview-header">
          <h2 className="preview-title">{cv.name}</h2>
          <button className="preview-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Meta */}
        <div className="preview-meta">
          <span>Créé : {new Date(cv.createdAt).toLocaleDateString('fr-FR')}</span>
          <span>Modifié : {new Date(cv.updatedAt).toLocaleDateString('fr-FR')}</span>
          <span>{cv.blocks.length} bloc{cv.blocks.length > 1 ? 's' : ''}</span>
        </div>

        {/* Blocks preview */}
        <div className="preview-blocks">
          {cv.blocks.map((block) => {
            const data = parseContent(block.content);
            return (
              <div key={block.id} className={`preview-block preview-block--${block.type}`}>
                <div className="preview-block-badge">
                  {block.type}
                  {block.locked && ' 🔒'}
                </div>
                {block.type === 'header' && (
                  <>
                    <h3 className="preview-block-heading">{String(data.fullName ?? '')}</h3>
                    <p className="preview-block-sub">{String(data.title ?? '')}</p>
                  </>
                )}
                {block.type === 'experience' && (
                  <>
                    <h3 className="preview-block-heading">{String(data.role ?? '')}</h3>
                    <p className="preview-block-sub">
                      {String(data.company ?? '')} — {String(data.period ?? '')}
                    </p>
                  </>
                )}
                {block.type === 'formation' && (
                  <>
                    <h3 className="preview-block-heading">{String(data.degree ?? '')}</h3>
                    <p className="preview-block-sub">
                      {String(data.school ?? '')} — {String(data.period ?? '')}
                    </p>
                  </>
                )}
                {block.type === 'competence' && (
                  <div className="preview-block-skills">
                    {Array.isArray(data.skills) &&
                      data.skills.map((s: string, i: number) => (
                        <span key={i} className="preview-skill-tag">
                          {s}
                        </span>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action */}
        {filename && (
          <button
            className="preview-open-btn"
            onClick={() => onOpenEditor(filename)}
          >
            Ouvrir dans l'éditeur
          </button>
        )}
      </div>
    </div>
  );
}

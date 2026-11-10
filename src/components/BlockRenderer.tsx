import type { CvBlock } from '../types/cv';

interface BlockRendererProps {
  block: CvBlock;
  showBorders: boolean;
  onContentChange: (id: string, newContent: string) => void;
  onToggleLock: (id: string) => void;
}

function parseContent(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw);
  } catch {
    return { text: raw };
  }
}

export default function BlockRenderer({
  block,
  showBorders,
  onContentChange,
  onToggleLock,
}: BlockRendererProps) {
  const data = parseContent(block.content);

  const borderClass = showBorders
    ? 'border border-dashed border-gray-400'
    : '';

  const lockOverlay = block.locked ? 'block-locked' : '';

  return (
    <div className={`block-renderer ${borderClass} ${lockOverlay} block-type--${block.type}`}>
      {/* Lock toggle */}
      <button
        className="block-lock-btn"
        onClick={(e) => {
          e.stopPropagation();
          onToggleLock(block.id);
        }}
        title={block.locked ? 'Déverrouiller' : 'Verrouiller'}
      >
        {block.locked ? '🔒' : '🔓'}
      </button>

      {/* Type badge */}
      <span className="block-type-badge">{block.type}</span>

      {/* Content based on type */}
      {block.type === 'header' && <HeaderBlock data={data} />}
      {block.type === 'experience' && <ExperienceBlock data={data} />}
      {block.type === 'formation' && <FormationBlock data={data} />}
      {block.type === 'competence' && <CompetenceBlock data={data} />}

      {/* Inline edit (raw JSON) */}
      {!block.locked && (
        <details className="block-edit-details">
          <summary className="block-edit-summary">Éditer JSON</summary>
          <textarea
            className="block-edit-textarea"
            value={block.content}
            onChange={(e) => onContentChange(block.id, e.target.value)}
            rows={4}
          />
        </details>
      )}
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────

function HeaderBlock({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="block-header-content">
      <h2 className="block-header-name">{String(data.fullName ?? '')}</h2>
      <p className="block-header-title">{String(data.title ?? '')}</p>
      <div className="block-header-meta">
        {data.email ? <span>📧 {String(data.email)}</span> : null}
        {data.phone ? <span>📱 {String(data.phone)}</span> : null}
        {data.location ? <span>📍 {String(data.location)}</span> : null}
      </div>
    </div>
  );
}

function ExperienceBlock({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="block-exp-content">
      <div className="block-exp-header">
        <h3 className="block-exp-role">{String(data.role ?? '')}</h3>
        <span className="block-exp-period">{String(data.period ?? '')}</span>
      </div>
      <p className="block-exp-company">{String(data.company ?? '')}</p>
      <p className="block-exp-desc">{String(data.description ?? '')}</p>
    </div>
  );
}

function FormationBlock({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="block-form-content">
      <div className="block-form-header">
        <h3 className="block-form-degree">{String(data.degree ?? '')}</h3>
        <span className="block-form-period">{String(data.period ?? '')}</span>
      </div>
      <p className="block-form-school">{String(data.school ?? '')}</p>
    </div>
  );
}

function CompetenceBlock({ data }: { data: Record<string, unknown> }) {
  const skills = Array.isArray(data.skills) ? data.skills : [];
  return (
    <div className="block-comp-content">
      <h3 className="block-comp-title">Compétences</h3>
      <div className="block-comp-tags">
        {skills.map((skill: string, i: number) => (
          <span key={i} className="block-comp-tag">
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}

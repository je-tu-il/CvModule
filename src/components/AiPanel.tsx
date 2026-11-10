import { useState, useRef } from 'react';
import { handleAiUpdate } from '../services/aiService';
import type { CvBlock } from '../types/cv';

interface AiPanelProps {
  blocks: CvBlock[];
  onApply: (updatedBlocks: CvBlock[]) => void;
  visible: boolean;
  onClose: () => void;
}

export default function AiPanel({ blocks, onApply, visible, onClose }: AiPanelProps) {
  const [prompt, setPrompt] = useState('');
  const [log, setLog] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  if (!visible) return null;

  const handleSubmit = () => {
    if (!prompt.trim()) return;
    setProcessing(true);

    // Simulate async processing
    setTimeout(() => {
      const result = handleAiUpdate(prompt, blocks);
      setLog(result.log);
      onApply(result.updatedBlocks);
      setProcessing(false);
    }, 400);
  };

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <h3 className="ai-panel-title">
          <span className="ai-panel-icon">🤖</span>
          Assistant IA
        </h3>
        <button className="ai-panel-close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="ai-panel-body">
        <p className="ai-panel-hint">
          Décrivez les modifications souhaitées. Les blocs verrouillés ne seront
          pas modifiés.
        </p>

        <textarea
          ref={textareaRef}
          className="ai-panel-textarea"
          placeholder='Ex: "change title to Ingénieur DevOps" ou "add experience"'
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              handleSubmit();
            }
          }}
        />

        <button
          className="ai-panel-btn"
          onClick={handleSubmit}
          disabled={processing || !prompt.trim()}
        >
          {processing ? (
            <span className="ai-panel-loader" />
          ) : (
            'Appliquer'
          )}
        </button>

        {log && (
          <div className="ai-panel-log">
            <h4 className="ai-panel-log-title">Résultat :</h4>
            <pre className="ai-panel-log-content">{log}</pre>
          </div>
        )}

        <div className="ai-panel-commands">
          <h4 className="ai-panel-commands-title">Commandes disponibles :</h4>
          <ul className="ai-panel-commands-list">
            <li><code>change title to [titre]</code></li>
            <li><code>add experience</code></li>
            <li><code>add competence</code></li>
            <li><code>add formation</code></li>
            <li><code>delete block [id]</code></li>
            <li><code>lock/unlock [id]</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}

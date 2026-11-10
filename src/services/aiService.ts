import type { CvBlock } from '../types/cv';

/**
 * Simulated AI update function.
 * Parses a text prompt, respects `locked: true` blocks,
 * and returns an updated block array.
 */
export function handleAiUpdate(
  prompt: string,
  currentBlocks: CvBlock[]
): { updatedBlocks: CvBlock[]; log: string } {
  const lower = prompt.toLowerCase().trim();
  const logs: string[] = [];

  // Deep clone to avoid mutation
  let blocks: CvBlock[] = JSON.parse(JSON.stringify(currentBlocks));

  // ── Command: change title ─────────────────────────────────────────
  const changeTitleMatch = lower.match(
    /(?:change|set|update)\s+(?:the\s+)?title\s+(?:to\s+)?["']?(.+?)["']?$/i
  );
  if (changeTitleMatch) {
    const newTitle = changeTitleMatch[1];
    const header = blocks.find((b) => b.type === 'header');
    if (header) {
      if (header.locked) {
        logs.push(`⛔ Bloc header (${header.id.slice(0, 8)}) est verrouillé — modification ignorée.`);
      } else {
        try {
          const content = JSON.parse(header.content);
          content.title = newTitle;
          header.content = JSON.stringify(content);
          logs.push(`✅ Titre mis à jour : "${newTitle}"`);
        } catch {
          logs.push(`❌ Impossible de parser le contenu du bloc header.`);
        }
      }
    } else {
      logs.push(`❌ Aucun bloc header trouvé.`);
    }
    return { updatedBlocks: blocks, log: logs.join('\n') };
  }

  // ── Command: add experience ───────────────────────────────────────
  const addExpMatch = lower.match(
    /(?:add|ajouter)\s+(?:an?\s+)?experience/i
  );
  if (addExpMatch) {
    const newBlock: CvBlock = {
      id: crypto.randomUUID(),
      type: 'experience',
      content: JSON.stringify({
        company: 'Nouvelle Entreprise',
        role: 'Poste à définir',
        period: '2024 – Présent',
        description: 'Description de l\'expérience...',
      }),
      locked: false,
      grid: {
        x: 0,
        y: Math.max(0, ...blocks.map((b) => b.grid.y + b.grid.h)),
        w: 8,
        h: 4,
      },
    };
    blocks.push(newBlock);
    logs.push(`✅ Nouveau bloc experience ajouté (${newBlock.id.slice(0, 8)})`);
    return { updatedBlocks: blocks, log: logs.join('\n') };
  }

  // ── Command: add competence / skill ───────────────────────────────
  const addSkillMatch = lower.match(
    /(?:add|ajouter)\s+(?:a\s+)?(?:competence|skill)/i
  );
  if (addSkillMatch) {
    const newBlock: CvBlock = {
      id: crypto.randomUUID(),
      type: 'competence',
      content: JSON.stringify({ skills: ['Nouvelle compétence'] }),
      locked: false,
      grid: {
        x: 8,
        y: Math.max(0, ...blocks.map((b) => b.grid.y + b.grid.h)),
        w: 4,
        h: 3,
      },
    };
    blocks.push(newBlock);
    logs.push(`✅ Nouveau bloc compétence ajouté (${newBlock.id.slice(0, 8)})`);
    return { updatedBlocks: blocks, log: logs.join('\n') };
  }

  // ── Command: add formation ────────────────────────────────────────
  const addFormMatch = lower.match(
    /(?:add|ajouter)\s+(?:a\s+)?formation/i
  );
  if (addFormMatch) {
    const newBlock: CvBlock = {
      id: crypto.randomUUID(),
      type: 'formation',
      content: JSON.stringify({
        school: 'Établissement',
        degree: 'Diplôme',
        period: '2020 – 2022',
      }),
      locked: false,
      grid: {
        x: 0,
        y: Math.max(0, ...blocks.map((b) => b.grid.y + b.grid.h)),
        w: 12,
        h: 3,
      },
    };
    blocks.push(newBlock);
    logs.push(`✅ Nouveau bloc formation ajouté (${newBlock.id.slice(0, 8)})`);
    return { updatedBlocks: blocks, log: logs.join('\n') };
  }

  // ── Command: delete block ─────────────────────────────────────────
  const deleteMatch = lower.match(
    /(?:delete|remove|supprimer)\s+(?:block\s+)?([a-f0-9-]+)/i
  );
  if (deleteMatch) {
    const targetId = deleteMatch[1];
    const target = blocks.find((b) => b.id.startsWith(targetId));
    if (!target) {
      logs.push(`❌ Bloc "${targetId}" introuvable.`);
    } else if (target.locked) {
      logs.push(`⛔ Bloc ${target.id.slice(0, 8)} est verrouillé — suppression refusée.`);
    } else {
      blocks = blocks.filter((b) => b.id !== target.id);
      logs.push(`✅ Bloc ${target.id.slice(0, 8)} (${target.type}) supprimé.`);
    }
    return { updatedBlocks: blocks, log: logs.join('\n') };
  }

  // ── Command: lock / unlock block ──────────────────────────────────
  const lockMatch = lower.match(
    /(?:lock|unlock|verrouiller|déverrouiller)\s+(?:block\s+)?([a-f0-9-]+)/i
  );
  if (lockMatch) {
    const targetId = lockMatch[1];
    const target = blocks.find((b) => b.id.startsWith(targetId));
    if (!target) {
      logs.push(`❌ Bloc "${targetId}" introuvable.`);
    } else {
      target.locked = !target.locked;
      logs.push(
        `✅ Bloc ${target.id.slice(0, 8)} (${target.type}) ${target.locked ? 'verrouillé 🔒' : 'déverrouillé 🔓'}`
      );
    }
    return { updatedBlocks: blocks, log: logs.join('\n') };
  }

  // ── Unrecognized command ──────────────────────────────────────────
  logs.push(
    `⚠️ Commande non reconnue. Commandes disponibles :\n` +
      `  • "change title to [titre]"\n` +
      `  • "add experience"\n` +
      `  • "add competence"\n` +
      `  • "add formation"\n` +
      `  • "delete block [id]"\n` +
      `  • "lock/unlock [id]"`
  );

  return { updatedBlocks: blocks, log: logs.join('\n') };
}

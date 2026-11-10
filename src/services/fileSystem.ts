import type { CvDocument, CvFileEntry } from '../types/cv';

// ─── Directory Picker ────────────────────────────────────────────────
export async function pickProjectDirectory(): Promise<FileSystemDirectoryHandle> {
  const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
  return handle;
}

// ─── Navigate to sub-directory (create if needed) ────────────────────
async function getSubDir(
  root: FileSystemDirectoryHandle,
  path: string[]
): Promise<FileSystemDirectoryHandle> {
  let current = root;
  for (const segment of path) {
    current = await current.getDirectoryHandle(segment, { create: true });
  }
  return current;
}

// ─── Init project structure ──────────────────────────────────────────
export async function initProjectStructure(
  root: FileSystemDirectoryHandle
): Promise<void> {
  const cvsDir = await getSubDir(root, ['data', 'cvs']);
  await getSubDir(root, ['data', 'archives']);

  // Create default_cv.json if it doesn't exist yet
  let hasDefault = false;
  for await (const [name] of cvsDir.entries()) {
    if (name === 'default_cv.json') {
      hasDefault = true;
      break;
    }
  }

  if (!hasDefault) {
    const defaultCv: CvDocument = {
      id: crypto.randomUUID(),
      name: 'Mon CV',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: crypto.randomUUID(),
          type: 'header',
          content: JSON.stringify({
            fullName: 'Jean Dupont',
            title: 'Développeur Full Stack',
            email: 'jean.dupont@email.com',
            phone: '+33 6 12 34 56 78',
            location: 'Paris, France',
          }),
          locked: false,
          grid: { x: 0, y: 0, w: 12, h: 3 },
        },
        {
          id: crypto.randomUUID(),
          type: 'experience',
          content: JSON.stringify({
            company: 'Tech Corp',
            role: 'Développeur Senior',
            period: '2021 – Présent',
            description:
              'Développement d\'applications web modernes avec React et TypeScript.',
          }),
          locked: false,
          grid: { x: 0, y: 3, w: 8, h: 4 },
        },
        {
          id: crypto.randomUUID(),
          type: 'competence',
          content: JSON.stringify({
            skills: [
              'React',
              'TypeScript',
              'Node.js',
              'Python',
              'Docker',
              'PostgreSQL',
            ],
          }),
          locked: false,
          grid: { x: 8, y: 3, w: 4, h: 4 },
        },
        {
          id: crypto.randomUUID(),
          type: 'formation',
          content: JSON.stringify({
            school: 'Université Paris-Saclay',
            degree: 'Master Informatique',
            period: '2017 – 2019',
          }),
          locked: false,
          grid: { x: 0, y: 7, w: 12, h: 3 },
        },
      ],
    };

    await writeJsonFile(cvsDir, 'default_cv.json', defaultCv);
  }
}

// ─── List CV files ───────────────────────────────────────────────────
export async function listCvFiles(
  root: FileSystemDirectoryHandle
): Promise<CvFileEntry[]> {
  const cvsDir = await getSubDir(root, ['data', 'cvs']);
  const entries: CvFileEntry[] = [];

  for await (const [name, handle] of cvsDir.entries()) {
    if (name.endsWith('.json') && handle.kind === 'file') {
      entries.push({ name, handle: handle as FileSystemFileHandle });
    }
  }

  return entries.sort((a, b) => a.name.localeCompare(b.name));
}

// ─── Read a CV file ──────────────────────────────────────────────────
export async function readCvFile(
  root: FileSystemDirectoryHandle,
  filename: string
): Promise<CvDocument> {
  const cvsDir = await getSubDir(root, ['data', 'cvs']);
  const fileHandle = await cvsDir.getFileHandle(filename);
  const file = await fileHandle.getFile();
  const text = await file.text();
  return JSON.parse(text) as CvDocument;
}

// ─── Write JSON to a file handle ─────────────────────────────────────
async function writeJsonFile(
  dir: FileSystemDirectoryHandle,
  filename: string,
  data: unknown
): Promise<void> {
  const fileHandle = await dir.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(JSON.stringify(data, null, 2));
  await writable.close();
}

// ─── Archive current file before overwrite ───────────────────────────
function buildArchiveName(filename: string): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  const base = filename.replace(/\.json$/, '');
  return `${base}_${timestamp}.json`;
}

export async function saveCvFile(
  root: FileSystemDirectoryHandle,
  filename: string,
  data: CvDocument
): Promise<void> {
  const cvsDir = await getSubDir(root, ['data', 'cvs']);
  const archivesDir = await getSubDir(root, ['data', 'archives']);

  // Archive existing version (if exists)
  try {
    const existingHandle = await cvsDir.getFileHandle(filename);
    const existingFile = await existingHandle.getFile();
    const existingText = await existingFile.text();

    const archiveName = buildArchiveName(filename);
    await writeJsonFile(archivesDir, archiveName, JSON.parse(existingText));
  } catch {
    // File doesn't exist yet — no archive needed
  }

  // Write new version
  data.updatedAt = new Date().toISOString();
  await writeJsonFile(cvsDir, filename, data);
}

// ─── Save As (new filename, no archive) ──────────────────────────────
export async function saveAsCvFile(
  root: FileSystemDirectoryHandle,
  newFilename: string,
  data: CvDocument
): Promise<void> {
  const cvsDir = await getSubDir(root, ['data', 'cvs']);
  data.updatedAt = new Date().toISOString();
  data.id = crypto.randomUUID();
  await writeJsonFile(cvsDir, newFilename, data);
}

// ─── Delete a CV file ────────────────────────────────────────────────
export async function deleteCvFile(
  root: FileSystemDirectoryHandle,
  filename: string
): Promise<void> {
  const cvsDir = await getSubDir(root, ['data', 'cvs']);
  await cvsDir.removeEntry(filename);
}

export interface CvBlock {
  id: string;
  type: 'header' | 'experience' | 'formation' | 'competence';
  content: string;
  locked: boolean;
  grid: { x: number; y: number; w: number; h: number };
}

export interface CvDocument {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  blocks: CvBlock[];
}

export interface CvFileEntry {
  name: string;
  handle: FileSystemFileHandle;
}

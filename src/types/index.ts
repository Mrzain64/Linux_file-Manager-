export interface FileSystemNode {
  id: string;
  name: string;
  type: 'file' | 'directory';
  permissions: string;
  owner: string;
  group: string;
  size: number;
  modified: Date;
  children: FileSystemNode[];
  content?: string;
  parentId: string | null;
}

export interface CommandEntry {
  id: string;
  command: string;
  output: string[];
  timestamp: Date;
  type: 'command' | 'output' | 'error' | 'success' | 'info';
}

export interface TerminalState {
  history: CommandEntry[];
  currentPath: string[];
  selectedFile: FileSystemNode | null;
  isProcessing: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  icon: string;
  items: MenuItem[];
}

export interface MenuItem {
  id: string;
  label: string;
  command: string;
  shortcut: string;
  description: string;
  category: 'file' | 'directory' | 'info' | 'navigation' | 'system';
}

export type FileOperation = 
  | 'createFile'
  | 'deleteFile'
  | 'createDirectory'
  | 'removeDirectory'
  | 'listFiles'
  | 'showFileInfo'
  | 'changeDirectory'
  | 'goHome'
  | 'goParent';

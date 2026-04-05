import { create } from 'zustand';
import { FileSystemNode, CommandEntry } from '../types';

interface FileStore {
  fileSystem: FileSystemNode;
  currentPath: string[];
  history: CommandEntry[];
  selectedFile: FileSystemNode | null;
  isProcessing: boolean;
  
  // Actions
  executeCommand: (command: string, output: string[]) => void;
  navigateTo: (path: string[]) => void;
  navigateToParent: () => void;
  navigateToHome: () => void;
  selectFile: (file: FileSystemNode | null) => void;
  createFile: (name: string) => { success: boolean; message: string };
  createDirectory: (name: string) => { success: boolean; message: string };
  deleteFile: (name: string) => { success: boolean; message: string };
  removeDirectory: (name: string) => { success: boolean; message: string };
  getCurrentDirectory: () => FileSystemNode;
  getNodeAtPath: (path: string[]) => FileSystemNode;
  getPathString: () => string;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const createInitialFileSystem = (): FileSystemNode => {
  const root: FileSystemNode = {
    id: 'root',
    name: '/',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'root',
    group: 'root',
    size: 4096,
    modified: new Date('2024-01-15'),
    parentId: null,
    children: []
  };

  const home: FileSystemNode = {
    id: 'home',
    name: 'home',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'root',
    group: 'root',
    size: 4096,
    modified: new Date('2024-02-10'),
    parentId: 'root',
    children: []
  };

  const user: FileSystemNode = {
    id: 'user',
    name: 'user',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'user',
    group: 'user',
    size: 4096,
    modified: new Date('2024-03-01'),
    parentId: 'home',
    children: []
  };

  const documents: FileSystemNode = {
    id: 'documents',
    name: 'documents',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'user',
    group: 'user',
    size: 4096,
    modified: new Date('2024-03-05'),
    parentId: 'user',
    children: [
      {
        id: 'readme',
        name: 'readme.txt',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'user',
        group: 'user',
        size: 1024,
        modified: new Date('2024-03-05'),
        parentId: 'documents',
        children: [],
        content: 'Welcome to the File Management System!'
      },
      {
        id: 'notes',
        name: 'notes.md',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'user',
        group: 'user',
        size: 2048,
        modified: new Date('2024-03-06'),
        parentId: 'documents',
        children: [],
        content: '# Notes\n- Learn Linux commands\n- Practice file management'
      }
    ]
  };

  const downloads: FileSystemNode = {
    id: 'downloads',
    name: 'downloads',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'user',
    group: 'user',
    size: 4096,
    modified: new Date('2024-03-10'),
    parentId: 'user',
    children: [
      {
        id: 'archive',
        name: 'archive.zip',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'user',
        group: 'user',
        size: 10485760,
        modified: new Date('2024-03-08'),
        parentId: 'downloads',
        children: []
      }
    ]
  };

  const projects: FileSystemNode = {
    id: 'projects',
    name: 'projects',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'user',
    group: 'user',
    size: 4096,
    modified: new Date('2024-03-12'),
    parentId: 'user',
    children: [
      {
        id: 'main',
        name: 'main.c',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'user',
        group: 'user',
        size: 3456,
        modified: new Date('2024-03-12'),
        parentId: 'projects',
        children: [],
        content: '#include <stdio.h>\n\nint main() {\n    printf("Hello, Linux!");\n    return 0;\n}'
      },
      {
        id: 'makefile',
        name: 'Makefile',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'user',
        group: 'user',
        size: 256,
        modified: new Date('2024-03-11'),
        parentId: 'projects',
        children: []
      }
    ]
  };

  const etc: FileSystemNode = {
    id: 'etc',
    name: 'etc',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'root',
    group: 'root',
    size: 4096,
    modified: new Date('2024-01-01'),
    parentId: 'root',
    children: [
      {
        id: 'passwd',
        name: 'passwd',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'root',
        group: 'root',
        size: 1820,
        modified: new Date('2024-01-01'),
        parentId: 'etc',
        children: []
      },
      {
        id: 'fstab',
        name: 'fstab',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'root',
        group: 'root',
        size: 512,
        modified: new Date('2024-01-01'),
        parentId: 'etc',
        children: []
      }
    ]
  };

  const varDir: FileSystemNode = {
    id: 'var',
    name: 'var',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'root',
    group: 'root',
    size: 4096,
    modified: new Date('2024-02-01'),
    parentId: 'root',
    children: [
      {
        id: 'log',
        name: 'log',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        group: 'syslog',
        size: 4096,
        modified: new Date('2024-03-15'),
        parentId: 'var',
        children: [
          {
            id: 'syslog',
            name: 'syslog',
            type: 'file',
            permissions: '-rw-r-----',
            owner: 'root',
            group: 'syslog',
            size: 157286,
            modified: new Date('2024-03-15'),
            parentId: 'var',
            children: []
          }
        ]
      }
    ]
  };

  const tmp: FileSystemNode = {
    id: 'tmp',
    name: 'tmp',
    type: 'directory',
    permissions: 'drwxrwxrwt',
    owner: 'root',
    group: 'root',
    size: 4096,
    modified: new Date('2024-03-15'),
    parentId: 'root',
    children: []
  };

  user.children = [documents, downloads, projects];
  home.children = [user];
  root.children = [home, etc, varDir, tmp];

  return root;
};

export const useFileStore = create<FileStore>((set, get) => ({
  fileSystem: createInitialFileSystem(),
  currentPath: ['root'],
  history: [],
  selectedFile: null,
  isProcessing: false,

  executeCommand: (command: string, output: string[]) => {
    const entry: CommandEntry = {
      id: generateId(),
      command,
      output,
      timestamp: new Date(),
      type: output.some(o => o.startsWith('Error') || o.startsWith('error')) ? 'error' : 'success'
    };
    set(state => ({ history: [...state.history, entry] }));
  },

  navigateTo: (path: string[]) => {
    set({ currentPath: path, selectedFile: null });
  },

  navigateToParent: () => {
    const { currentPath } = get();
    if (currentPath.length > 1) {
      set({ currentPath: currentPath.slice(0, -1), selectedFile: null });
    }
  },

  navigateToHome: () => {
    set({ currentPath: ['root', 'home', 'user'], selectedFile: null });
  },

  selectFile: (file: FileSystemNode | null) => {
    set({ selectedFile: file });
  },

  getCurrentDirectory: () => {
    const { currentPath, fileSystem } = get();
    let node: FileSystemNode = fileSystem;
    for (const id of currentPath) {
      const child = node.children.find(c => c.id === id);
      if (child) node = child;
    }
    return node;
  },

  getNodeAtPath: (path: string[]) => {
    const { fileSystem } = get();
    let node: FileSystemNode = fileSystem;
    for (const id of path) {
      const child = node.children.find(c => c.id === id);
      if (child) node = child;
    }
    return node;
  },

  getPathString: () => {
    const { fileSystem, getNodeAtPath } = get();
    const names = ['root'].map(id => {
      const node = id === 'root' ? fileSystem : getNodeAtPath([id]);
      return node?.name || '';
    });
    return '/' + names.filter(n => n !== '/').join('/');
  },

  createFile: (name: string) => {
    const { getCurrentDirectory } = get();
    const dir = getCurrentDirectory();
    
    if (dir.children.some(c => c.name === name)) {
      return { success: false, message: `Error: File '${name}' already exists` };
    }

    const newFile: FileSystemNode = {
      id: generateId(),
      name,
      type: 'file',
      permissions: '-rw-r--r--',
      owner: 'user',
      group: 'user',
      size: 0,
      modified: new Date(),
      parentId: dir.id,
      children: []
    };

    const updateNode = (node: FileSystemNode): FileSystemNode => {
      if (node.id === dir.id) {
        return { ...node, children: [...node.children, newFile], modified: new Date() };
      }
      return { ...node, children: node.children.map(updateNode) };
    };

    set(state => ({ fileSystem: updateNode(state.fileSystem) }));
    return { success: true, message: `File '${name}' created successfully` };
  },

  createDirectory: (name: string) => {
    const { getCurrentDirectory } = get();
    const dir = getCurrentDirectory();
    
    if (dir.children.some(c => c.name === name)) {
      return { success: false, message: `Error: Directory '${name}' already exists` };
    }

    const newDir: FileSystemNode = {
      id: generateId(),
      name,
      type: 'directory',
      permissions: 'drwxr-xr-x',
      owner: 'user',
      group: 'user',
      size: 4096,
      modified: new Date(),
      parentId: dir.id,
      children: []
    };

    const updateNode = (node: FileSystemNode): FileSystemNode => {
      if (node.id === dir.id) {
        return { ...node, children: [...node.children, newDir], modified: new Date() };
      }
      return { ...node, children: node.children.map(updateNode) };
    };

    set(state => ({ fileSystem: updateNode(state.fileSystem) }));
    return { success: true, message: `Directory '${name}' created successfully` };
  },

  deleteFile: (name: string) => {
    const { getCurrentDirectory } = get();
    const dir = getCurrentDirectory();
    const fileIndex = dir.children.findIndex(c => c.name === name && c.type === 'file');
    
    if (fileIndex === -1) {
      return { success: false, message: `Error: File '${name}' not found` };
    }

    const updateNode = (node: FileSystemNode): FileSystemNode => {
      if (node.id === dir.id) {
        return { ...node, children: node.children.filter((_, i) => i !== fileIndex), modified: new Date() };
      }
      return { ...node, children: node.children.map(updateNode) };
    };

    set(state => ({ fileSystem: updateNode(state.fileSystem), selectedFile: null }));
    return { success: true, message: `File '${name}' deleted successfully` };
  },

  removeDirectory: (name: string) => {
    const { getCurrentDirectory } = get();
    const dir = getCurrentDirectory();
    const dirIndex = dir.children.findIndex(c => c.name === name && c.type === 'directory');
    
    if (dirIndex === -1) {
      return { success: false, message: `Error: Directory '${name}' not found` };
    }

    const targetDir = dir.children[dirIndex];
    if (targetDir.children.length > 0) {
      return { success: false, message: `Error: Directory '${name}' is not empty` };
    }

    const updateNode = (node: FileSystemNode): FileSystemNode => {
      if (node.id === dir.id) {
        return { ...node, children: node.children.filter((_, i) => i !== dirIndex), modified: new Date() };
      }
      return { ...node, children: node.children.map(updateNode) };
    };

    set(state => ({ fileSystem: updateNode(state.fileSystem) }));
    return { success: true, message: `Directory '${name}' removed successfully` };
  }
}));

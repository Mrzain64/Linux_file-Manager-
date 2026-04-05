import React from 'react';
import { useFileStore } from '../store/fileStore';
import { getFileIcon, formatFileSize } from '../utils/fileOperations';
import { FileSystemNode } from '../types';

interface FileExplorerProps {
  onFileSelect: (file: FileSystemNode) => void;
  onDirectoryClick: (dir: FileSystemNode) => void;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({ onFileSelect, onDirectoryClick }) => {
  const { getCurrentDirectory, currentPath, selectFile, selectedFile, fileSystem, navigateTo } = useFileStore();
  const currentDir = getCurrentDirectory();

  const handleItemClick = (item: FileSystemNode) => {
    selectFile(item);
    onFileSelect(item);
  };

  const handleItemDoubleClick = (item: FileSystemNode) => {
    if (item.type === 'directory') {
      onDirectoryClick(item);
    }
  };

  const handleBreadcrumbClick = (index: number) => {
    const newPath = currentPath.slice(0, index + 1);
    navigateTo(newPath);
  };

  const getNodeById = (id: string): FileSystemNode => {
    if (id === 'root') return fileSystem;
    const findNode = (node: FileSystemNode): FileSystemNode | null => {
      if (node.id === id) return node;
      for (const child of node.children) {
        const found = findNode(child);
        if (found) return found;
      }
      return null;
    };
    return findNode(fileSystem) || fileSystem;
  };

  return (
    <div className="w-72 bg-[#161b22] rounded-lg border border-green-900/30 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-[#0d1117] px-4 py-3 border-b border-green-900/30">
        <h2 className="text-green-400 font-mono text-sm font-bold flex items-center gap-2">
          <span className="text-lg">🗂️</span>
          File Explorer
        </h2>
      </div>

      {/* Breadcrumb */}
      <div className="px-3 py-2 bg-[#0d1117] border-b border-green-900/30 flex items-center gap-1 text-xs overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => navigateTo(['root'])}
          className="text-gray-400 hover:text-green-400 transition-colors"
        >
          🏠
        </button>
        {currentPath.map((id, index) => {
          const node = getNodeById(id);
          return (
            <React.Fragment key={id}>
              <span className="text-gray-600">/</span>
              <button
                onClick={() => handleBreadcrumbClick(index)}
                className={`hover:text-green-400 transition-colors ${
                  index === currentPath.length - 1 ? 'text-green-400 font-medium' : 'text-gray-400'
                }`}
              >
                {node.name}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto p-2">
        {currentPath.length > 1 && (
          <button
            onClick={() => useFileStore.getState().navigateToParent()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-all mb-1"
          >
            <span className="text-gray-500">📁</span>
            <span className="text-sm">..</span>
            <span className="text-xs text-gray-600 ml-auto">Parent</span>
          </button>
        )}

        {currentDir.children.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-500">
            <span className="text-4xl mb-2">📭</span>
            <span className="text-sm">Empty directory</span>
          </div>
        ) : (
          <>
            {/* Directories first */}
            {currentDir.children
              .filter(item => item.type === 'directory')
              .sort((a, b) => a.name.localeCompare(b.name))
              .map(item => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  onDoubleClick={() => handleItemDoubleClick(item)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all mb-1 ${
                    selectedFile?.id === item.id
                      ? 'bg-cyan-500/20 border border-cyan-500/50'
                      : 'hover:bg-gray-800'
                  }`}
                >
                  <span className="text-cyan-400">{getFileIcon(item)}</span>
                  <div className="flex-1 text-left overflow-hidden">
                    <div className="text-sm text-gray-200 truncate">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.children.length} items</div>
                  </div>
                </button>
              ))}

            {/* Files */}
            {currentDir.children
              .filter(item => item.type === 'file')
              .sort((a, b) => a.name.localeCompare(b.name))
              .map(item => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  onDoubleClick={() => onFileSelect(item)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all mb-1 ${
                    selectedFile?.id === item.id
                      ? 'bg-blue-500/20 border border-blue-500/50'
                      : 'hover:bg-gray-800'
                  }`}
                >
                  <span className="text-blue-400">{getFileIcon(item)}</span>
                  <div className="flex-1 text-left overflow-hidden">
                    <div className="text-sm text-gray-200 truncate">{item.name}</div>
                    <div className="text-xs text-gray-500">{formatFileSize(item.size)}</div>
                  </div>
                </button>
              ))}
          </>
        )}
      </div>

      {/* Footer Stats */}
      <div className="px-3 py-2 bg-[#0d1117] border-t border-green-900/30 text-xs text-gray-500 flex justify-between">
        <span>{currentDir.children.filter(c => c.type === 'directory').length} dirs</span>
        <span>{currentDir.children.filter(c => c.type === 'file').length} files</span>
      </div>
    </div>
  );
};

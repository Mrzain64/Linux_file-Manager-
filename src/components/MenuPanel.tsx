import React, { useState } from 'react';
import { useFileStore } from '../store/fileStore';

interface MenuPanelProps {
  onCommandExecute: (command: string) => void;
}

interface MenuItemData {
  id: string;
  label: string;
  icon: string;
  command?: string;
  description: string;
  shortcut?: string;
  action?: () => void;
}

interface MenuCategoryData {
  id: string;
  name: string;
  icon: string;
  items: MenuItemData[];
}

export const MenuPanel: React.FC<MenuPanelProps> = ({ onCommandExecute }) => {
  const { selectedFile, selectFile } = useFileStore();
  const [activeCategory, setActiveCategory] = useState<string>('file');
  const [inputModal, setInputModal] = useState<{ show: boolean; type: 'file' | 'directory'; prompt: string }>({
    show: false,
    type: 'file',
    prompt: ''
  });
  const [nameInput, setNameInput] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; name: string; type: 'file' | 'directory' }>({
    show: false,
    name: '',
    type: 'file'
  });

  const categories: MenuCategoryData[] = [
    {
      id: 'file',
      name: 'File Operations',
      icon: '📄',
      items: [
        { id: 'touch', label: 'Create File', icon: '✨', command: 'touch ', description: 'Create a new empty file', shortcut: 'Ctrl+N' },
        { id: 'rm', label: 'Delete File', icon: '🗑️', description: 'Delete a selected file', shortcut: 'Del', action: () => selectedFile && selectedFile.type === 'file' && setDeleteConfirm({ show: true, name: selectedFile.name, type: 'file' }) },
        { id: 'cat', label: 'View File', icon: '📖', command: 'cat ', description: 'Display file contents', shortcut: 'F3' },
      ]
    },
    {
      id: 'directory',
      name: 'Directory Operations',
      icon: '📁',
      items: [
        { id: 'mkdir', label: 'Create Directory', icon: '📂', command: 'mkdir ', description: 'Create a new directory', shortcut: 'Ctrl+D' },
        { id: 'rmdir', label: 'Remove Directory', icon: '🚮', description: 'Remove an empty directory', shortcut: 'Shift+Del', action: () => selectedFile && selectedFile.type === 'directory' && setDeleteConfirm({ show: true, name: selectedFile.name, type: 'directory' }) },
        { id: 'ls', label: 'List Contents', icon: '📋', command: 'ls', description: 'List all files and folders', shortcut: 'Ctrl+L' },
      ]
    },
    {
      id: 'navigation',
      name: 'Navigation',
      icon: '🧭',
      items: [
        { id: 'cd', label: 'Change Directory', icon: '➡️', description: 'Navigate to a directory', shortcut: 'Enter', action: () => selectedFile && selectedFile.type === 'directory' && onCommandExecute(`cd ${selectedFile.name}`) },
        { id: 'parent', label: 'Go to Parent', icon: '⬆️', command: 'cd ..', description: 'Go to parent directory', shortcut: 'Backspace' },
        { id: 'home', label: 'Go to Home', icon: '🏠', command: 'cd ~', description: 'Return to home directory', shortcut: 'Home' },
        { id: 'pwd', label: 'Show Path', icon: '📍', command: 'pwd', description: 'Print working directory', shortcut: 'Ctrl+P' },
      ]
    },
    {
      id: 'info',
      name: 'Information',
      icon: 'ℹ️',
      items: [
        { id: 'stat', label: 'File Stats', icon: '📊', command: 'stat ', description: 'Show detailed file information', shortcut: 'F4' },
        { id: 'ls-la', label: 'Long Listing', icon: '📜', command: 'ls -l', description: 'List with details', shortcut: 'Ctrl+H' },
      ]
    },
    {
      id: 'system',
      name: 'System',
      icon: '⚙️',
      items: [
        { id: 'help', label: 'Help', icon: '❓', command: 'help', description: 'Show all available commands', shortcut: 'F1' },
        { id: 'clear', label: 'Clear Terminal', icon: '🧹', command: 'clear', description: 'Clear the terminal screen', shortcut: 'Ctrl+K' },
        { id: 'whoami', label: 'Who Am I', icon: '👤', command: 'whoami', description: 'Show current user', shortcut: 'Ctrl+U' },
        { id: 'date', label: 'Current Date', icon: '📅', command: 'date', description: 'Show current date and time', shortcut: 'Ctrl+T' },
      ]
    }
  ];

  const handleItemClick = (item: MenuItemData) => {
    if (item.command) {
      if (item.command === 'touch ' || item.command === 'mkdir ') {
        setInputModal({ show: true, type: item.command === 'touch ' ? 'file' : 'directory', prompt: item.command });
        setNameInput('');
      } else if (item.id === 'rm' && selectedFile?.type === 'file') {
        setDeleteConfirm({ show: true, name: selectedFile.name, type: 'file' });
      } else if (item.id === 'rmdir' && selectedFile?.type === 'directory') {
        setDeleteConfirm({ show: true, name: selectedFile.name, type: 'directory' });
      } else if (item.id === 'stat' && selectedFile) {
        onCommandExecute(`stat ${selectedFile.name}`);
      } else if (item.id === 'cat' && selectedFile?.type === 'file') {
        onCommandExecute(`cat ${selectedFile.name}`);
      } else {
        onCommandExecute(item.command);
      }
    } else if (item.action) {
      item.action();
    }
  };

  const handleInputSubmit = () => {
    if (nameInput.trim()) {
      onCommandExecute(inputModal.prompt + nameInput.trim());
    }
    setInputModal({ show: false, type: 'file', prompt: '' });
    setNameInput('');
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirm.type === 'file') {
      onCommandExecute(`rm ${deleteConfirm.name}`);
    } else {
      onCommandExecute(`rmdir ${deleteConfirm.name}`);
    }
    selectFile(null);
    setDeleteConfirm({ show: false, name: '', type: 'file' });
  };

  return (
    <div className="w-80 bg-[#161b22] rounded-lg border border-green-900/30 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-[#0d1117] px-4 py-3 border-b border-green-900/30">
        <h2 className="text-green-400 font-mono text-sm font-bold flex items-center gap-2">
          <span className="text-lg">🎛️</span>
          Operations Panel
        </h2>
        <p className="text-gray-500 text-xs mt-1">Select an operation to execute</p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1 p-2 bg-[#0d1117] border-b border-green-900/30">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
              activeCategory === cat.id
                ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
            }`}
          >
            <span className="mr-1">{cat.icon}</span>
            <span className="hidden sm:inline">{cat.name.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Menu Items */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {categories.find(c => c.id === activeCategory)?.items.map(item => {
          const isDisabled = (item.id === 'rm' || item.id === 'cat') && !selectedFile;
          const isDisabledDir = (item.id === 'cd' || item.id === 'rmdir') && (!selectedFile || selectedFile.type !== 'directory');
          
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item)}
              disabled={isDisabled || isDisabledDir}
              className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-200 group ${
                isDisabled || isDisabledDir
                  ? 'opacity-40 cursor-not-allowed bg-gray-800/30'
                  : 'hover:bg-gray-800 hover:translate-x-1'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg opacity-60 group-hover:opacity-100">{item.icon}</span>
                  <span className={`text-sm ${isDisabled || isDisabledDir ? 'text-gray-500' : 'text-gray-200'}`}>
                    {item.label}
                  </span>
                </div>
                {item.shortcut && (
                  <kbd className="text-xs text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700">
                    {item.shortcut}
                  </kbd>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 ml-8">{item.description}</p>
            </button>
          );
        })}
      </div>

      {/* Selected File Info */}
      {selectedFile && (
        <div className="p-3 bg-[#0d1117] border-t border-green-900/30">
          <div className="text-xs text-gray-400 mb-1">Selected:</div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{selectedFile.type === 'directory' ? '📁' : '📄'}</span>
            <div>
              <div className="text-sm text-gray-200 font-mono">{selectedFile.name}</div>
              <div className="text-xs text-gray-500">{selectedFile.type} | {selectedFile.permissions}</div>
            </div>
          </div>
        </div>
      )}

      {/* Input Modal */}
      {inputModal.show && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#1a1e24] border border-green-500/50 rounded-lg p-4 w-80 shadow-2xl">
            <h3 className="text-green-400 font-mono text-sm mb-3 flex items-center gap-2">
              <span>{inputModal.type === 'file' ? '✨' : '📂'}</span>
              Create New {inputModal.type === 'file' ? 'File' : 'Directory'}
            </h3>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleInputSubmit()}
              placeholder={inputModal.type === 'file' ? 'filename.txt' : 'directory_name'}
              className="w-full bg-[#0d1117] border border-green-900/50 rounded px-3 py-2 text-gray-200 font-mono text-sm outline-none focus:border-green-500"
              autoFocus
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleInputSubmit}
                className="flex-1 bg-green-500/20 text-green-400 border border-green-500/50 rounded px-3 py-1.5 text-sm hover:bg-green-500/30 transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => setInputModal({ show: false, type: 'file', prompt: '' })}
                className="flex-1 bg-gray-700/50 text-gray-300 border border-gray-600 rounded px-3 py-1.5 text-sm hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#1a1e24] border border-red-500/50 rounded-lg p-4 w-80 shadow-2xl">
            <h3 className="text-red-400 font-mono text-sm mb-3 flex items-center gap-2">
              <span>⚠️</span>
              Confirm Deletion
            </h3>
            <p className="text-gray-300 text-sm mb-3">
              Are you sure you want to delete <span className="font-mono text-red-400">{deleteConfirm.name}</span>?
            </p>
            <p className="text-gray-500 text-xs mb-3">
              {deleteConfirm.type === 'directory' ? 'Directory must be empty.' : ''} This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 bg-red-500/20 text-red-400 border border-red-500/50 rounded px-3 py-1.5 text-sm hover:bg-red-500/30 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm({ show: false, name: '', type: 'file' })}
                className="flex-1 bg-gray-700/50 text-gray-300 border border-gray-600 rounded px-3 py-1.5 text-sm hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Reference */}
      <div className="p-3 bg-[#0d1117] border-t border-green-900/30">
        <div className="text-xs text-gray-500 flex items-center gap-2">
          <span className="text-green-400">💡</span>
          Click items or use terminal directly
        </div>
      </div>
    </div>
  );
};

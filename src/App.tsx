import { useState, useCallback } from 'react';
import { Terminal } from './components/Terminal';
import { MenuPanel } from './components/MenuPanel';
import { FileExplorer } from './components/FileExplorer';
import { InfoPanel } from './components/InfoPanel';
import { useFileStore } from './store/fileStore';
import { FileSystemNode } from './types';

function App() {
  const { selectedFile, selectFile, navigateTo, currentPath, getPathString } = useFileStore();
  const [showInfo, setShowInfo] = useState(false);

  const handleCommandExecute = useCallback((command: string) => {
    // This will trigger the terminal to process the command
    // We'll use a custom event to communicate between components
    const event = new CustomEvent('terminal-command', { detail: command });
    window.dispatchEvent(event);
  }, []);

  const handleFileSelect = useCallback((file: FileSystemNode) => {
    selectFile(file);
  }, [selectFile]);

  const handleDirectoryClick = useCallback((dir: FileSystemNode) => {
    navigateTo([...currentPath, dir.id]);
  }, [currentPath, navigateTo]);

  const handleCloseInfo = useCallback(() => {
    setShowInfo(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0e14] text-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-[#0d1117] border-b border-green-900/30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-3xl">🐧</div>
            <div>
              <h1 className="text-green-400 font-mono text-xl font-bold tracking-wide">
                Linux File Manager
              </h1>
              <p className="text-gray-500 text-xs mt-0.5">
                Interactive File & Directory Management System
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-gray-400">
              <span className="text-green-400">●</span>
              <span>System Active</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <span>📍</span>
              <span className="font-mono text-xs">{getPathString()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto flex gap-6 h-full">
          {/* Left Panel - File Explorer */}
          <FileExplorer
            onFileSelect={handleFileSelect}
            onDirectoryClick={handleDirectoryClick}
          />

          {/* Center - Terminal */}
          <Terminal onCommandSelect={(cmd) => console.log('Command executed:', cmd)} />

          {/* Right Panel - Operations */}
          <MenuPanel onCommandExecute={handleCommandExecute} />
        </div>
      </main>

      {/* Info Panel Overlay */}
      {showInfo && selectedFile && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={handleCloseInfo}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <InfoPanel file={selectedFile} onClose={handleCloseInfo} />
          </div>
        </div>
      )}

      {/* Educational Footer */}
      <footer className="bg-[#0d1117] border-t border-green-900/30 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="text-cyan-400">📁</span> Directories
            </span>
            <span className="flex items-center gap-1">
              <span className="text-blue-400">📄</span> Files
            </span>
            <span className="flex items-center gap-1">
              <span className="text-green-400">$</span> Commands
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span>Linux File Management Educational Simulator</span>
            <span className="text-green-400">v1.0.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

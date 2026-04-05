import React from 'react';
import { FileSystemNode } from '../types';
import { formatFileSize, formatFullDate, getPermissionDescription, getFileIcon } from '../utils/fileOperations';

interface InfoPanelProps {
  file: FileSystemNode | null;
  onClose: () => void;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ file, onClose }) => {
  if (!file) return null;

  const permissions = getPermissionDescription(file.permissions);

  return (
    <div className="w-80 bg-[#161b22] rounded-lg border border-blue-500/30 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-[#0d1117] px-4 py-3 border-b border-blue-500/30 flex items-center justify-between">
        <h2 className="text-blue-400 font-mono text-sm font-bold flex items-center gap-2">
          <span className="text-lg">{file.type === 'directory' ? '📁' : '📄'}</span>
          File Information
        </h2>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-300 text-lg leading-none"
        >
          ×
        </button>
      </div>

      {/* File Icon & Name */}
      <div className="p-4 bg-[#0d1117] border-b border-blue-500/30 text-center">
        <div className="text-5xl mb-2">{getFileIcon(file)}</div>
        <div className="text-gray-200 font-mono text-lg truncate">{file.name}</div>
        <div className="text-gray-500 text-xs mt-1 uppercase tracking-wider">{file.type}</div>
      </div>

      {/* Details */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Size */}
        <div className="bg-[#0d1117] rounded-lg p-3">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Size</div>
          <div className="text-gray-200 font-mono">
            {file.type === 'directory' ? `${file.children.length} items` : formatFileSize(file.size)}
          </div>
        </div>

        {/* Permissions */}
        <div className="bg-[#0d1117] rounded-lg p-3">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Permissions</div>
          <div className="text-green-400 font-mono text-sm mb-2">{file.permissions}</div>
          <div className="space-y-1">
            {permissions.map((p, i) => (
              <div key={i} className="text-xs text-gray-400">{p}</div>
            ))}
          </div>
        </div>

        {/* Owner & Group */}
        <div className="bg-[#0d1117] rounded-lg p-3">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Ownership</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-xs text-gray-500">Owner</div>
              <div className="text-gray-200 text-sm font-mono">{file.owner}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">Group</div>
              <div className="text-gray-200 text-sm font-mono">{file.group}</div>
            </div>
          </div>
        </div>

        {/* Modified Date */}
        <div className="bg-[#0d1117] rounded-lg p-3">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Last Modified</div>
          <div className="text-gray-200 text-sm font-mono">{formatFullDate(file.modified)}</div>
        </div>

        {/* Path */}
        <div className="bg-[#0d1117] rounded-lg p-3">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Path</div>
          <div className="text-gray-200 text-sm font-mono truncate">/{file.name}</div>
        </div>

        {/* Content Preview for files */}
        {file.type === 'file' && file.content && (
          <div className="bg-[#0d1117] rounded-lg p-3">
            <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">Preview</div>
            <pre className="text-gray-300 text-xs font-mono whitespace-pre-wrap break-all max-h-24 overflow-y-auto">
              {file.content.substring(0, 200)}
              {file.content.length > 200 && '...'}
            </pre>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 bg-[#0d1117] border-t border-blue-500/30">
        <div className="text-xs text-gray-500 text-center">
          Click outside or press × to close
        </div>
      </div>
    </div>
  );
};

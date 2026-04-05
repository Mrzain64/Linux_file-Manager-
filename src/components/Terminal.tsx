import { useEffect, useRef, useState, useCallback } from 'react';
import { useFileStore } from '../store/fileStore';
import { formatLongList, formatFullDate, formatFileSize, getPermissionDescription } from '../utils/fileOperations';

interface TerminalProps {
  onCommandSelect?: (command: string) => void;
}

const ASCII_LOGO = `
 █████╗ ██████╗  ██████╗██╗  ██╗██╗██████╗  ██████╗ ███╗   ██╗
██╔══██╗██╔══██╗██╔════╝██║  ██║██║██╔══██╗██╔═══██╗████╗  ██║
███████║██████╔╝██║     ███████║██║██████╔╝██║   ██║██╔██╗ ██║
██╔══██║██╔══██╗██║     ██╔══██║██║██╔══██╗██║   ██║██║╚██╗██║
██║  ██║██║  ██║╚██████╗██║  ██║██║██║  ██║╚██████╔╝██║ ╚████║
╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝
    ██████╗ ██████╗ ███████╗ █████╗  ██████╗██╗  ██╗
    ██╔══██╗██╔══██╗██╔════╝██╔══██╗██╔════╝██║  ██║
    ██████╔╝██████╔╝█████╗  ███████║██║     ███████║
    ██╔══██╗██╔══██╗██╔══╝  ██╔══██║██║     ██╔══██║
    ██████╔╝██║  ██║███████╗██║  ██║╚██████╗██║  ██║
    ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝
`;

export const Terminal: React.FC<TerminalProps> = ({ onCommandSelect }) => {
  const { history, executeCommand, getCurrentDirectory, getPathString, currentPath } = useFileStore();
  const [input, setInput] = useState('');
  const [showWelcome, setShowWelcome] = useState(true);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  useEffect(() => {
    if (showWelcome && history.length === 0) {
      setTimeout(() => setShowWelcome(false), 3000);
    }
  }, []);

  // Listen for external commands from menu
  useEffect(() => {
    const handleExternalCommand = (event: CustomEvent<string>) => {
      processCommand(event.detail);
    };
    window.addEventListener('terminal-command', handleExternalCommand as EventListener);
    return () => {
      window.removeEventListener('terminal-command', handleExternalCommand as EventListener);
    };
  }, []);

  const handleCommand = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && input.trim()) {
      processCommand(input);
      setInput('');
    }
  };

  const processCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim();
    if (!trimmedCmd) return;

    const parts = trimmedCmd.split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    const output: string[] = [];
    const dir = getCurrentDirectory();

    switch (command) {
      case 'help':
        output.push('╔════════════════════════════════════════════════════════════╗');
        output.push('║                    AVAILABLE COMMANDS                       ║');
        output.push('╠════════════════════════════════════════════════════════════╣');
        output.push('║  File Operations:                                           ║');
        output.push('║    touch <filename>     - Create a new file                 ║');
        output.push('║    rm <filename>        - Delete a file                     ║');
        output.push('║  Directory Operations:                                      ║');
        output.push('║    mkdir <dirname>      - Create a new directory            ║');
        output.push('║    rmdir <dirname>      - Remove an empty directory         ║');
        output.push('║  Navigation:                                                ║');
        output.push('║    ls [-l] [-a]          - List directory contents          ║');
        output.push('║    cd <dir>              - Change directory                  ║');
        output.push('║    cd ..                 - Go to parent directory            ║');
        output.push('║    cd ~                  - Go to home directory             ║');
        output.push('║    pwd                   - Print working directory          ║');
        output.push('║  Information:                                              ║');
        output.push('║    stat <filename>      - Show file information             ║');
        output.push('║    cat <filename>       - Show file contents               ║');
        output.push('║  System:                                                     ║');
        output.push('║    clear                 - Clear terminal                   ║');
        output.push('║    help                  - Show this help message          ║');
        output.push('╚════════════════════════════════════════════════════════════╝');
        break;

      case 'ls':
        const showLong = args.includes('-l') || args.includes('-la') || args.includes('-al');
        const showAll = args.includes('-a') || args.includes('-la') || args.includes('-al');
        
        if (dir.children.length === 0) {
          output.push('(empty directory)');
        } else {
          const items = showAll ? [...dir.children].sort((a, b) => {
            if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
            return a.name.localeCompare(b.name);
          }) : dir.children.filter(f => !f.name.startsWith('.')).sort((a, b) => {
            if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
            return a.name.localeCompare(b.name);
          });

          if (showLong) {
            output.push(`total ${dir.children.length}`);
            items.forEach(item => {
              output.push(formatLongList(item));
            });
          } else {
            const row = items.map(item => {
              const icon = item.type === 'directory' ? '📁' : '📄';
              return `${icon} ${item.name}`;
            }).join('  ');
            output.push(row || '(empty)');
          }
        }
        break;

      case 'pwd':
        output.push(getPathString());
        break;

      case 'cd':
        if (args.length === 0 || args[0] === '~') {
          useFileStore.getState().navigateToHome();
          output.push(`Changed directory to ${args[0] === '~' ? 'home' : 'home'}`);
        } else if (args[0] === '..') {
          if (currentPath.length > 1) {
            useFileStore.getState().navigateToParent();
            output.push(`Changed directory to ${useFileStore.getState().getPathString()}`);
          } else {
            output.push('Already at root directory');
          }
        } else {
          const target = dir.children.find(c => c.name === args[0] && c.type === 'directory');
          if (target) {
            useFileStore.getState().navigateTo([...currentPath, target.id]);
            output.push(`Changed directory to ${args[0]}`);
          } else {
            output.push(`Error: Directory '${args[0]}' not found`);
          }
        }
        break;

      case 'mkdir':
        if (args.length === 0) {
          output.push('Error: Missing directory name');
        } else {
          const result = useFileStore.getState().createDirectory(args[0]);
          output.push(result.message);
        }
        break;

      case 'touch':
        if (args.length === 0) {
          output.push('Error: Missing file name');
        } else {
          const result = useFileStore.getState().createFile(args[0]);
          output.push(result.message);
        }
        break;

      case 'rm':
        if (args.length === 0) {
          output.push('Error: Missing file name');
        } else {
          const result = useFileStore.getState().deleteFile(args[0]);
          output.push(result.message);
        }
        break;

      case 'rmdir':
        if (args.length === 0) {
          output.push('Error: Missing directory name');
        } else {
          const result = useFileStore.getState().removeDirectory(args[0]);
          output.push(result.message);
        }
        break;

      case 'stat':
        if (args.length === 0) {
          output.push('Error: Missing file name');
        } else {
          const target = dir.children.find(c => c.name === args[0]);
          if (target) {
            output.push(`  File: ${target.name}`);
            output.push(`  Type: ${target.type === 'directory' ? 'Directory' : 'Regular File'}`);
            output.push(`  Size: ${formatFileSize(target.size)}`);
            output.push(`  Permissions: ${target.permissions}`);
            getPermissionDescription(target.permissions).forEach(p => output.push(`  ${p}`));
            output.push(`  Owner: ${target.owner}`);
            output.push(`  Group: ${target.group}`);
            output.push(`  Modified: ${formatFullDate(target.modified)}`);
            output.push(`  Links: 1`);
          } else {
            output.push(`Error: Cannot stat '${args[0]}': No such file or directory`);
          }
        }
        break;

      case 'cat':
        if (args.length === 0) {
          output.push('Error: Missing file name');
        } else {
          const target = dir.children.find(c => c.name === args[0] && c.type === 'file');
          if (target) {
            output.push(`═══ Contents of ${target.name} ═══`);
            output.push(target.content || '(empty file)');
          } else {
            output.push(`Error: Cannot read '${args[0]}': No such file`);
          }
        }
        break;

      case 'clear':
        useFileStore.setState({ history: [] });
        return;

      case 'whoami':
        output.push('user');
        break;

      case 'date':
        output.push(new Date().toString());
        break;

      case 'uname':
        output.push('Linux 5.15.0-x86_64 GNU/Linux');
        break;

      case 'echo':
        output.push(args.join(' '));
        break;

      default:
        output.push(`Command not found: ${command}`);
        output.push("Type 'help' for available commands");
    }

    executeCommand(cmd, output);
    if (onCommandSelect) onCommandSelect(cmd);
  };

  const currentDir = getCurrentDirectory();

  return (
    <div 
      className="flex-1 flex flex-col bg-[#0d1117] rounded-lg border border-green-900/30 overflow-hidden shadow-2xl"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Terminal Header */}
      <div className="bg-[#161b22] px-4 py-2 flex items-center gap-2 border-b border-green-900/30">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <div className="flex-1 text-center text-sm text-gray-400 font-mono">
          user@linux-filesystem:~{getPathString().replace('/home/user', '')}
        </div>
      </div>

      {/* Terminal Content */}
      <div 
        ref={terminalRef}
        className="flex-1 p-4 overflow-y-auto font-mono text-sm scrollbar-thin scrollbar-thumb-green-800 scrollbar-track-transparent"
      >
        {/* Welcome ASCII Art */}
        {showWelcome && (
          <div className="mb-4 text-green-400 whitespace-pre text-xs leading-tight">
            {ASCII_LOGO}
            <div className="mt-2 text-center text-green-500/70">
              Linux File and Directory Management System v1.0
            </div>
            <div className="text-center text-gray-500 mt-2">
              Type <span className="text-green-400">'help'</span> for available commands
            </div>
          </div>
        )}

        {/* Command History */}
        {history.map((entry) => (
          <div key={entry.id} className="mb-3">
            <div className="flex items-center gap-2 text-gray-400">
              <span className="text-cyan-400">user@linux</span>
              <span className="text-gray-500">:</span>
              <span className="text-blue-400">{getPathString()}</span>
              <span className="text-green-400">$</span>
              <span className="text-gray-200">{entry.command}</span>
            </div>
            <div className={`mt-1 whitespace-pre-wrap pl-0 ${entry.type === 'error' ? 'text-red-400' : 'text-gray-300'}`}>
              {entry.output.map((line, i) => (
                <div key={i} className={`
                  ${line.startsWith('╔') || line.startsWith('║') || line.startsWith('╠') || line.startsWith('╚') ? 'text-yellow-500' : ''}
                  ${line.startsWith('  ') && line.includes(':') ? 'text-blue-400' : ''}
                  ${line.startsWith('Error') || line.includes('Error') ? 'text-red-400' : ''}
                  ${line.includes('═══') ? 'text-cyan-400' : ''}
                `}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Current Input */}
        <div className="flex items-center gap-2">
          <span className="text-cyan-400">user@linux</span>
          <span className="text-gray-500">:</span>
          <span className="text-blue-400">{getPathString()}</span>
          <span className="text-green-400">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleCommand}
            className="flex-1 bg-transparent outline-none text-gray-200 caret-green-400"
            autoFocus
          />
          <span className="w-2 h-5 bg-green-400 animate-pulse"></span>
        </div>
      </div>

      {/* Terminal Footer */}
      <div className="bg-[#161b22] px-4 py-2 border-t border-green-900/30 flex justify-between items-center text-xs text-gray-500">
        <span>Press Enter to execute command</span>
        <span>{currentDir.children.length} items | {getPathString()}</span>
      </div>
    </div>
  );
};

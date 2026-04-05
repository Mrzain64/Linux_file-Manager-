# Linux File and Directory Management System - Web Simulation

## Concept & Vision

A visually stunning, educational web-based simulation of a Linux terminal that demonstrates file and directory management operations. The interface captures the authentic feel of a dark-themed Linux terminal while adding modern polish with smooth animations, syntax highlighting, and real-time feedback. Users will feel like they're working in an actual Linux environment while learning OS file management concepts.

## Design Language

### Aesthetic Direction
Retro-futuristic terminal aesthetic — dark backgrounds with phosphor-green text reminiscent of classic CRT monitors, but with modern refinements. Think "cyberpunk terminal" meets educational clarity.

### Color Palette
- **Background**: `#0a0e14` (deep space black)
- **Terminal BG**: `#1a1e24` (slightly lighter panel)
- **Primary Text**: `#33ff33` (classic terminal green)
- **Secondary Text**: `#8b949e` (muted gray for descriptions)
- **Accent Cyan**: `#00d9ff` (for directories and special items)
- **Accent Yellow**: `#ffd700` (for warnings/highlights)
- **Accent Red**: `#ff6b6b` (for errors and deletions)
- **Accent Blue**: `#6b9fff` (for file info)
- **Success**: `#4ade80` (operation success)

### Typography
- **Primary Font**: `'JetBrains Mono', 'Fira Code', monospace` — for all terminal text
- **UI Font**: `'Inter', sans-serif` — for menus and labels
- Font sizes: Terminal text 14px, Menu items 13px, Headers 16px

### Spatial System
- Terminal window with 16px padding
- Menu items with 8px vertical spacing
- Output lines with 4px spacing
- Border radius: 8px for panels, 4px for buttons

### Motion Philosophy
- Typing effect for command output (30ms per character)
- Fade-in for new content (200ms ease-out)
- Pulse animation for active cursor
- Smooth scroll for terminal output
- Menu item hover: subtle glow effect (150ms)

### Visual Assets
- Custom SVG icons for files, directories, and operations
- ASCII art for welcome screen
- Blinking cursor animation
- Scanline overlay for CRT effect (subtle)

## Layout & Structure

### Main Layout
```
┌─────────────────────────────────────────────────────────┐
│  [Header: System Title + Status Indicators]              │
├──────────────────────┬──────────────────────────────────┤
│                      │                                  │
│   Menu Panel         │   Terminal Output Panel          │
│   (Operations)       │   (Real-time feedback)           │
│                      │                                  │
│   - File Ops         │   ┌────────────────────────────┐  │
│   - Dir Ops          │   │ $ ls -la                   │  │
│   - Info Ops         │   │ drwxr-xr-x  2 user group   │  │
│   - Navigation       │   │ -rw-r--r--  1 user group   │  │
│                      │   │ ...                        │  │
│                      │   │ _                          │  │
│                      │   └────────────────────────────┘  │
│                      │                                  │
├──────────────────────┴──────────────────────────────────┤
│  [Footer: Current Path + Help Text]                     │
└─────────────────────────────────────────────────────────┘
```

### Responsive Strategy
- Desktop: Side-by-side menu and terminal
- Tablet: Collapsible menu overlay
- Mobile: Stacked layout with hamburger menu

## Features & Interactions

### Module 1: User Interface
- **Menu-driven navigation**: Click or keyboard shortcuts (1-9)
- **Command history**: Up/down arrows to navigate previous commands
- **Auto-complete hint**: Shows available commands as user hovers menu

### Module 2: File Operations
| Operation | Command | Behavior |
|-----------|---------|----------|
| Create File | `touch filename` | Creates empty file, shows success animation |
| Delete File | `rm filename` | Confirmation prompt, then deletion |
| Copy File | `cp src dest` | Copies with progress indicator |
| Move File | `mv src dest` | Moves with path update |

### Module 3: Directory Operations
| Operation | Command | Behavior |
|-----------|---------|----------|
| Create Dir | `mkdir dirname` | Creates directory with icon |
| Remove Dir | `rmdir dirname` | Removes if empty |
| Change Dir | `cd dirname` | Updates current path |
| List Contents | `ls` / `ls -la` | Shows formatted file listing |

### Module 4: File Listing
- `ls` — Basic listing with icons
- `ls -l` — Long format with permissions
- `ls -a` — Show hidden files
- Color-coded by type (files, directories, executables)

### Module 5: File Information
- `stat filename` — Shows detailed metadata
- Displays: size, permissions, timestamps, owner, links

### Module 6: Navigation
- `pwd` — Print working directory
- `cd ..` — Go to parent directory
- `cd ~` — Go to home
- Visual path breadcrumb

### Edge Cases & Error Handling
- File not found: Red error message with suggestion
- Permission denied: Simulated error display
- Invalid input: Helpful error with usage hint
- Empty directory: Special "empty folder" illustration

## Component Inventory

### 1. Terminal Window
- **Default**: Dark background, blinking cursor, welcome message
- **Active**: Shows command prompt, accepts input
- **Output**: Scrollable area with monospace output
- **Error**: Red-tinted error messages

### 2. Menu Panel
- **Default**: Grouped menu items with icons
- **Hover**: Glow effect, highlight background
- **Active/Selected**: Bright border, filled background
- **Disabled**: Grayed out (for context-sensitive options)

### 3. File/Folder Icons
- **File**: Document icon in blue
- **Directory**: Folder icon in cyan
- **Executable**: Gear icon in yellow
- **Hidden**: Dotted/faded appearance

### 4. Breadcrumb Navigation
- **Default**: Clickable path segments
- **Hover**: Underline effect
- **Current**: Bold, highlighted

### 5. Info Panel
- **Default**: Hidden
- **Active**: Slide-in panel with file details
- **Loading**: Skeleton animation

### 6. Command Input
- **Default**: Green prompt with cursor
- **Typing**: Character-by-character display
- **Submitted**: Command echoed, then output

## Technical Approach

### Framework
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Zustand for state management (lightweight)

### Architecture
```
src/
├── components/
│   ├── Terminal.tsx        # Main terminal display
│   ├── MenuPanel.tsx       # Operation menu
│   ├── FileExplorer.tsx    # Visual file tree
│   ├── Breadcrumb.tsx      # Path navigation
│   └── InfoPanel.tsx       # File details
├── hooks/
│   └── useFileSystem.ts    # File operations logic
├── store/
│   └── fileStore.ts        # State management
├── utils/
│   └── fileOperations.ts   # Simulated file ops
├── types/
│   └── index.ts            # TypeScript types
└── App.tsx                 # Main layout
```

### Data Model
```typescript
interface FileSystemNode {
  name: string;
  type: 'file' | 'directory' | 'symlink';
  permissions: string;
  owner: string;
  group: string;
  size: number;
  modified: Date;
  children?: FileSystemNode[];
  content?: string;
}
```

### Simulated File System
Pre-populated with realistic Linux-like directory structure:
```
/
├── home/
│   └── user/
│       ├── documents/
│       ├── downloads/
│       └── projects/
├── etc/
├── var/
└── tmp/
```

### Key Interactions
1. Menu click → Executes command → Shows output in terminal
2. File explorer click → Changes directory → Updates terminal
3. Double-click file → Shows file info panel
4. Keyboard shortcuts → Quick operation access

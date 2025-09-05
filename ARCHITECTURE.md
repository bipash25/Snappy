# Snappy IDE - System Architecture

## High-Level Architecture Overview

```mermaid
graph TB
    subgraph "Frontend [React]"
        UI[User Interface]
        Editor[Monaco Editor]
        FileExp[File Explorer]
        Terminal[Terminal Output]
        Tabs[Tab Manager]
    end
    
    subgraph "IPC Bridge"
        IPC[Tauri IPC Layer]
    end
    
    subgraph "Backend [Rust/Tauri]"
        FileOps[File Operations]
        Compiler[Compiler Manager]
        Process[Process Handler]
        Config[Configuration]
    end
    
    subgraph "External Tools"
        GCC[GCC/MinGW]
        FS[File System]
    end
    
    UI --> Editor
    UI --> FileExp
    UI --> Terminal
    UI --> Tabs
    
    Editor <--> IPC
    FileExp <--> IPC
    Terminal <--> IPC
    
    IPC <--> FileOps
    IPC <--> Compiler
    IPC <--> Config
    
    Compiler --> Process
    Process --> GCC
    FileOps --> FS
```

## Component Architecture

```mermaid
graph LR
    subgraph "React Components"
        App[App.jsx]
        App --> Layout[Layout]
        Layout --> Sidebar[Sidebar]
        Layout --> EditorArea[Editor Area]
        Layout --> BottomPanel[Bottom Panel]
        
        Sidebar --> FileTree[File Tree]
        EditorArea --> EditorTabs[Editor Tabs]
        EditorArea --> CodeEditor[Code Editor]
        BottomPanel --> Console[Console Output]
        BottomPanel --> Problems[Problems Panel]
    end
```

## Data Flow Architecture

```mermaid
sequenceDiagram
    participant User
    participant React
    participant Tauri
    participant Compiler
    participant FileSystem
    
    User->>React: Write Code
    React->>React: Syntax Highlighting
    User->>React: Click Run
    React->>Tauri: Compile Request
    Tauri->>FileSystem: Save Temp File
    Tauri->>Compiler: Execute GCC
    Compiler-->>Tauri: Output/Errors
    Tauri-->>React: Display Results
    React-->>User: Show Output
```

## Module Structure

### Frontend Modules

```
src/
├── components/
│   ├── Editor/
│   │   ├── Editor.jsx           # Main editor component
│   │   ├── EditorTabs.jsx       # Tab management
│   │   └── EditorContext.js     # Editor state management
│   │
│   ├── FileExplorer/
│   │   ├── FileTree.jsx         # Tree view component
│   │   ├── FileNode.jsx         # Individual file/folder
│   │   └── FileActions.js       # File operations
│   │
│   ├── Terminal/
│   │   ├── Terminal.jsx         # Terminal display
│   │   ├── OutputParser.js      # Parse compiler output
│   │   └── AnsiColors.js        # Color formatting
│   │
│   ├── Toolbar/
│   │   ├── Toolbar.jsx          # Main toolbar
│   │   ├── RunButton.jsx        # Compile & run
│   │   └── SettingsButton.jsx   # Settings modal
│   │
│   └── Common/
│       ├── Modal.jsx             # Reusable modal
│       ├── ContextMenu.jsx      # Right-click menus
│       └── Icons.jsx             # Icon components
│
├── hooks/
│   ├── useEditor.js              # Editor logic hook
│   ├── useFileSystem.js          # File operations hook
│   ├── useCompiler.js            # Compilation hook
│   └── useTheme.js               # Theme management
│
├── services/
│   ├── tauriService.js           # Tauri command wrapper
│   ├── storageService.js         # Local storage
│   └── shortcutService.js        # Keyboard shortcuts
│
└── utils/
    ├── fileUtils.js               # File helpers
    ├── codeTemplates.js           # C/C++ templates
    └── constants.js               # App constants
```

### Backend Modules

```
src-tauri/src/
├── main.rs                        # Application entry
├── commands/
│   ├── mod.rs                    # Command registry
│   ├── file_commands.rs          # File operations
│   ├── compiler_commands.rs      # Compilation
│   └── config_commands.rs        # Settings
│
├── compiler/
│   ├── mod.rs                    # Compiler module
│   ├── gcc_compiler.rs           # GCC integration
│   ├── error_parser.rs           # Error parsing
│   └── process_manager.rs        # Process handling
│
├── file_system/
│   ├── mod.rs                    # File system module
│   ├── file_operations.rs        # CRUD operations
│   ├── project_manager.rs        # Project handling
│   └── watcher.rs                # File watching
│
└── config/
    ├── mod.rs                     # Config module
    ├── settings.rs                # User settings
    └── themes.rs                  # Theme definitions
```

## State Management

```mermaid
graph TD
    subgraph "Global State"
        AppState[App State]
        AppState --> Files[Open Files]
        AppState --> ActiveFile[Active File]
        AppState --> Theme[Theme Settings]
        AppState --> Config[IDE Config]
    end
    
    subgraph "Local State"
        EditorState[Editor State]
        EditorState --> Cursor[Cursor Position]
        EditorState --> Selection[Selection]
        EditorState --> History[Undo/Redo]
    end
    
    subgraph "Persistent State"
        LocalStorage[Local Storage]
        LocalStorage --> RecentFiles[Recent Files]
        LocalStorage --> UserPrefs[User Preferences]
        LocalStorage --> WindowState[Window State]
    end
```

## API Design

### Tauri Commands (Rust → JavaScript)

```typescript
// File Operations
invoke('create_file', { path: string }): Promise<void>
invoke('read_file', { path: string }): Promise<string>
invoke('write_file', { path: string, content: string }): Promise<void>
invoke('delete_file', { path: string }): Promise<void>
invoke('list_directory', { path: string }): Promise<FileInfo[]>

// Compilation
invoke('compile_cpp', { 
    sourcePath: string, 
    outputPath: string,
    flags: string[] 
}): Promise<CompileResult>

invoke('run_executable', { path: string }): Promise<ProcessOutput>

// Configuration
invoke('get_settings'): Promise<Settings>
invoke('save_settings', { settings: Settings }): Promise<void>
```

### React Context API Structure

```typescript
// EditorContext
interface EditorContextType {
    files: OpenFile[]
    activeFileId: string | null
    openFile: (path: string) => void
    closeFile: (id: string) => void
    saveFile: (id: string) => void
    updateFileContent: (id: string, content: string) => void
}

// ThemeContext
interface ThemeContextType {
    theme: 'light' | 'dark'
    toggleTheme: () => void
    customColors: ColorScheme
}

// CompilerContext
interface CompilerContextType {
    isCompiling: boolean
    output: string
    errors: CompileError[]
    compile: (filePath: string) => Promise<void>
    clearOutput: () => void
}
```

## Security Considerations

### Sandboxing
- Tauri provides built-in sandboxing
- Limited file system access (project directory only)
- No arbitrary command execution

### Compiler Security
- Sanitize compiler flags
- Timeout for compilation (30 seconds max)
- Memory limits for compiled programs
- Isolated execution environment

## Performance Optimization

### Frontend Optimization
- Lazy loading for large files
- Virtual scrolling in file explorer
- Debounced auto-save
- Memoized components

### Backend Optimization
- Cached file reads
- Incremental compilation
- Background process management
- Efficient IPC communication

## Deployment Architecture

```mermaid
graph LR
    subgraph "Development"
        Dev[Development Build]
        Dev --> Test[Testing]
    end
    
    subgraph "Build Process"
        Test --> Build[Tauri Build]
        Build --> Bundle[Bundle Compiler]
        Bundle --> Sign[Code Signing]
    end
    
    subgraph "Distribution"
        Sign --> Installer[Create Installer]
        Installer --> MSI[Windows MSI]
        Installer --> DMG[macOS DMG]
        Installer --> AppImage[Linux AppImage]
    end
    
    subgraph "Deployment"
        MSI --> School[School Computers]
        MSI --> USB[USB Distribution]
        MSI --> Network[Network Share]
    end
```

## Technology Stack Details

### Frontend
- **React 18.2+**: UI framework
- **Monaco Editor 0.45+**: Code editing
- **Tailwind CSS 3.4+**: Styling
- **Zustand**: State management
- **React Router 6+**: Navigation

### Backend
- **Tauri 1.5+**: Desktop framework
- **Rust 1.75+**: Backend language
- **Tokio**: Async runtime
- **Serde**: Serialization

### Build Tools
- **Vite 5+**: Frontend bundler
- **Cargo**: Rust build tool
- **NSIS/WiX**: Windows installer
- **GitHub Actions**: CI/CD

### Embedded Tools
- **MinGW-w64**: Windows C/C++ compiler
- **GCC**: Linux/macOS compiler
- **Tree-sitter**: Syntax highlighting

## Monitoring & Analytics

### Usage Metrics (Privacy-Respecting)
- Feature usage frequency
- Compilation success rate
- Error patterns
- Performance metrics

### Error Tracking
- Crash reports (opt-in)
- Compilation error trends
- User feedback system

## Scalability Considerations

### Horizontal Scaling
- Plugin architecture for extensions
- Language server protocol support
- Modular compiler integration

### Vertical Scaling
- Efficient memory management
- Lazy loading strategies
- Background task queuing

---

*This architecture document provides the technical blueprint for Snappy IDE development.*
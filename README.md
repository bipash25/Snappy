# Snappy IDE

A modern, offline-capable Integrated Development Environment (IDE) designed specifically for C/C++ development and board exam preparation. Built with Tauri 2.0 + React 19 for cross-platform desktop compatibility.

## 🚀 Features

### Core IDE Functionality
- **Monaco Editor Integration** - VS Code-like editing experience with syntax highlighting
- **Multi-file Support** - Tabbed interface with drag-to-reorder capability
- **File Explorer** - Professional directory tree navigation with context menu
- **Integrated Terminal** - ANSI color support for compilation output
- **Real-time Compilation** - Built-in GCC/G++ compiler integration
- **Auto-execution** - Automatic program execution after successful compilation

### Advanced Features
- **Template System** - Extensive C/C++ code templates and boilerplates
- **Theme Support** - Dark, Light, and High Contrast themes
- **Keyboard Shortcuts** - Complete VS Code-like shortcut system
- **Auto-save** - Intelligent auto-save with configurable intervals
- **Status Bar** - File information, cursor position, and compilation status
- **Notification System** - User-friendly error handling and feedback
- **Context Menu** - File operations (New, Delete, Rename, Refresh)

### Educational Focus
- **Offline-capable** - No internet required for development
- **C/C++ Optimized** - Specifically designed for programming fundamentals
- **Board Exam Ready** - Templates for common exam patterns
- **Beginner Friendly** - Clean, intuitive interface

## 🛠 Tech Stack

- **Frontend**: React 19 + Vite
- **Backend**: Tauri 2.0 (Rust)
- **Editor**: Monaco Editor (@monaco-editor/react)
- **UI Components**: Custom React components with Lucide icons
- **Styling**: CSS Custom Properties with theme support
- **Layout**: Allotment for resizable panels

## 📦 Installation & Setup

### Prerequisites
- **Node.js** (v18 or higher)
- **Rust** (latest stable)
- **GCC/G++** compiler (for C/C++ compilation)

### Development Setup
```bash
# Clone the repository
git clone <repository-url>
cd snappy-ide

# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

### System Requirements
- **Windows 10/11** (primary target)
- **macOS 10.15+** (compatible)
- **Linux** (compatible)
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 500MB for installation

## 🎯 Usage Guide

### Getting Started
1. **Launch Snappy IDE**
2. **Open a folder** using the File Explorer
3. **Create new file** from templates or blank
4. **Write your C/C++ code**
5. **Compile & Run** using F5 or toolbar button

### Keyboard Shortcuts
- `Ctrl+N` - New File
- `Ctrl+O` - Open File
- `Ctrl+S` - Save File
- `F5` - Compile & Run
- `Ctrl+Shift+P` - Command Palette (future)
- `Ctrl+/` - Toggle Comment (Monaco built-in)
- `Ctrl+D` - Duplicate Line (Monaco built-in)

### File Operations
- **Right-click** in File Explorer for context menu
- **New File/Folder** - Create new items
- **Rename** - F2 or context menu
- **Delete** - Delete key or context menu
- **Refresh** - F5 or context menu

### Template System
- Click **"New File"** to access template selector
- Choose from categories:
  - **Basics**: Hello World, Input/Output
  - **Control Structures**: Loops, Conditionals
  - **Functions**: Function examples and patterns
  - **Data Structures**: Arrays, Structures, Pointers
  - **Advanced**: Classes, STL usage

## 🏗 Architecture

### Component Structure
```
src/
├── components/
│   ├── FileExplorer/     # Directory navigation
│   ├── EditorTabs/       # Multi-file tab management
│   ├── Terminal/         # Compilation output display
│   ├── Toolbar/          # Main IDE controls
│   ├── StatusBar/        # File and cursor information
│   ├── TemplateSelector/ # Code template picker
│   └── NotificationSystem/ # User feedback
├── hooks/
│   ├── useKeyboardShortcuts.js # Shortcut management
│   ├── useNotifications.js     # Notification state
│   └── useAutoSave.js          # Auto-save functionality
├── utils/
│   └── codeTemplates.js  # Template definitions
└── App.jsx               # Main application
```

### Backend Commands (Rust/Tauri)
- `read_file` - Read file contents
- `write_file` - Write file contents
- `create_file` - Create new file
- `delete_file` - Delete file
- `create_directory` - Create new directory
- `list_directory` - List directory contents
- `compile_cpp` - Compile C/C++ source
- `run_executable` - Execute compiled program

## 🎨 Theming

### Available Themes
- **Dark Theme** (default) - Professional dark interface
- **Light Theme** - Clean light interface
- **High Contrast** - Accessibility-focused theme

### Theme Switching
- Use the theme toggle in the toolbar
- Automatically syncs with Monaco editor themes
- Respects system `prefers-color-scheme` settings

## 🔧 Configuration

### Auto-save Settings
- **Enabled by default** with 30-second intervals
- Only saves files with actual changes
- Skips untitled/unsaved files
- Configurable in future settings panel

### Compiler Settings
- **Default**: System GCC/G++
- **Auto-detection** based on file extension (.c/.cpp)
- **Compilation flags**: `-Wall -Wextra` for warnings
- **Output**: Executable in same directory

## 🚦 Development Status

### ✅ Completed (MVP)
- [x] Core UI components (File Explorer, Editor, Terminal, Toolbar)
- [x] Monaco Editor integration with themes
- [x] Multi-file tab management
- [x] C/C++ compilation and execution
- [x] Template system with comprehensive examples
- [x] Keyboard shortcuts system
- [x] Context menu file operations
- [x] Status bar with file information
- [x] Notification system for user feedback
- [x] Auto-save functionality
- [x] Professional IDE styling

### 🔄 In Progress
- [ ] Application settings/preferences panel
- [ ] Windows installer packaging
- [ ] Advanced find/replace functionality

### 📋 Future Enhancements
- [ ] Plugin system for extensibility
- [ ] Git integration
- [ ] Code formatter (clang-format)
- [ ] Debugging support (GDB integration)
- [ ] Project management features
- [ ] Code completion and IntelliSense
- [ ] Build system integration (Make/CMake)

## 🐛 Known Issues

### Version Warnings
- Minor version mismatch warning for `tauri-plugin-opener` (non-blocking)
- Application functions normally despite warning

### Compiler Dependencies
- Requires GCC/G++ installed on system PATH
- Windows users may need to install MinGW-w64 or similar

## 🤝 Contributing

### Development Guidelines
1. **Follow React best practices** for component development
2. **Use CSS custom properties** for theming
3. **Implement proper error handling** with notifications
4. **Maintain accessibility** standards
5. **Test across platforms** when possible

### Code Style
- **ES6+ JavaScript/JSX**
- **Functional components with hooks**
- **CSS BEM methodology** for styling
- **Descriptive variable and function names**

## 📝 License

This project is part of the School Digital Ecosystem Development Plan and is intended for educational use in board exam preparation.

## 🙏 Acknowledgments

- **Monaco Editor** - Microsoft's VS Code editor
- **Tauri** - Rust-based desktop app framework  
- **Lucide Icons** - Beautiful icon library
- **Allotment** - Resizable panel system
- **React** - UI library foundation

---

**Built for students, by developers who care about education.**

*Snappy IDE - Making C/C++ development accessible and enjoyable for everyone.*
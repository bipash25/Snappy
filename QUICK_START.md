# Snappy IDE - Quick Start Guide

## 🚀 Let's Build Your School IDE!

This guide will help you start building Snappy IDE today, even if you're new to React and desktop development.

## Step 1: Install Prerequisites (30 minutes)

### Windows Setup
```bash
# 1. Install Node.js (download from nodejs.org)
# Choose LTS version (18.x or 20.x)

# 2. Install Rust
# Download from: https://www.rust-lang.org/tools/install
# Run the installer and follow prompts

# 3. Install Visual Studio Build Tools
# Download from: https://visualstudio.microsoft.com/downloads/
# Select "Desktop development with C++" workload

# 4. Verify installations
node --version      # Should show v18.x or v20.x
npm --version       # Should show 9.x or 10.x
rustc --version     # Should show 1.75 or higher
cargo --version     # Should show 1.75 or higher
```

## Step 2: Create Your First Tauri App (15 minutes)

```bash
# Create a new Tauri + React project
npm create tauri-app@latest snappy-ide

# When prompted, select:
# ✔ Choose which language to use for your frontend › TypeScript / JavaScript
# ✔ Choose your package manager › npm
# ✔ Choose your UI template › React
# ✔ Choose your UI flavor › JavaScript

# Navigate to project
cd snappy-ide

# Install dependencies
npm install

# Run the development server
npm run tauri dev
```

🎉 **Congratulations!** You now have a working desktop app!

## Step 3: Add Monaco Editor (10 minutes)

```bash
# Install Monaco Editor (VS Code's editor)
npm install @monaco-editor/react

# Install additional dependencies
npm install react-router-dom zustand
```

Create a simple editor component:

```jsx
// src/components/Editor.jsx
import React from 'react';
import Editor from '@monaco-editor/react';

function CodeEditor() {
  const defaultCode = `#include <stdio.h>

int main() {
    printf("Hello, Snappy IDE!");
    return 0;
}`;

  return (
    <Editor
      height="90vh"
      defaultLanguage="cpp"
      defaultValue={defaultCode}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
      }}
    />
  );
}

export default CodeEditor;
```

Update your App.jsx:

```jsx
// src/App.jsx
import CodeEditor from './components/Editor';
import './App.css';

function App() {
  return (
    <div className="container">
      <h1>Snappy IDE</h1>
      <CodeEditor />
    </div>
  );
}

export default App;
```

## Step 4: Add File Operations (20 minutes)

### Backend (Rust) - File Commands

```rust
// src-tauri/src/main.rs
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use tauri::command;

#[command]
fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(path).map_err(|e| e.to_string())
}

#[command]
fn write_file(path: String, content: String) -> Result<(), String> {
    fs::write(path, content).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![read_file, write_file])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

### Frontend - Using File Commands

```jsx
// src/hooks/useFile.js
import { invoke } from '@tauri-apps/api/tauri';
import { open, save } from '@tauri-apps/api/dialog';

export function useFile() {
  const openFile = async () => {
    const selected = await open({
      multiple: false,
      filters: [{
        name: 'C/C++ Files',
        extensions: ['c', 'cpp', 'h', 'hpp']
      }]
    });
    
    if (selected) {
      const content = await invoke('read_file', { path: selected });
      return { path: selected, content };
    }
  };

  const saveFile = async (content) => {
    const filePath = await save({
      filters: [{
        name: 'C/C++ Files',
        extensions: ['c', 'cpp']
      }]
    });
    
    if (filePath) {
      await invoke('write_file', { path: filePath, content });
      return filePath;
    }
  };

  return { openFile, saveFile };
}
```

## Step 5: Add Compilation Support (30 minutes)

### Download MinGW Compiler
1. Download MinGW from: https://github.com/niXman/mingw-builds-binaries/releases
2. Extract to `src-tauri/resources/mingw/`
3. The structure should be: `src-tauri/resources/mingw/bin/gcc.exe`

### Add Compiler Command (Rust)

```rust
// src-tauri/src/compiler.rs
use std::process::Command;
use std::path::PathBuf;

#[tauri::command]
pub fn compile_cpp(source_path: String) -> Result<CompileResult, String> {
    let compiler_path = get_compiler_path()?;
    let output_path = source_path.replace(".cpp", ".exe").replace(".c", ".exe");
    
    let output = Command::new(compiler_path)
        .args(&[&source_path, "-o", &output_path])
        .output()
        .map_err(|e| e.to_string())?;
    
    Ok(CompileResult {
        success: output.status.success(),
        stdout: String::from_utf8_lossy(&output.stdout).to_string(),
        stderr: String::from_utf8_lossy(&output.stderr).to_string(),
        executable_path: if output.status.success() { Some(output_path) } else { None },
    })
}

#[derive(serde::Serialize)]
pub struct CompileResult {
    success: bool,
    stdout: String,
    stderr: String,
    executable_path: Option<String>,
}

fn get_compiler_path() -> Result<PathBuf, String> {
    // Get the path to bundled MinGW
    let resource_dir = tauri::api::path::resource_dir()
        .ok_or("Failed to get resource directory")?;
    Ok(resource_dir.join("mingw").join("bin").join("gcc.exe"))
}
```

### Frontend Compile Button

```jsx
// src/components/CompileButton.jsx
import { invoke } from '@tauri-apps/api/tauri';
import { useState } from 'react';

function CompileButton({ filePath }) {
  const [output, setOutput] = useState('');
  const [isCompiling, setIsCompiling] = useState(false);

  const handleCompile = async () => {
    if (!filePath) {
      setOutput('Please save the file first!');
      return;
    }

    setIsCompiling(true);
    try {
      const result = await invoke('compile_cpp', { sourcePath: filePath });
      if (result.success) {
        setOutput(`✅ Compilation successful!\n${result.stdout}`);
        // Optionally run the executable
        if (result.executable_path) {
          const runResult = await invoke('run_executable', { 
            path: result.executable_path 
          });
          setOutput(prev => `${prev}\n\n📤 Output:\n${runResult}`);
        }
      } else {
        setOutput(`❌ Compilation failed:\n${result.stderr}`);
      }
    } catch (error) {
      setOutput(`Error: ${error}`);
    }
    setIsCompiling(false);
  };

  return (
    <div>
      <button 
        onClick={handleCompile} 
        disabled={isCompiling}
        style={{
          padding: '10px 20px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: isCompiling ? 'wait' : 'pointer'
        }}
      >
        {isCompiling ? 'Compiling...' : '▶ Run'}
      </button>
      {output && (
        <pre style={{
          backgroundColor: '#1e1e1e',
          color: '#d4d4d4',
          padding: '10px',
          marginTop: '10px',
          borderRadius: '4px',
          fontFamily: 'monospace'
        }}>
          {output}
        </pre>
      )}
    </div>
  );
}

export default CompileButton;
```

## Step 6: Create Basic IDE Layout (15 minutes)

```jsx
// src/App.jsx
import { useState } from 'react';
import Editor from '@monaco-editor/react';
import CompileButton from './components/CompileButton';
import { useFile } from './hooks/useFile';
import './App.css';

function App() {
  const [code, setCode] = useState(`#include <stdio.h>

int main() {
    printf("Hello, Snappy IDE!\\n");
    return 0;
}`);
  const [currentFile, setCurrentFile] = useState(null);
  const { openFile, saveFile } = useFile();

  const handleOpen = async () => {
    const file = await openFile();
    if (file) {
      setCode(file.content);
      setCurrentFile(file.path);
    }
  };

  const handleSave = async () => {
    const path = await saveFile(code);
    if (path) {
      setCurrentFile(path);
    }
  };

  return (
    <div className="app">
      <div className="toolbar">
        <h1>Snappy IDE</h1>
        <div className="toolbar-buttons">
          <button onClick={handleOpen}>📂 Open</button>
          <button onClick={handleSave}>💾 Save</button>
          <CompileButton filePath={currentFile} />
        </div>
      </div>
      
      <div className="editor-container">
        <Editor
          height="calc(100vh - 120px)"
          defaultLanguage="cpp"
          value={code}
          onChange={setCode}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: 'on',
          }}
        />
      </div>
      
      {currentFile && (
        <div className="status-bar">
          📄 {currentFile}
        </div>
      )}
    </div>
  );
}

export default App;
```

## Step 7: Style Your IDE (5 minutes)

```css
/* src/App.css */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #2d2d30;
  border-bottom: 1px solid #3e3e42;
}

.toolbar h1 {
  font-size: 20px;
  font-weight: 400;
}

.toolbar-buttons {
  display: flex;
  gap: 10px;
}

.toolbar-buttons button {
  padding: 8px 16px;
  background-color: #0e639c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.toolbar-buttons button:hover {
  background-color: #1177bb;
}

.editor-container {
  flex: 1;
  overflow: hidden;
}

.status-bar {
  padding: 5px 20px;
  background-color: #007acc;
  color: white;
  font-size: 12px;
}
```

## 🎯 What You've Accomplished

✅ Created a working desktop IDE with Tauri + React  
✅ Integrated Monaco Editor (VS Code's editor)  
✅ Added file open/save functionality  
✅ Basic C/C++ compilation support  
✅ Simple but functional UI  

## 📚 Next Steps

1. **Add File Explorer**: Create a sidebar with project files
2. **Multiple Tabs**: Support editing multiple files
3. **Error Highlighting**: Parse compiler errors and highlight lines
4. **Themes**: Add light/dark theme toggle
5. **Settings**: Create preferences panel

## 🆘 Common Issues & Solutions

### Issue: Rust/Cargo not found
**Solution**: Restart your terminal after installing Rust, or add Rust to PATH manually

### Issue: Compilation fails
**Solution**: Ensure MinGW is properly extracted to `src-tauri/resources/mingw/`

### Issue: App won't build
**Solution**: Delete `node_modules` and `package-lock.json`, then run `npm install` again

## 📖 Learning Resources

- **React Tutorial**: https://react.dev/learn/tutorial-tic-tac-toe
- **Tauri Guides**: https://tauri.app/v1/guides/
- **Monaco Editor**: https://microsoft.github.io/monaco-editor/
- **Rust Book**: https://doc.rust-lang.org/book/

## 💡 Pro Tips

1. **Start Small**: Get basic features working before adding complexity
2. **Test Often**: Run `npm run tauri dev` frequently to catch issues early
3. **Use DevTools**: Press F12 in your app to debug JavaScript
4. **Ask for Help**: Join Tauri Discord for community support

---

**You're ready to build your school's IDE! Start with Step 1 and work your way through. Each step builds on the previous one.**

Remember: Every expert was once a beginner. Take it one step at a time! 🚀
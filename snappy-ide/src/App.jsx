import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Allotment } from 'allotment';
import 'allotment/dist/style.css';
import './App.css';
import FileExplorer from './components/FileExplorer/FileExplorer';
import EditorTabs from './components/EditorTabs/EditorTabs';
import Terminal from './components/Terminal/Terminal';
import Toolbar from './components/Toolbar/Toolbar';
import StatusBar from './components/StatusBar/StatusBar';
import TemplateSelector from './components/TemplateSelector/TemplateSelector';
import NotificationSystem from './components/NotificationSystem/NotificationSystem';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import useNotifications from './hooks/useNotifications';
import useAutoSave from './hooks/useAutoSave';
import { invoke } from '@tauri-apps/api/core';
import { open, save } from '@tauri-apps/plugin-dialog';

function App() {
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [isCompiling, setIsCompiling] = useState(false);
  const [currentDirectory, setCurrentDirectory] = useState('');
  const [theme, setTheme] = useState('vs-dark');
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [compilationStatus, setCompilationStatus] = useState('idle');
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [lineCount, setLineCount] = useState(0);
  const editorRef = useRef(null);
  const { notifications, removeNotification, success, error, warning, info } = useNotifications();
  
  // Auto-save settings
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [autoSaveInterval, setAutoSaveInterval] = useState(30000); // 30 seconds
  
  // Auto-save hook
  const { performAutoSave, isAutoSaveActive } = useAutoSave(
    activeFile,
    openFiles,
    setOpenFiles,
    setActiveFile,
    autoSaveEnabled,
    autoSaveInterval
  );

  // Handle file opening
  const handleOpenFile = async (filePath) => {
    try {
      // Check if file is already open
      const existingFile = openFiles.find(f => f.path === filePath);
      if (existingFile) {
        setActiveFile(existingFile);
        return;
      }

      // Read file content
      const content = await invoke('read_file', { path: filePath });
      const fileName = filePath.split(/[/\\]/).pop();
      const newFile = {
        path: filePath,
        name: fileName,
        content: content,
        language: getLanguageFromExtension(fileName),
        isDirty: false
      };

      setOpenFiles([...openFiles, newFile]);
      setActiveFile(newFile);
    } catch (err) {
      console.error('Failed to open file:', err);
      error(`Failed to open file: ${err}`, 'File Error');
      setTerminalOutput(prev => prev + `\nError: Failed to open file: ${err}`);
    }
  };

  // Handle file saving
  const handleSaveFile = async () => {
    if (!activeFile) return;

    try {
      if (!activeFile.path || activeFile.path === 'untitled') {
        // Show save dialog for new files
        const filePath = await save({
          filters: [
            { name: 'C Files', extensions: ['c'] },
            { name: 'C++ Files', extensions: ['cpp', 'cc', 'cxx'] },
            { name: 'Header Files', extensions: ['h', 'hpp'] },
            { name: 'All Files', extensions: ['*'] }
          ]
        });

        if (filePath) {
          await invoke('write_file', { path: filePath, content: activeFile.content });
          
          // Update file info
          const updatedFile = {
            ...activeFile,
            path: filePath,
            name: filePath.split(/[/\\]/).pop(),
            isDirty: false
          };
          
          const updatedFiles = openFiles.map(f => 
            f === activeFile ? updatedFile : f
          );
          setOpenFiles(updatedFiles);
          setActiveFile(updatedFile);
          
          success(`File saved: ${filePath}`, 'Save Success');
          setTerminalOutput(prev => prev + `\nFile saved: ${filePath}`);
        }
      } else {
        // Save existing file
        await invoke('write_file', { path: activeFile.path, content: activeFile.content });
        
        const updatedFiles = openFiles.map(f =>
          f === activeFile ? { ...f, isDirty: false } : f
        );
        setOpenFiles(updatedFiles);
        setActiveFile({ ...activeFile, isDirty: false });
        
        success(`File saved successfully`, 'Save Success');
        setTerminalOutput(prev => prev + `\nFile saved: ${activeFile.path}`);
      }
    } catch (err) {
      console.error('Failed to save file:', err);
      error(`Failed to save file: ${err}`, 'Save Error');
      setTerminalOutput(prev => prev + `\nError: Failed to save file: ${err}`);
    }
  };

  // Handle new file creation
  const handleNewFile = () => {
    setShowTemplateSelector(true);
  };

  // Handle template selection
  const handleTemplateSelect = (content, fileName, language) => {
    const newFile = {
      path: 'untitled',
      name: fileName,
      content: content,
      language: language,
      isDirty: false
    };
    
    setOpenFiles([...openFiles, newFile]);
    setActiveFile(newFile);
  };

  // Handle creating a simple new file without template
  const handleNewSimpleFile = () => {
    const newFile = {
      path: 'untitled',
      name: 'untitled.c',
      content: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}',
      language: 'c',
      isDirty: false
    };
    
    setOpenFiles([...openFiles, newFile]);
    setActiveFile(newFile);
  };

  // Handle file content changes
  const handleEditorChange = (value) => {
    if (!activeFile) return;
    
    const updatedFile = { ...activeFile, content: value, isDirty: true };
    const updatedFiles = openFiles.map(f =>
      f === activeFile ? updatedFile : f
    );
    
    setOpenFiles(updatedFiles);
    setActiveFile(updatedFile);
    
    // Update line count
    setLineCount(value ? value.split('\n').length : 0);
  };

  // Handle editor mounting
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Set up cursor position tracking
    editor.onDidChangeCursorPosition((e) => {
      setCursorPosition({
        line: e.position.lineNumber,
        column: e.position.column
      });
    });
    
    // Update line count on content change
    editor.onDidChangeModelContent(() => {
      const model = editor.getModel();
      if (model) {
        setLineCount(model.getLineCount());
      }
    });
    
    // Initial line count
    const model = editor.getModel();
    if (model) {
      setLineCount(model.getLineCount());
    }
  };

  // Handle compilation
  const handleCompile = async () => {
    if (!activeFile || activeFile.path === 'untitled') {
      const message = 'Please save the file before compiling.';
      warning(message, 'Compilation Warning');
      setTerminalOutput(prev => prev + '\n' + message);
      setCompilationStatus('error');
      return;
    }

    setIsCompiling(true);
    setCompilationStatus('compiling');
    info('Starting compilation...', 'Compiling');
    setTerminalOutput(prev => prev + '\n\n========== Compiling ==========\n');

    try {
      const result = await invoke('compile_cpp', {
        sourcePath: activeFile.path,
        compilerPath: null // Will use system gcc/g++
      });

      if (result.success) {
        setCompilationStatus('success');
        success('Compilation successful!', 'Build Success');
        setTerminalOutput(prev => prev + 'Compilation successful!\n');
        if (result.stdout) {
          setTerminalOutput(prev => prev + result.stdout);
        }
        
        // Run the executable
        if (result.executable_path) {
          setTerminalOutput(prev => prev + '\n========== Running ==========\n');
          try {
            const output = await invoke('run_executable', { path: result.executable_path });
            setTerminalOutput(prev => prev + output);
          } catch (execError) {
            setCompilationStatus('error');
            error(`Error running executable: ${execError}`, 'Execution Error');
            setTerminalOutput(prev => prev + `\nError running executable: ${execError}`);
          }
        }
      } else {
        setCompilationStatus('error');
        error('Compilation failed. Check terminal for details.', 'Build Error');
        setTerminalOutput(prev => prev + 'Compilation failed:\n' + result.stderr);
      }
    } catch (compileError) {
      setCompilationStatus('error');
      error(`Compilation error: ${compileError}`, 'Build Error');
      setTerminalOutput(prev => prev + `\nError: ${compileError}`);
    } finally {
      setIsCompiling(false);
      setTerminalOutput(prev => prev + '\n========== Done ==========\n');
    }
  };

  // Handle tab closing
  const handleCloseTab = (file) => {
    const updatedFiles = openFiles.filter(f => f !== file);
    setOpenFiles(updatedFiles);
    
    if (activeFile === file) {
      setActiveFile(updatedFiles.length > 0 ? updatedFiles[updatedFiles.length - 1] : null);
    }
  };

  // Clear terminal
  const handleClearTerminal = () => {
    setTerminalOutput('');
  };

  // Toggle theme
  const handleToggleTheme = () => {
    setTheme(theme === 'vs-dark' ? 'light' : 'vs-dark');
  };

  // Get language from file extension
  const getLanguageFromExtension = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const languageMap = {
      'c': 'c',
      'cpp': 'cpp',
      'cc': 'cpp',
      'cxx': 'cpp',
      'h': 'c',
      'hpp': 'cpp',
      'py': 'python',
      'js': 'javascript',
      'html': 'html',
      'css': 'css',
      'json': 'json',
      'md': 'markdown'
    };
    return languageMap[ext] || 'plaintext';
  };

  // Handle opening file dialog
  const handleOpenFileDialog = async () => {
    const selected = await open({
      multiple: false,
      filters: [
        { name: 'C/C++ Files', extensions: ['c', 'cpp', 'h', 'hpp'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    if (selected) {
      handleOpenFile(selected);
    }
  };

  // Handle welcome screen actions
  const handleWelcomeOpenFile = async () => {
    const selected = await open({
      multiple: false,
      filters: [
        { name: 'C/C++ Files', extensions: ['c', 'cpp', 'h', 'hpp'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    if (selected) {
      handleOpenFile(selected);
    }
  };

  // Keyboard shortcuts integration
  const { shortcuts } = useKeyboardShortcuts({
    onNewFile: handleNewFile,
    onOpenFile: handleOpenFileDialog,
    onSaveFile: handleSaveFile,
    onCompile: handleCompile,
    onToggleTheme: handleToggleTheme,
    onCloseTab: handleCloseTab,
    activeFile: activeFile,
    // Placeholder functions for future features
    onFind: () => console.log('Find not implemented yet'),
    onUndo: () => console.log('Undo not implemented yet'),
    onRedo: () => console.log('Redo not implemented yet'),
    onCopy: () => {
      if (activeFile && window.getSelection) {
        document.execCommand('copy');
      }
    },
    onCut: () => {
      if (activeFile && window.getSelection) {
        document.execCommand('cut');
      }
    },
    onPaste: () => {
      if (activeFile && navigator.clipboard) {
        navigator.clipboard.readText().then(text => {
          // This will be handled by Monaco editor
          console.log('Paste operation');
        });
      }
    }
  });

  return (
    <div className="app" data-theme={theme === 'light' ? 'light' : 'dark'}>
      <Toolbar
        onNewFile={handleNewFile}
        onOpenFile={handleOpenFileDialog}
        onSaveFile={handleSaveFile}
        onCompile={handleCompile}
        onToggleTheme={handleToggleTheme}
        isCompiling={isCompiling}
        theme={theme}
        shortcuts={shortcuts}
      />
      
      <div className="main-content">
        <Allotment>
          <Allotment.Pane minSize={200} preferredSize={280}>
            <FileExplorer
              currentDirectory={currentDirectory}
              onFileSelect={handleOpenFile}
              onDirectoryChange={setCurrentDirectory}
            />
          </Allotment.Pane>
          
          <Allotment.Pane>
            <Allotment vertical>
              <Allotment.Pane minSize={300}>
                <div className="editor-container">
                  <EditorTabs
                    files={openFiles}
                    activeFile={activeFile}
                    onTabClick={setActiveFile}
                    onTabClose={handleCloseTab}
                  />
                  {activeFile ? (
                    <Editor
                      height="calc(100% - 36px)"
                      language={activeFile.language}
                      value={activeFile.content}
                      onChange={handleEditorChange}
                      onMount={handleEditorDidMount}
                      theme={theme}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                        wordWrap: 'on',
                        automaticLayout: true,
                        scrollBeyondLastLine: false,
                        renderWhitespace: 'selection',
                        tabSize: 4,
                        insertSpaces: true,
                        lineNumbers: 'on',
                        folding: true,
                        lineDecorationsWidth: 10,
                        lineNumbersMinChars: 3,
                        glyphMargin: false,
                        contextmenu: true,
                        selectOnLineNumbers: true,
                        roundedSelection: false,
                        readOnly: false,
                        cursorStyle: 'line',
                        acceptSuggestionOnCommitCharacter: true,
                        acceptSuggestionOnEnter: 'on',
                        accessibilitySupport: 'auto'
                      }}
                    />
                  ) : (
                    <div className="welcome-screen">
                      <h1>Welcome to Snappy IDE</h1>
                      <p>Your offline-capable IDE for C/C++ development</p>
                      <p>Create a new file or open an existing one to get started</p>
                      <div className="welcome-actions">
                        <button onClick={handleNewFile}>New File</button>
                        <button onClick={handleWelcomeOpenFile}>Open File</button>
                      </div>
                    </div>
                  )}
                </div>
              </Allotment.Pane>
              
              <Allotment.Pane minSize={150} preferredSize={250}>
                <Terminal
                  output={terminalOutput}
                  onClear={handleClearTerminal}
                  isCompiling={isCompiling}
                />
              </Allotment.Pane>
            </Allotment>
          </Allotment.Pane>
        </Allotment>
      </div>

      {/* Status Bar */}
      <StatusBar
        activeFile={activeFile}
        isCompiling={isCompiling}
        compilationStatus={compilationStatus}
        lineCount={lineCount}
        cursorPosition={cursorPosition}
        language={activeFile?.language}
        theme={theme}
      />

      {/* Template Selector Modal */}
      {showTemplateSelector && (
        <TemplateSelector
          onClose={() => setShowTemplateSelector(false)}
          onTemplateSelect={handleTemplateSelect}
        />
      )}

      {/* Notification System */}
      <NotificationSystem
        notifications={notifications}
        onDismiss={removeNotification}
      />
    </div>
  );
}

export default App;

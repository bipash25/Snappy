import { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  RotateCcw, 
  Folder, 
  Monitor, 
  Sun, 
  Moon, 
  Contrast,
  Code,
  Terminal,
  Palette,
  Settings as SettingsIcon,
  FileText,
  Zap,
  Clock,
  Check
} from 'lucide-react';
import './Settings.css';

const Settings = ({ isOpen, onClose, onSave, currentSettings = {} }) => {
  const [settings, setSettings] = useState({
    // Editor Settings
    fontSize: 14,
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    tabSize: 4,
    insertSpaces: true,
    wordWrap: 'on',
    minimap: false,
    lineNumbers: true,
    
    // Theme Settings
    theme: 'vs-dark',
    autoDetectTheme: true,
    
    // Compiler Settings
    cCompiler: 'gcc',
    cppCompiler: 'g++',
    pythonInterpreter: 'python',
    nodeExecutable: 'node',
    javaCompiler: 'javac',
    javaRuntime: 'java',
    customCompilerPaths: {
      gcc: '',
      'g++': '',
      python: '',
      node: '',
      javac: '',
      java: '',
      rustc: '',
      go: '',
    },
    
    // Build Settings
    compilationFlags: {
      c: ['-Wall', '-Wextra', '-std=c11'],
      cpp: ['-Wall', '-Wextra', '-std=c++17'],
      java: ['-cp', '.'],
    },
    
    // Auto-save Settings
    autoSave: true,
    autoSaveInterval: 30000, // 30 seconds
    
    // Development Settings (only in dev mode)
    enableLogging: false,
    logLevel: 'info', // 'debug', 'info', 'warn', 'error'
    
    // Terminal Settings
    terminalFontSize: 12,
    terminalScrollback: 1000,
    clearTerminalOnRun: false,
    
    // Language Settings
    defaultLanguage: 'c',
    fileExtensionMapping: {
      '.c': 'c',
      '.cpp': 'cpp',
      '.cc': 'cpp',
      '.cxx': 'cpp',
      '.h': 'c',
      '.hpp': 'cpp',
      '.py': 'python',
      '.js': 'javascript',
      '.ts': 'typescript',
      '.java': 'java',
      '.rs': 'rust',
      '.go': 'go',
      '.html': 'html',
      '.css': 'css',
      '.json': 'json',
      '.md': 'markdown',
      '.txt': 'plaintext'
    },
    
    ...currentSettings
  });

  const [activeTab, setActiveTab] = useState('editor');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const hasChanges = JSON.stringify(settings) !== JSON.stringify({ ...currentSettings, ...settings });
    setHasChanges(hasChanges);
  }, [settings, currentSettings]);

  const handleSettingChange = (key, value, category = null) => {
    if (category) {
      setSettings(prev => ({
        ...prev,
        [category]: {
          ...prev[category],
          [key]: value
        }
      }));
    } else {
      setSettings(prev => ({
        ...prev,
        [key]: value
      }));
    }
  };

  const handleSave = () => {
    onSave(settings);
    setHasChanges(false);
    onClose();
  };

  const handleReset = () => {
    const confirmed = window.confirm('Reset all settings to default values?');
    if (confirmed) {
      setSettings({
        fontSize: 14,
        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
        tabSize: 4,
        insertSpaces: true,
        wordWrap: 'on',
        minimap: false,
        lineNumbers: true,
        theme: 'vs-dark',
        autoDetectTheme: true,
        cCompiler: 'gcc',
        cppCompiler: 'g++',
        pythonInterpreter: 'python',
        nodeExecutable: 'node',
        javaCompiler: 'javac',
        javaRuntime: 'java',
        customCompilerPaths: {},
        compilationFlags: {
          c: ['-Wall', '-Wextra', '-std=c11'],
          cpp: ['-Wall', '-Wextra', '-std=c++17'],
          java: ['-cp', '.'],
        },
        autoSave: true,
        autoSaveInterval: 30000,
        enableLogging: false,
        logLevel: 'info',
        terminalFontSize: 12,
        terminalScrollback: 1000,
        clearTerminalOnRun: false,
        defaultLanguage: 'c',
        fileExtensionMapping: {
          '.c': 'c',
          '.cpp': 'cpp',
          '.cc': 'cpp',
          '.cxx': 'cpp',
          '.h': 'c',
          '.hpp': 'cpp',
          '.py': 'python',
          '.js': 'javascript',
          '.ts': 'typescript',
          '.java': 'java',
          '.rs': 'rust',
          '.go': 'go',
          '.html': 'html',
          '.css': 'css',
          '.json': 'json',
          '.md': 'markdown',
          '.txt': 'plaintext'
        }
      });
    }
  };

  const handlePathSelect = async (compilerKey) => {
    try {
      const { open } = await import('@tauri-apps/plugin-dialog');
      const selected = await open({
        multiple: false,
        filters: [
          { name: 'Executable Files', extensions: ['exe'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });
      
      if (selected) {
        handleSettingChange(compilerKey, selected, 'customCompilerPaths');
      }
    } catch (error) {
      console.error('Failed to select compiler path:', error);
    }
  };

  const tabs = [
    { id: 'editor', label: 'Editor', icon: <Code size={16} /> },
    { id: 'compiler', label: 'Compiler', icon: <Terminal size={16} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
    { id: 'advanced', label: 'Advanced', icon: <SettingsIcon size={16} /> },
  ];

  const isDevelopment = import.meta.env.MODE === 'development';

  if (!isOpen) return null;

  return (
    <div className="settings-overlay">
      <div className="settings-modal">
        <div className="settings-header">
          <h2>Settings</h2>
          <div className="settings-header-actions">
            {hasChanges && (
              <span className="changes-indicator">
                <div className="changes-dot" />
                Unsaved changes
              </span>
            )}
            <button
              className="icon-button"
              onClick={handleReset}
              title="Reset to defaults"
            >
              <RotateCcw size={16} />
            </button>
            <button
              className="icon-button"
              onClick={onClose}
              title="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="settings-content">
          <div className="settings-sidebar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="settings-main">
            {activeTab === 'editor' && (
              <div className="settings-section">
                <h3>Editor Settings</h3>
                
                <div className="setting-group">
                  <label>Font Family</label>
                  <input
                    type="text"
                    value={settings.fontFamily}
                    onChange={(e) => handleSettingChange('fontFamily', e.target.value)}
                  />
                </div>

                <div className="setting-group">
                  <label>Font Size</label>
                  <input
                    type="number"
                    min="8"
                    max="48"
                    value={settings.fontSize}
                    onChange={(e) => handleSettingChange('fontSize', parseInt(e.target.value))}
                  />
                </div>

                <div className="setting-group">
                  <label>Tab Size</label>
                  <input
                    type="number"
                    min="2"
                    max="8"
                    value={settings.tabSize}
                    onChange={(e) => handleSettingChange('tabSize', parseInt(e.target.value))}
                  />
                </div>

                <div className="setting-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.insertSpaces}
                      onChange={(e) => handleSettingChange('insertSpaces', e.target.checked)}
                    />
                    Insert Spaces Instead of Tabs
                  </label>
                </div>

                <div className="setting-group">
                  <label>Word Wrap</label>
                  <select
                    value={settings.wordWrap}
                    onChange={(e) => handleSettingChange('wordWrap', e.target.value)}
                  >
                    <option value="off">Off</option>
                    <option value="on">On</option>
                    <option value="wordWrapColumn">At Column</option>
                    <option value="bounded">Bounded</option>
                  </select>
                </div>

                <div className="setting-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.minimap}
                      onChange={(e) => handleSettingChange('minimap', e.target.checked)}
                    />
                    Show Minimap
                  </label>
                </div>

                <div className="setting-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.lineNumbers}
                      onChange={(e) => handleSettingChange('lineNumbers', e.target.checked)}
                    />
                    Show Line Numbers
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'compiler' && (
              <div className="settings-section">
                <h3>Compiler Settings</h3>
                
                <div className="setting-group">
                  <label>C Compiler</label>
                  <div className="path-input-group">
                    <input
                      type="text"
                      value={settings.customCompilerPaths.gcc || settings.cCompiler}
                      onChange={(e) => handleSettingChange('gcc', e.target.value, 'customCompilerPaths')}
                      placeholder="gcc (system PATH) or full path"
                    />
                    <button
                      className="icon-button"
                      onClick={() => handlePathSelect('gcc')}
                      title="Browse for compiler"
                    >
                      <Folder size={16} />
                    </button>
                  </div>
                </div>

                <div className="setting-group">
                  <label>C++ Compiler</label>
                  <div className="path-input-group">
                    <input
                      type="text"
                      value={settings.customCompilerPaths['g++'] || settings.cppCompiler}
                      onChange={(e) => handleSettingChange('g++', e.target.value, 'customCompilerPaths')}
                      placeholder="g++ (system PATH) or full path"
                    />
                    <button
                      className="icon-button"
                      onClick={() => handlePathSelect('g++')}
                      title="Browse for compiler"
                    >
                      <Folder size={16} />
                    </button>
                  </div>
                </div>

                <div className="setting-group">
                  <label>Python Interpreter</label>
                  <div className="path-input-group">
                    <input
                      type="text"
                      value={settings.customCompilerPaths.python || settings.pythonInterpreter}
                      onChange={(e) => handleSettingChange('python', e.target.value, 'customCompilerPaths')}
                      placeholder="python (system PATH) or full path"
                    />
                    <button
                      className="icon-button"
                      onClick={() => handlePathSelect('python')}
                      title="Browse for interpreter"
                    >
                      <Folder size={16} />
                    </button>
                  </div>
                </div>

                <div className="setting-group">
                  <label>Node.js Executable</label>
                  <div className="path-input-group">
                    <input
                      type="text"
                      value={settings.customCompilerPaths.node || settings.nodeExecutable}
                      onChange={(e) => handleSettingChange('node', e.target.value, 'customCompilerPaths')}
                      placeholder="node (system PATH) or full path"
                    />
                    <button
                      className="icon-button"
                      onClick={() => handlePathSelect('node')}
                      title="Browse for executable"
                    >
                      <Folder size={16} />
                    </button>
                  </div>
                </div>

                <div className="setting-group">
                  <label>Java Compiler (javac)</label>
                  <div className="path-input-group">
                    <input
                      type="text"
                      value={settings.customCompilerPaths.javac || settings.javaCompiler}
                      onChange={(e) => handleSettingChange('javac', e.target.value, 'customCompilerPaths')}
                      placeholder="javac (system PATH) or full path"
                    />
                    <button
                      className="icon-button"
                      onClick={() => handlePathSelect('javac')}
                      title="Browse for compiler"
                    >
                      <Folder size={16} />
                    </button>
                  </div>
                </div>

                <div className="setting-group">
                  <label>Java Runtime (java)</label>
                  <div className="path-input-group">
                    <input
                      type="text"
                      value={settings.customCompilerPaths.java || settings.javaRuntime}
                      onChange={(e) => handleSettingChange('java', e.target.value, 'customCompilerPaths')}
                      placeholder="java (system PATH) or full path"
                    />
                    <button
                      className="icon-button"
                      onClick={() => handlePathSelect('java')}
                      title="Browse for runtime"
                    >
                      <Folder size={16} />
                    </button>
                  </div>
                </div>

                <h4>Compilation Flags</h4>
                
                <div className="setting-group">
                  <label>C Flags</label>
                  <input
                    type="text"
                    value={settings.compilationFlags.c.join(' ')}
                    onChange={(e) => handleSettingChange('c', e.target.value.split(' '), 'compilationFlags')}
                    placeholder="-Wall -Wextra -std=c11"
                  />
                </div>

                <div className="setting-group">
                  <label>C++ Flags</label>
                  <input
                    type="text"
                    value={settings.compilationFlags.cpp.join(' ')}
                    onChange={(e) => handleSettingChange('cpp', e.target.value.split(' '), 'compilationFlags')}
                    placeholder="-Wall -Wextra -std=c++17"
                  />
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="settings-section">
                <h3>Appearance Settings</h3>
                
                <div className="setting-group">
                  <label>Theme</label>
                  <div className="theme-selector">
                    <button
                      className={`theme-option ${settings.theme === 'vs-dark' ? 'active' : ''}`}
                      onClick={() => handleSettingChange('theme', 'vs-dark')}
                    >
                      <Moon size={16} />
                      <span>Dark</span>
                    </button>
                    <button
                      className={`theme-option ${settings.theme === 'light' ? 'active' : ''}`}
                      onClick={() => handleSettingChange('theme', 'light')}
                    >
                      <Sun size={16} />
                      <span>Light</span>
                    </button>
                    <button
                      className={`theme-option ${settings.theme === 'hc-black' ? 'active' : ''}`}
                      onClick={() => handleSettingChange('theme', 'hc-black')}
                    >
                      <Contrast size={16} />
                      <span>High Contrast</span>
                    </button>
                  </div>
                </div>

                <div className="setting-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.autoDetectTheme}
                      onChange={(e) => handleSettingChange('autoDetectTheme', e.target.checked)}
                    />
                    Auto-detect theme from system
                  </label>
                </div>

                <div className="setting-group">
                  <label>Terminal Font Size</label>
                  <input
                    type="number"
                    min="8"
                    max="24"
                    value={settings.terminalFontSize}
                    onChange={(e) => handleSettingChange('terminalFontSize', parseInt(e.target.value))}
                  />
                </div>
              </div>
            )}

            {activeTab === 'advanced' && (
              <div className="settings-section">
                <h3>Advanced Settings</h3>
                
                <div className="setting-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.autoSave}
                      onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                    />
                    Enable Auto-save
                  </label>
                </div>

                {settings.autoSave && (
                  <div className="setting-group">
                    <label>Auto-save Interval (seconds)</label>
                    <input
                      type="number"
                      min="5"
                      max="300"
                      value={settings.autoSaveInterval / 1000}
                      onChange={(e) => handleSettingChange('autoSaveInterval', parseInt(e.target.value) * 1000)}
                    />
                  </div>
                )}

                <div className="setting-group">
                  <label>Terminal Scrollback Lines</label>
                  <input
                    type="number"
                    min="100"
                    max="10000"
                    value={settings.terminalScrollback}
                    onChange={(e) => handleSettingChange('terminalScrollback', parseInt(e.target.value))}
                  />
                </div>

                <div className="setting-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.clearTerminalOnRun}
                      onChange={(e) => handleSettingChange('clearTerminalOnRun', e.target.checked)}
                    />
                    Clear Terminal on Program Run
                  </label>
                </div>

                <div className="setting-group">
                  <label>Default Language for New Files</label>
                  <select
                    value={settings.defaultLanguage}
                    onChange={(e) => handleSettingChange('defaultLanguage', e.target.value)}
                  >
                    <option value="c">C</option>
                    <option value="cpp">C++</option>
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="java">Java</option>
                    <option value="rust">Rust</option>
                    <option value="go">Go</option>
                    <option value="plaintext">Plain Text</option>
                  </select>
                </div>

                {isDevelopment && (
                  <>
                    <h4>Development Settings</h4>
                    
                    <div className="setting-group">
                      <label>
                        <input
                          type="checkbox"
                          checked={settings.enableLogging}
                          onChange={(e) => handleSettingChange('enableLogging', e.target.checked)}
                        />
                        Enable Development Logging
                      </label>
                    </div>

                    {settings.enableLogging && (
                      <div className="setting-group">
                        <label>Log Level</label>
                        <select
                          value={settings.logLevel}
                          onChange={(e) => handleSettingChange('logLevel', e.target.value)}
                        >
                          <option value="debug">Debug</option>
                          <option value="info">Info</option>
                          <option value="warn">Warning</option>
                          <option value="error">Error</option>
                        </select>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="settings-footer">
          <div className="settings-info">
            <FileText size={14} />
            <span>Changes are saved automatically</span>
          </div>
          <div className="settings-actions">
            <button
              className="button secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="button primary"
              onClick={handleSave}
              disabled={!hasChanges}
            >
              <Save size={16} />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
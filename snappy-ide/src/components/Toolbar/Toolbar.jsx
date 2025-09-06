import { useState } from 'react';
import { 
  File, 
  FolderOpen, 
  Save, 
  Play, 
  Square, 
  Sun, 
  Moon, 
  Settings,
  Plus,
  Copy,
  Scissors,
  Clipboard,
  Undo,
  Redo,
  Search,
  MoreHorizontal
} from 'lucide-react';
import './Toolbar.css';

const Toolbar = ({
  onNewFile,
  onOpenFile,
  onSaveFile,
  onCompile,
  onToggleTheme,
  onUndo,
  onRedo,
  onCopy,
  onCut,
  onPaste,
  onSettings,
  isCompiling,
  theme,
  shortcuts,
  canUndo = false,
  canRedo = false,
  hasActiveFile = false,
  onFind
}) => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const handleMoreToggle = () => {
    setShowMoreMenu(!showMoreMenu);
  };

  const closeMoreMenu = () => {
    setShowMoreMenu(false);
  };

  return (
    <div className="toolbar">
      {/* File Operations */}
      <div className="toolbar-section file-operations">
        <button
          className="toolbar-button primary"
          onClick={onNewFile}
          title="New File (Ctrl+N)"
        >
          <File size={16} />
          <span className="button-text">New</span>
        </button>

        <button
          className="toolbar-button"
          onClick={onOpenFile}
          title="Open File (Ctrl+O)"
        >
          <FolderOpen size={16} />
          <span className="button-text">Open</span>
        </button>

        <button
          className="toolbar-button"
          onClick={onSaveFile}
          title="Save File (Ctrl+S)"
        >
          <Save size={16} />
          <span className="button-text">Save</span>
        </button>
      </div>

      <div className="toolbar-separator" />

      {/* Edit Operations */}
      <div className="toolbar-section edit-operations">
        <button
          className="toolbar-button icon-only"
          onClick={onUndo}
          disabled={!canUndo || !hasActiveFile}
          title="Undo (Ctrl+Z)"
        >
          <Undo size={16} />
        </button>

        <button
          className="toolbar-button icon-only"
          onClick={onRedo}
          disabled={!canRedo || !hasActiveFile}
          title="Redo (Ctrl+Y)"
        >
          <Redo size={16} />
        </button>

        <div className="toolbar-subseparator" />

        <button
          className="toolbar-button icon-only"
          onClick={onCut}
          disabled={!hasActiveFile}
          title="Cut (Ctrl+X)"
        >
          <Scissors size={16} />
        </button>

        <button
          className="toolbar-button icon-only"
          onClick={onCopy}
          disabled={!hasActiveFile}
          title="Copy (Ctrl+C)"
        >
          <Copy size={16} />
        </button>

        <button
          className="toolbar-button icon-only"
          onClick={onPaste}
          disabled={!hasActiveFile}
          title="Paste (Ctrl+V)"
        >
          <Clipboard size={16} />
        </button>

        <div className="toolbar-subseparator" />

        <button
          className="toolbar-button icon-only"
          onClick={onFind}
          disabled={!hasActiveFile}
          title="Find (Ctrl+F)"
        >
          <Search size={16} />
        </button>
      </div>

      <div className="toolbar-separator" />

      {/* Compilation */}
      <div className="toolbar-section compilation">
        <button
          className={`toolbar-button compile-button ${isCompiling ? 'compiling' : ''}`}
          onClick={onCompile}
          disabled={isCompiling}
          title={isCompiling ? 'Compiling...' : 'Compile & Run (F5)'}
        >
          {isCompiling ? (
            <>
              <Square size={16} className="stop-icon" />
              <span className="button-text">Compiling...</span>
            </>
          ) : (
            <>
              <Play size={16} />
              <span className="button-text">Run</span>
            </>
          )}
        </button>
      </div>

      {/* Spacer */}
      <div className="toolbar-spacer" />

      {/* Right Side Controls */}
      <div className="toolbar-section right-controls">
        {/* Theme Toggle */}
        <button
          className="toolbar-button icon-only"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'vs-dark' ? 'Light' : 'Dark'} Theme`}
        >
          {theme === 'vs-dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* More Menu */}
        <div className="more-menu-container">
          <button
            className="toolbar-button icon-only"
            onClick={handleMoreToggle}
            title="More Options"
          >
            <MoreHorizontal size={16} />
          </button>

          {showMoreMenu && (
            <>
              <div className="menu-overlay" onClick={closeMoreMenu} />
              <div className="more-menu">
                <div className="menu-item" onClick={() => { onSettings(); closeMoreMenu(); }}>
                  <Settings size={14} />
                  <span>Settings</span>
                  <span className="menu-shortcut">Ctrl+,</span>
                </div>
                
                <div className="menu-separator" />
                
                <div className="menu-item" onClick={() => { onNewFile(); closeMoreMenu(); }}>
                  <Plus size={14} />
                  <span>New File</span>
                  <span className="menu-shortcut">Ctrl+N</span>
                </div>
                
                <div className="menu-item" onClick={() => { onOpenFile(); closeMoreMenu(); }}>
                  <FolderOpen size={14} />
                  <span>Open File</span>
                  <span className="menu-shortcut">Ctrl+O</span>
                </div>
                
                <div className="menu-separator" />
                
                <div className="menu-item" onClick={() => { /* Handle about */; closeMoreMenu(); }}>
                  <span>About Snappy IDE</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
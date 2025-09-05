import { useEffect, useCallback } from 'react';

const useKeyboardShortcuts = ({
  onNewFile,
  onOpenFile,
  onSaveFile,
  onCompile,
  onToggleTheme,
  onFind,
  onUndo,
  onRedo,
  onCopy,
  onCut,
  onPaste,
  onCloseTab,
  activeFile
}) => {
  const handleKeyDown = useCallback((event) => {
    const { ctrlKey, metaKey, shiftKey, altKey, key, code } = event;
    const isCtrlOrCmd = ctrlKey || metaKey;

    // Ignore shortcuts when typing in input fields
    const activeElement = document.activeElement;
    const isInputField = activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.contentEditable === 'true' ||
      activeElement.className?.includes('monaco-editor')
    );

    // Allow some shortcuts even in input fields
    const allowInInputFields = [
      'KeyS', 'KeyO', 'KeyN', 'KeyZ', 'KeyY', 'KeyC', 'KeyX', 'KeyV', 'KeyF'
    ];

    if (isInputField && !allowInInputFields.includes(code)) {
      return;
    }

    // File operations
    if (isCtrlOrCmd && !shiftKey && !altKey) {
      switch (key.toLowerCase()) {
        case 'n':
          event.preventDefault();
          onNewFile?.();
          break;
        
        case 'o':
          event.preventDefault();
          onOpenFile?.();
          break;
        
        case 's':
          event.preventDefault();
          onSaveFile?.();
          break;
        
        case 'w':
          event.preventDefault();
          if (activeFile) {
            onCloseTab?.(activeFile);
          }
          break;
        
        case 'f':
          event.preventDefault();
          onFind?.();
          break;
        
        case 'z':
          event.preventDefault();
          onUndo?.();
          break;
        
        case 'y':
          event.preventDefault();
          onRedo?.();
          break;
        
        case 'c':
          // Allow default copy behavior in Monaco editor
          if (!isInputField) {
            event.preventDefault();
            onCopy?.();
          }
          break;
        
        case 'x':
          // Allow default cut behavior in Monaco editor
          if (!isInputField) {
            event.preventDefault();
            onCut?.();
          }
          break;
        
        case 'v':
          // Allow default paste behavior in Monaco editor
          if (!isInputField) {
            event.preventDefault();
            onPaste?.();
          }
          break;
        
        case ',':
          event.preventDefault();
          // Open settings (future implementation)
          break;
        
        case '`':
          event.preventDefault();
          // Focus terminal (future implementation)
          break;
      }
    }

    // Compilation shortcut
    if (key === 'F5' && !ctrlKey && !metaKey && !shiftKey && !altKey) {
      event.preventDefault();
      onCompile?.();
    }

    // Theme toggle shortcut
    if (isCtrlOrCmd && shiftKey && key.toLowerCase() === 't') {
      event.preventDefault();
      onToggleTheme?.();
    }

    // Advanced shortcuts with Ctrl+Shift
    if (isCtrlOrCmd && shiftKey && !altKey) {
      switch (key.toLowerCase()) {
        case 'p':
          event.preventDefault();
          // Command palette (future implementation)
          break;
        
        case 'e':
          event.preventDefault();
          // Focus file explorer (future implementation)
          break;
        
        case 'j':
          event.preventDefault();
          // Focus terminal (future implementation)
          break;
        
        case 'n':
          event.preventDefault();
          // New window (future implementation)
          break;
      }
    }

    // Function keys
    switch (code) {
      case 'F1':
        event.preventDefault();
        // Help (future implementation)
        break;
      
      case 'F2':
        event.preventDefault();
        // Rename (future implementation)
        break;
      
      case 'F3':
        event.preventDefault();
        // Find next (future implementation)
        break;
      
      case 'F11':
        event.preventDefault();
        // Toggle fullscreen (future implementation)
        break;
      
      case 'F12':
        event.preventDefault();
        // Developer tools (future implementation)
        break;
    }

    // Escape key
    if (key === 'Escape') {
      // Close modals, search, etc. (future implementation)
    }
  }, [
    onNewFile, onOpenFile, onSaveFile, onCompile, onToggleTheme,
    onFind, onUndo, onRedo, onCopy, onCut, onPaste, onCloseTab, activeFile
  ]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Return shortcut information for UI display
  return {
    shortcuts: {
      'New File': 'Ctrl+N',
      'Open File': 'Ctrl+O',
      'Save File': 'Ctrl+S',
      'Close Tab': 'Ctrl+W',
      'Find': 'Ctrl+F',
      'Undo': 'Ctrl+Z',
      'Redo': 'Ctrl+Y',
      'Copy': 'Ctrl+C',
      'Cut': 'Ctrl+X',
      'Paste': 'Ctrl+V',
      'Compile & Run': 'F5',
      'Toggle Theme': 'Ctrl+Shift+T',
      'Settings': 'Ctrl+,',
      'Command Palette': 'Ctrl+Shift+P',
      'Focus Explorer': 'Ctrl+Shift+E',
      'Focus Terminal': 'Ctrl+Shift+J',
    }
  };
};

export default useKeyboardShortcuts;
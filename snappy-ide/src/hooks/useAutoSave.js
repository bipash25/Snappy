import { useEffect, useRef, useCallback } from 'react';

const useAutoSave = (activeFile, openFiles, setOpenFiles, setActiveFile, autoSaveEnabled = true, autoSaveInterval = 30000) => {
  const autoSaveTimerRef = useRef(null);
  const lastSavedContentRef = useRef('');

  // Auto-save function
  const performAutoSave = useCallback(async () => {
    if (!activeFile || !activeFile.isDirty || activeFile.path === 'untitled') {
      return false;
    }

    // Don't auto-save if content hasn't changed since last save
    if (activeFile.content === lastSavedContentRef.current) {
      return false;
    }

    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('write_file', { 
        path: activeFile.path, 
        content: activeFile.content 
      });
      
      // Update file state to mark as clean
      const updatedFiles = openFiles.map(f => 
        f === activeFile ? { ...f, isDirty: false } : f
      );
      setOpenFiles(updatedFiles);
      setActiveFile({ ...activeFile, isDirty: false });
      
      // Store last saved content
      lastSavedContentRef.current = activeFile.content;
      
      return true;
    } catch (error) {
      console.error('Auto-save failed:', error);
      return false;
    }
  }, [activeFile, openFiles, setOpenFiles, setActiveFile]);

  // Set up auto-save timer
  useEffect(() => {
    if (!autoSaveEnabled || !activeFile || !activeFile.isDirty || activeFile.path === 'untitled') {
      // Clear any existing timer
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      return;
    }

    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    // Set new timer
    autoSaveTimerRef.current = setTimeout(() => {
      performAutoSave();
    }, autoSaveInterval);

    // Cleanup function
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [activeFile, autoSaveEnabled, autoSaveInterval, performAutoSave]);

  // Update last saved content when file changes
  useEffect(() => {
    if (activeFile && !activeFile.isDirty) {
      lastSavedContentRef.current = activeFile.content;
    }
  }, [activeFile]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  return {
    performAutoSave,
    isAutoSaveActive: autoSaveTimerRef.current !== null
  };
};

export default useAutoSave;
import { useState, useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { 
  Folder, 
  FolderOpen, 
  File, 
  FileText, 
  Code, 
  Settings,
  Plus,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';
import FileNode from './FileNode';
import ContextMenu from './ContextMenu';
import './FileExplorer.css';

const FileExplorer = ({ currentDirectory, onFileSelect, onDirectoryChange }) => {
  const [fileTree, setFileTree] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [selectedPath, setSelectedPath] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileExplorerRef = useRef(null);

  // Load directory contents
  const loadDirectory = async (path) => {
    if (!path) return [];
    
    try {
      setLoading(true);
      setError(null);
      const files = await invoke('list_directory', { path });
      
      // Sort: directories first, then files, alphabetically
      return files.sort((a, b) => {
        if (a.is_dir !== b.is_dir) {
          return a.is_dir ? -1 : 1;
        }
        return a.name.localeCompare(b.name, undefined, { numeric: true });
      });
    } catch (err) {
      console.error('Failed to load directory:', err);
      setError(`Failed to load directory: ${err}`);
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Initialize file tree
  useEffect(() => {
    const initializeFileTree = async () => {
      if (currentDirectory) {
        const files = await loadDirectory(currentDirectory);
        setFileTree(files);
      }
    };

    initializeFileTree();
  }, [currentDirectory]);

  // Handle folder expansion/collapse
  const toggleFolder = async (folderPath) => {
    const newExpanded = new Set(expandedFolders);
    
    if (newExpanded.has(folderPath)) {
      newExpanded.delete(folderPath);
    } else {
      newExpanded.add(folderPath);
      
      // Load folder contents if not already loaded
      const files = await loadDirectory(folderPath);
      setFileTree(prevTree => {
        const updateTree = (items) => {
          return items.map(item => {
            if (item.path === folderPath && item.is_dir) {
              return { ...item, children: files };
            } else if (item.children) {
              return { ...item, children: updateTree(item.children) };
            }
            return item;
          });
        };
        return updateTree(prevTree);
      });
    }
    
    setExpandedFolders(newExpanded);
  };

  // Handle file/folder selection
  const handleSelect = (item) => {
    setSelectedPath(item.path);
    
    if (item.is_file) {
      onFileSelect?.(item.path);
    } else if (item.is_dir) {
      toggleFolder(item.path);
    }
  };

  // Handle context menu
  const handleContextMenu = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item: item
    });
  };

  // Close context menu
  const closeContextMenu = () => {
    setContextMenu(null);
  };

  // Handle context menu actions
  const handleContextAction = async (action, item) => {
    try {
      switch (action) {
        case 'new-file':
          await createNewFile(item?.path || currentDirectory);
          break;
        case 'new-folder':
          await createNewFolder(item?.path || currentDirectory);
          break;
        case 'delete':
          await deleteItem(item.path);
          break;
        case 'rename':
          await renameItem(item.path);
          break;
        case 'refresh':
          await refreshDirectory(item?.path || currentDirectory);
          break;
      }
    } catch (err) {
      setError(`Action failed: ${err}`);
    }
    closeContextMenu();
  };

  // Create new file
  const createNewFile = async (parentPath) => {
    const fileName = prompt('Enter file name:');
    if (!fileName) return;
    
    const filePath = `${parentPath}/${fileName}`;
    await invoke('create_file', { path: filePath });
    await refreshDirectory(parentPath);
  };

  // Create new folder
  const createNewFolder = async (parentPath) => {
    const folderName = prompt('Enter folder name:');
    if (!folderName) return;
    
    const folderPath = `${parentPath}/${folderName}`;
    await invoke('create_directory', { path: folderPath });
    await refreshDirectory(parentPath);
  };

  // Delete item
  const deleteItem = async (itemPath) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    await invoke('delete_file', { path: itemPath });
    await refreshDirectory(currentDirectory);
  };

  // Rename item
  const renameItem = async (itemPath) => {
    const currentName = itemPath.split('/').pop();
    const newName = prompt('Enter new name:', currentName);
    if (!newName || newName === currentName) return;
    
    const parentPath = itemPath.split('/').slice(0, -1).join('/');
    const newPath = `${parentPath}/${newName}`;
    
    // For simplicity, we'll copy and delete (Tauri doesn't have move)
    const content = await invoke('read_file', { path: itemPath });
    await invoke('write_file', { path: newPath, content });
    await invoke('delete_file', { path: itemPath });
    await refreshDirectory(currentDirectory);
  };

  // Refresh directory
  const refreshDirectory = async (path = currentDirectory) => {
    const files = await loadDirectory(path);
    if (path === currentDirectory) {
      setFileTree(files);
    }
  };

  // Get file icon based on extension
  const getFileIcon = (fileName, isDir) => {
    if (isDir) {
      return <Folder size={16} className="file-icon folder-icon" />;
    }
    
    const ext = fileName.split('.').pop()?.toLowerCase();
    const iconMap = {
      'c': <Code size={16} className="file-icon c-icon" />,
      'cpp': <Code size={16} className="file-icon cpp-icon" />,
      'cc': <Code size={16} className="file-icon cpp-icon" />,
      'cxx': <Code size={16} className="file-icon cpp-icon" />,
      'h': <FileText size={16} className="file-icon header-icon" />,
      'hpp': <FileText size={16} className="file-icon header-icon" />,
      'txt': <FileText size={16} className="file-icon text-icon" />,
      'md': <FileText size={16} className="file-icon markdown-icon" />
    };
    
    return iconMap[ext] || <File size={16} className="file-icon default-icon" />;
  };

  // Handle directory picker
  const handleOpenDirectory = async () => {
    try {
      const { open } = await import('@tauri-apps/plugin-dialog');
      const selected = await open({
        directory: true,
        multiple: false
      });
      
      if (selected) {
        onDirectoryChange?.(selected);
      }
    } catch (err) {
      setError(`Failed to open directory: ${err}`);
    }
  };

  // Click outside to close context menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (contextMenu && !e.target.closest('.context-menu')) {
        closeContextMenu();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [contextMenu]);

  return (
    <div className="file-explorer" ref={fileExplorerRef}>
      {/* Header */}
      <div className="file-explorer-header">
        <div className="header-title">
          <Folder size={16} />
          <span>Explorer</span>
        </div>
        <div className="header-actions">
          <button 
            className="icon-button"
            onClick={() => handleContextAction('new-file')}
            title="New File"
          >
            <Plus size={14} />
          </button>
          <button 
            className="icon-button"
            onClick={() => handleContextAction('refresh')}
            title="Refresh"
          >
            <RefreshCw size={14} />
          </button>
          <button 
            className="icon-button"
            onClick={handleOpenDirectory}
            title="Open Folder"
          >
            <FolderOpen size={14} />
          </button>
        </div>
      </div>

      {/* Directory Path */}
      {currentDirectory && (
        <div className="current-directory">
          <span className="directory-path" title={currentDirectory}>
            {currentDirectory.split('/').pop() || currentDirectory}
          </span>
        </div>
      )}

      {/* File Tree */}
      <div className="file-tree">
        {loading && (
          <div className="loading-indicator">
            <RefreshCw size={16} className="spinning" />
            <span>Loading...</span>
          </div>
        )}

        {error && (
          <div className="error-message">
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && fileTree.length === 0 && (
          <div className="empty-directory">
            <Folder size={32} className="empty-icon" />
            <p>No files or folders</p>
            <button onClick={handleOpenDirectory} className="open-folder-btn">
              Open Folder
            </button>
          </div>
        )}

        {!loading && fileTree.length > 0 && (
          <div className="file-list">
            {fileTree.map((item) => (
              <FileNode
                key={item.path}
                item={item}
                isSelected={selectedPath === item.path}
                isExpanded={expandedFolders.has(item.path)}
                onSelect={handleSelect}
                onContextMenu={handleContextMenu}
                getFileIcon={getFileIcon}
                level={0}
              />
            ))}
          </div>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          item={contextMenu.item}
          onAction={handleContextAction}
          onClose={closeContextMenu}
        />
      )}
    </div>
  );
};

export default FileExplorer;
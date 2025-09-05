import { useEffect, useRef } from 'react';
import { 
  Plus, 
  FolderPlus, 
  Trash2, 
  Edit3, 
  RefreshCw,
  File,
  Folder
} from 'lucide-react';

const ContextMenu = ({ x, y, item, onAction, onClose }) => {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Adjust menu position to stay within viewport
  useEffect(() => {
    if (menuRef.current) {
      const menu = menuRef.current;
      const rect = menu.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let adjustedX = x;
      let adjustedY = y;

      if (x + rect.width > viewportWidth) {
        adjustedX = viewportWidth - rect.width - 10;
      }

      if (y + rect.height > viewportHeight) {
        adjustedY = viewportHeight - rect.height - 10;
      }

      menu.style.left = `${Math.max(10, adjustedX)}px`;
      menu.style.top = `${Math.max(10, adjustedY)}px`;
    }
  }, [x, y]);

  const handleAction = (action) => {
    onAction(action, item);
    onClose();
  };

  const menuItems = [
    {
      id: 'new-file',
      label: 'New File',
      icon: <File size={14} />,
      shortcut: 'Ctrl+N',
      show: true
    },
    {
      id: 'new-folder',
      label: 'New Folder',
      icon: <FolderPlus size={14} />,
      show: true
    },
    {
      id: 'separator-1',
      type: 'separator',
      show: true
    },
    {
      id: 'rename',
      label: 'Rename',
      icon: <Edit3 size={14} />,
      shortcut: 'F2',
      show: item !== null
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: <Trash2 size={14} />,
      shortcut: 'Del',
      show: item !== null,
      danger: true
    },
    {
      id: 'separator-2',
      type: 'separator',
      show: true
    },
    {
      id: 'refresh',
      label: 'Refresh',
      icon: <RefreshCw size={14} />,
      shortcut: 'F5',
      show: true
    }
  ];

  const visibleItems = menuItems.filter(menuItem => menuItem.show);

  return (
    <div
      ref={menuRef}
      className="context-menu"
      style={{
        position: 'fixed',
        left: x,
        top: y,
        zIndex: 1000
      }}
    >
      <div className="context-menu-content">
        {visibleItems.map((menuItem) => {
          if (menuItem.type === 'separator') {
            return <div key={menuItem.id} className="context-menu-separator" />;
          }

          return (
            <div
              key={menuItem.id}
              className={`context-menu-item ${menuItem.danger ? 'danger' : ''}`}
              onClick={() => handleAction(menuItem.id)}
            >
              <div className="menu-item-icon">
                {menuItem.icon}
              </div>
              <span className="menu-item-label">
                {menuItem.label}
              </span>
              {menuItem.shortcut && (
                <span className="menu-item-shortcut">
                  {menuItem.shortcut}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ContextMenu;
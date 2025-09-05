import { useState, useRef, useEffect } from 'react';
import { X, Circle, Dot } from 'lucide-react';
import './EditorTabs.css';

const EditorTabs = ({ files, activeFile, onTabClick, onTabClose }) => {
  const [draggedTab, setDraggedTab] = useState(null);
  const [dragOverTab, setDragOverTab] = useState(null);
  const tabsContainerRef = useRef(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Update scroll buttons visibility
  useEffect(() => {
    const updateScrollButtons = () => {
      if (tabsContainerRef.current) {
        const container = tabsContainerRef.current;
        setCanScrollLeft(container.scrollLeft > 0);
        setCanScrollRight(
          container.scrollLeft < container.scrollWidth - container.clientWidth
        );
      }
    };

    updateScrollButtons();
    
    const container = tabsContainerRef.current;
    if (container) {
      container.addEventListener('scroll', updateScrollButtons);
      window.addEventListener('resize', updateScrollButtons);
      
      return () => {
        container.removeEventListener('scroll', updateScrollButtons);
        window.removeEventListener('resize', updateScrollButtons);
      };
    }
  }, [files]);

  // Scroll tabs container
  const scrollTabs = (direction) => {
    if (tabsContainerRef.current) {
      const scrollAmount = 120;
      const newScrollPosition = direction === 'left' 
        ? Math.max(0, scrollPosition - scrollAmount)
        : scrollPosition + scrollAmount;
      
      tabsContainerRef.current.scrollTo({
        left: newScrollPosition,
        behavior: 'smooth'
      });
      setScrollPosition(newScrollPosition);
    }
  };

  // Handle tab drag start
  const handleDragStart = (e, file) => {
    setDraggedTab(file);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', ''); // For Firefox compatibility
  };

  // Handle drag over
  const handleDragOver = (e, file) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverTab(file);
  };

  // Handle drag leave
  const handleDragLeave = () => {
    setDragOverTab(null);
  };

  // Handle drop
  const handleDrop = (e, targetFile) => {
    e.preventDefault();
    setDragOverTab(null);
    
    if (draggedTab && draggedTab !== targetFile) {
      // In a real implementation, you would reorder the files array
      // For now, we'll just clear the drag state
      console.log('Would reorder tabs:', draggedTab.name, 'to', targetFile.name);
    }
    
    setDraggedTab(null);
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDraggedTab(null);
    setDragOverTab(null);
  };

  // Handle tab click
  const handleTabClick = (e, file) => {
    e.preventDefault();
    onTabClick(file);
  };

  // Handle tab close
  const handleTabClose = (e, file) => {
    e.preventDefault();
    e.stopPropagation();
    onTabClose(file);
  };

  // Handle middle mouse button click (close tab)
  const handleTabMouseDown = (e, file) => {
    if (e.button === 1) { // Middle mouse button
      e.preventDefault();
      onTabClose(file);
    }
  };

  // Get file icon based on extension
  const getFileIcon = (fileName) => {
    if (!fileName) return <Circle size={12} className="file-icon default" />;
    
    const ext = fileName.split('.').pop()?.toLowerCase();
    const iconClass = `file-icon ${ext || 'default'}`;
    
    return <Circle size={12} className={iconClass} />;
  };

  // Get tab display name (handle long names)
  const getDisplayName = (fileName) => {
    if (!fileName) return 'Untitled';
    
    if (fileName.length > 20) {
      const ext = fileName.split('.').pop();
      const name = fileName.slice(0, fileName.lastIndexOf('.'));
      if (name.length > 15) {
        return `${name.slice(0, 12)}...${ext ? `.${ext}` : ''}`;
      }
    }
    
    return fileName;
  };

  if (!files || files.length === 0) {
    return (
      <div className="editor-tabs empty">
        <div className="empty-tabs-message">
          No files open
        </div>
      </div>
    );
  }

  return (
    <div className="editor-tabs">
      {/* Scroll Left Button */}
      {canScrollLeft && (
        <button 
          className="tab-scroll-button left"
          onClick={() => scrollTabs('left')}
          title="Scroll tabs left"
        >
          ‹
        </button>
      )}

      {/* Tabs Container */}
      <div 
        ref={tabsContainerRef}
        className="tabs-container"
        onScroll={(e) => setScrollPosition(e.target.scrollLeft)}
      >
        <div className="tabs-list">
          {files.map((file, index) => {
            const isActive = activeFile && activeFile.path === file.path;
            const isDragged = draggedTab && draggedTab.path === file.path;
            const isDraggedOver = dragOverTab && dragOverTab.path === file.path;
            
            return (
              <div
                key={file.path || `untitled-${index}`}
                className={`editor-tab ${isActive ? 'active' : ''} ${isDragged ? 'dragged' : ''} ${isDraggedOver ? 'drag-over' : ''}`}
                draggable
                onDragStart={(e) => handleDragStart(e, file)}
                onDragOver={(e) => handleDragOver(e, file)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, file)}
                onDragEnd={handleDragEnd}
                onClick={(e) => handleTabClick(e, file)}
                onMouseDown={(e) => handleTabMouseDown(e, file)}
                title={file.path || 'Untitled file'}
              >
                {/* File Icon */}
                <div className="tab-icon">
                  {getFileIcon(file.name)}
                </div>

                {/* File Name */}
                <span className="tab-name">
                  {getDisplayName(file.name)}
                </span>

                {/* Dirty Indicator */}
                {file.isDirty && (
                  <div className="dirty-indicator">
                    <Dot size={16} className="dirty-dot" />
                  </div>
                )}

                {/* Close Button */}
                <button
                  className="tab-close-button"
                  onClick={(e) => handleTabClose(e, file)}
                  title="Close file"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scroll Right Button */}
      {canScrollRight && (
        <button 
          className="tab-scroll-button right"
          onClick={() => scrollTabs('right')}
          title="Scroll tabs right"
        >
          ›
        </button>
      )}

      {/* Tab Actions */}
      <div className="tab-actions">
        <button 
          className="tab-action-button"
          onClick={() => {/* Handle show all tabs */}}
          title="Show all tabs"
        >
          ⋯
        </button>
      </div>
    </div>
  );
};

export default EditorTabs;
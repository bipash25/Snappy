import { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

const FileNode = ({ 
  item, 
  isSelected, 
  isExpanded, 
  onSelect, 
  onContextMenu, 
  getFileIcon,
  level = 0 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(item);
  };

  const handleContextMenu = (e) => {
    e.stopPropagation();
    onContextMenu(e, item);
  };

  const indentStyle = {
    paddingLeft: `${level * 16 + 8}px`
  };

  return (
    <div className="file-node-container">
      <div
        className={`file-node ${isSelected ? 'selected' : ''} ${isHovered ? 'hovered' : ''}`}
        style={indentStyle}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Expand/Collapse Icon for Directories */}
        <div className="expand-icon">
          {item.is_dir ? (
            isExpanded ? (
              <ChevronDown size={16} className="chevron expanded" />
            ) : (
              <ChevronRight size={16} className="chevron collapsed" />
            )
          ) : (
            <span className="chevron-spacer" />
          )}
        </div>

        {/* File/Folder Icon */}
        <div className="file-icon-container">
          {getFileIcon(item.name, item.is_dir)}
        </div>

        {/* File/Folder Name */}
        <span className="file-name" title={item.name}>
          {item.name}
        </span>
      </div>

      {/* Render Children if Directory is Expanded */}
      {item.is_dir && isExpanded && item.children && (
        <div className="file-node-children">
          {item.children.map((child) => (
            <FileNode
              key={child.path}
              item={child}
              isSelected={isSelected}
              isExpanded={isExpanded}
              onSelect={onSelect}
              onContextMenu={onContextMenu}
              getFileIcon={getFileIcon}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileNode;
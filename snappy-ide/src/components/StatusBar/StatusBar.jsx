import { useState, useEffect } from 'react';
import { 
  FileText, 
  Code, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Zap,
  GitBranch,
  Settings
} from 'lucide-react';
import './StatusBar.css';

const StatusBar = ({ 
  activeFile, 
  isCompiling, 
  compilationStatus, 
  lineCount, 
  cursorPosition, 
  encoding = 'UTF-8',
  language,
  theme 
}) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getCompilationStatusIcon = () => {
    if (isCompiling) {
      return <Clock size={14} className="spinning" />;
    }
    
    switch (compilationStatus) {
      case 'success':
        return <CheckCircle size={14} className="status-success" />;
      case 'error':
        return <XCircle size={14} className="status-error" />;
      default:
        return <Zap size={14} className="status-idle" />;
    }
  };

  const getCompilationStatusText = () => {
    if (isCompiling) {
      return 'Compiling...';
    }
    
    switch (compilationStatus) {
      case 'success':
        return 'Build Success';
      case 'error':
        return 'Build Error';
      default:
        return 'Ready';
    }
  };

  const getLanguageIcon = () => {
    switch (language) {
      case 'c':
        return <Code size={14} className="lang-c" />;
      case 'cpp':
        return <Code size={14} className="lang-cpp" />;
      default:
        return <FileText size={14} />;
    }
  };

  const formatFileSize = (size) => {
    if (!size) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let index = 0;
    let fileSize = size;
    
    while (fileSize >= 1024 && index < units.length - 1) {
      fileSize /= 1024;
      index++;
    }
    
    return `${fileSize.toFixed(index > 0 ? 1 : 0)} ${units[index]}`;
  };

  return (
    <div className="status-bar">
      {/* Left Section - File Info */}
      <div className="status-section status-left">
        <div className="status-item">
          {getCompilationStatusIcon()}
          <span className="status-text">{getCompilationStatusText()}</span>
        </div>
        
        {activeFile && (
          <>
            <div className="status-separator"></div>
            <div className="status-item">
              {getLanguageIcon()}
              <span className="status-text">
                {language?.toUpperCase() || 'Plain Text'}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Center Section - File Details */}
      <div className="status-section status-center">
        {activeFile && (
          <>
            <div className="status-item">
              <FileText size={14} />
              <span className="status-text">
                {activeFile.name}
                {activeFile.isDirty && (
                  <span className="file-dirty-indicator"> •</span>
                )}
              </span>
            </div>
            
            <div className="status-separator"></div>
            
            <div className="status-item">
              <span className="status-text">
                Lines: {lineCount || 0}
              </span>
            </div>
            
            {cursorPosition && (
              <>
                <div className="status-separator"></div>
                <div className="status-item">
                  <span className="status-text">
                    Ln {cursorPosition.line}, Col {cursorPosition.column}
                  </span>
                </div>
              </>
            )}
            
            <div className="status-separator"></div>
            <div className="status-item">
              <span className="status-text">{encoding}</span>
            </div>
          </>
        )}
      </div>

      {/* Right Section - System Info */}
      <div className="status-section status-right">
        <div className="status-item">
          <GitBranch size={14} />
          <span className="status-text">main</span>
        </div>
        
        <div className="status-separator"></div>
        
        <div className="status-item">
          <Settings size={14} />
          <span className="status-text">{theme === 'vs-dark' ? 'Dark' : 'Light'}</span>
        </div>
        
        <div className="status-separator"></div>
        
        <div className="status-item">
          <Clock size={14} />
          <span className="status-text">
            {time.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatusBar;
import { useState, useRef, useEffect } from 'react';
import { 
  Terminal as TerminalIcon, 
  X, 
  Copy, 
  Trash2, 
  ChevronUp, 
  ChevronDown,
  Square
} from 'lucide-react';
import AnsiRenderer from './AnsiRenderer';
import './Terminal.css';

const Terminal = ({ output, onClear, isCompiling }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [fontSize, setFontSize] = useState(13);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const outputRef = useRef(null);
  const terminalRef = useRef(null);

  // Auto-scroll to bottom when new output arrives
  useEffect(() => {
    if (isAtBottom && outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output, isAtBottom]);

  // Handle scroll to detect if user is at bottom
  const handleScroll = () => {
    if (outputRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = outputRef.current;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 5;
      setIsAtBottom(atBottom);
    }
  };

  // Copy output to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      // Could show a toast notification here
    } catch (err) {
      console.error('Failed to copy output:', err);
    }
  };

  // Scroll to bottom
  const scrollToBottom = () => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
      setIsAtBottom(true);
    }
  };

  // Increase font size
  const increaseFontSize = () => {
    setFontSize(prev => Math.min(prev + 1, 20));
  };

  // Decrease font size
  const decreaseFontSize = () => {
    setFontSize(prev => Math.max(prev - 1, 8));
  };

  // Reset font size
  const resetFontSize = () => {
    setFontSize(13);
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (terminalRef.current && terminalRef.current.contains(e.target)) {
        if (e.ctrlKey) {
          switch (e.key) {
            case '+':
            case '=':
              e.preventDefault();
              increaseFontSize();
              break;
            case '-':
              e.preventDefault();
              decreaseFontSize();
              break;
            case '0':
              e.preventDefault();
              resetFontSize();
              break;
            case 'c':
              if (e.shiftKey) {
                e.preventDefault();
                handleCopy();
              }
              break;
            case 'l':
              e.preventDefault();
              onClear?.();
              break;
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClear]);

  // Parse output into lines with timestamps
  const parseOutput = (text) => {
    if (!text) return [];
    
    const lines = text.split('\n');
    return lines.map((line, index) => ({
      id: index,
      content: line,
      timestamp: new Date(),
      type: getLineType(line)
    }));
  };

  // Determine line type for styling
  const getLineType = (line) => {
    const lowerLine = line.toLowerCase();
    
    if (lowerLine.includes('error')) return 'error';
    if (lowerLine.includes('warning')) return 'warning';
    if (lowerLine.includes('success') || lowerLine.includes('✅')) return 'success';
    if (line.startsWith('====')) return 'separator';
    if (lowerLine.includes('compiling') || lowerLine.includes('running')) return 'info';
    
    return 'default';
  };

  const outputLines = parseOutput(output);

  return (
    <div 
      ref={terminalRef}
      className={`terminal ${isExpanded ? 'expanded' : 'collapsed'}`}
    >
      {/* Terminal Header */}
      <div className="terminal-header">
        <div className="terminal-title">
          <TerminalIcon size={14} />
          <span>Terminal</span>
          {isCompiling && (
            <div className="compilation-indicator">
              <Square size={8} className="compiling-icon" />
              <span>Compiling...</span>
            </div>
          )}
        </div>
        
        <div className="terminal-actions">
          <button
            className="terminal-action-btn"
            onClick={scrollToBottom}
            title="Scroll to bottom"
            disabled={isAtBottom}
          >
            <ChevronDown size={14} />
          </button>
          
          <button
            className="terminal-action-btn"
            onClick={handleCopy}
            title="Copy output (Ctrl+Shift+C)"
            disabled={!output}
          >
            <Copy size={14} />
          </button>
          
          <button
            className="terminal-action-btn"
            onClick={onClear}
            title="Clear terminal (Ctrl+L)"
            disabled={!output}
          >
            <Trash2 size={14} />
          </button>
          
          <div className="font-size-controls">
            <button
              className="terminal-action-btn"
              onClick={decreaseFontSize}
              title="Decrease font size (Ctrl+-)"
            >
              -
            </button>
            <span className="font-size-display">{fontSize}</span>
            <button
              className="terminal-action-btn"
              onClick={increaseFontSize}
              title="Increase font size (Ctrl++)"
            >
              +
            </button>
          </div>
          
          <button
            className="terminal-action-btn expand-toggle"
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse terminal' : 'Expand terminal'}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>
      </div>

      {/* Terminal Content */}
      {isExpanded && (
        <div className="terminal-content">
          <div 
            ref={outputRef}
            className="terminal-output"
            onScroll={handleScroll}
            style={{ fontSize: `${fontSize}px` }}
          >
            {outputLines.length === 0 ? (
              <div className="terminal-welcome">
                <TerminalIcon size={32} className="welcome-icon" />
                <p>Terminal output will appear here</p>
                <p className="welcome-hint">
                  Compile and run your code to see results
                </p>
              </div>
            ) : (
              <div className="output-lines">
                {outputLines.map((line) => (
                  <div
                    key={line.id}
                    className={`output-line ${line.type}`}
                  >
                    <AnsiRenderer content={line.content} />
                  </div>
                ))}
              </div>
            )}
            
            {/* Compilation Indicator */}
            {isCompiling && (
              <div className="output-line info">
                <span className="compilation-spinner">⚙</span>
                <AnsiRenderer content="Compilation in progress..." />
              </div>
            )}
          </div>

          {/* Scroll to Bottom Button */}
          {!isAtBottom && (
            <button
              className="scroll-to-bottom"
              onClick={scrollToBottom}
              title="Scroll to bottom"
            >
              <ChevronDown size={16} />
              New output
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Terminal;
import { useMemo } from 'react';

const AnsiRenderer = ({ content }) => {
  // ANSI escape code patterns
  const ansiPattern = /\x1b\[[0-9;]*m/g;
  
  // Parse ANSI codes and convert to React elements
  const parseAnsiContent = (text) => {
    if (!text) return [];
    
    const parts = [];
    let currentIndex = 0;
    let currentStyles = new Set();
    
    // ANSI color code mappings
    const colorMap = {
      '30': 'ansi-black',
      '31': 'ansi-red',
      '32': 'ansi-green',
      '33': 'ansi-yellow',
      '34': 'ansi-blue',
      '35': 'ansi-magenta',
      '36': 'ansi-cyan',
      '37': 'ansi-white',
      '90': 'ansi-bright-black',
      '91': 'ansi-bright-red',
      '92': 'ansi-bright-green',
      '93': 'ansi-bright-yellow',
      '94': 'ansi-bright-blue',
      '95': 'ansi-bright-magenta',
      '96': 'ansi-bright-cyan',
      '97': 'ansi-bright-white'
    };
    
    const styleMap = {
      '1': 'ansi-bold',
      '2': 'ansi-dim',
      '3': 'ansi-italic',
      '4': 'ansi-underline',
      '7': 'ansi-reverse',
      '9': 'ansi-strikethrough'
    };
    
    // Find all ANSI escape sequences
    const matches = [...text.matchAll(/\x1b\[([0-9;]*)m/g)];
    
    matches.forEach((match, index) => {
      const beforeMatch = text.slice(currentIndex, match.index);
      
      // Add text before this ANSI code
      if (beforeMatch) {
        parts.push({
          type: 'text',
          content: beforeMatch,
          styles: new Set(currentStyles),
          key: `text-${index}-${currentIndex}`
        });
      }
      
      // Process ANSI code
      const codes = match[1].split(';').filter(code => code !== '');
      
      codes.forEach(code => {
        if (code === '0') {
          // Reset all styles
          currentStyles.clear();
        } else if (colorMap[code]) {
          // Remove any existing color classes
          currentStyles.forEach(style => {
            if (style.startsWith('ansi-') && (style.includes('red') || style.includes('green') || style.includes('blue') || style.includes('yellow') || style.includes('magenta') || style.includes('cyan') || style.includes('white') || style.includes('black'))) {
              currentStyles.delete(style);
            }
          });
          currentStyles.add(colorMap[code]);
        } else if (styleMap[code]) {
          currentStyles.add(styleMap[code]);
        }
      });
      
      currentIndex = match.index + match[0].length;
    });
    
    // Add remaining text
    const remainingText = text.slice(currentIndex);
    if (remainingText) {
      parts.push({
        type: 'text',
        content: remainingText,
        styles: new Set(currentStyles),
        key: `text-final-${currentIndex}`
      });
    }
    
    return parts;
  };
  
  // Memoize parsed content for performance
  const parsedContent = useMemo(() => parseAnsiContent(content), [content]);
  
  // Render parsed content
  return (
    <span className="ansi-content">
      {parsedContent.map((part) => {
        if (part.type === 'text') {
          const className = Array.from(part.styles).join(' ');
          return (
            <span key={part.key} className={className || undefined}>
              {part.content}
            </span>
          );
        }
        return null;
      })}
    </span>
  );
};

export default AnsiRenderer;
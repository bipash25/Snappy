import { useState } from 'react';
import { X, Code, FileText, Play, Book } from 'lucide-react';
import { getLanguageTemplates, getAvailableLanguages } from '../../utils/codeTemplates';
import './TemplateSelector.css';

const TemplateSelector = ({ isOpen, onClose, onSelectTemplate }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('c');
  
  if (!isOpen) return null;

  const languages = getAvailableLanguages();
  const templates = getLanguageTemplates(selectedLanguage);

  const handleTemplateSelect = (templateKey) => {
    const template = templates[templateKey];
    if (template) {
      const fileExtension = selectedLanguage === 'cpp' ? 'cpp' : 'c';
      const fileName = `${templateKey}.${fileExtension}`;
      onSelectTemplate(template.content, fileName, selectedLanguage);
      onClose();
    }
  };

  const getTemplateIcon = (templateKey) => {
    const iconMap = {
      basic: <Code size={16} className="template-icon basic" />,
      input_output: <FileText size={16} className="template-icon io" />,
      array_operations: <Book size={16} className="template-icon array" />,
      functions: <Play size={16} className="template-icon functions" />,
      structures: <FileText size={16} className="template-icon structures" />,
      class_example: <Code size={16} className="template-icon class" />,
      stl_example: <Book size={16} className="template-icon stl" />,
      file_operations: <FileText size={16} className="template-icon file" />
    };
    
    return iconMap[templateKey] || <Code size={16} className="template-icon default" />;
  };

  return (
    <div className="template-selector-overlay">
      <div className="template-selector-modal">
        {/* Header */}
        <div className="template-selector-header">
          <h2>Choose a Template</h2>
          <button className="close-button" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="template-selector-content">
          {/* Language Selector */}
          <div className="language-selector">
            <h3>Language</h3>
            <div className="language-tabs">
              {languages.map((lang) => (
                <button
                  key={lang}
                  className={`language-tab ${selectedLanguage === lang ? 'active' : ''}`}
                  onClick={() => setSelectedLanguage(lang)}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Template Grid */}
          <div className="templates-section">
            <h3>Templates</h3>
            <div className="templates-grid">
              {Object.entries(templates).map(([key, template]) => (
                <div
                  key={key}
                  className="template-card"
                  onClick={() => handleTemplateSelect(key)}
                >
                  <div className="template-card-header">
                    {getTemplateIcon(key)}
                    <h4>{template.name}</h4>
                  </div>
                  <p className="template-description">
                    {template.description}
                  </p>
                  <div className="template-preview">
                    <pre>
                      <code>
                        {template.content.split('\n').slice(0, 4).join('\n')}
                        {template.content.split('\n').length > 4 && '\n...'}
                      </code>
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="template-selector-footer">
          <button className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <div className="footer-info">
            <span>{Object.keys(templates).length} templates available</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateSelector;
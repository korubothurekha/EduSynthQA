import React, { useState } from 'react';
import { 
  Download, 
  RefreshCw, 
  ChevronDown, 
  ChevronUp,
  ListChecks, 
  MessageSquare, 
  ToggleLeft, 
  PenLine,
  CheckCircle,
  FileText,
  Award
} from 'lucide-react';
import './QADisplay.css';

const typeConfig = {
  mcq: { label: 'MCQ', icon: ListChecks, color: '#06b6d4' },
  short_answer: { label: 'Short Answer', icon: MessageSquare, color: '#a78bfa' },
  true_false: { label: 'True/False', icon: ToggleLeft, color: '#f472b6' },
  fill_blanks: { label: 'Fill Blanks', icon: PenLine, color: '#10b981' }
};

const difficultyConfig = {
  easy: { label: 'Easy', color: '#10b981' },
  medium: { label: 'Medium', color: '#f59e0b' },
  hard: { label: 'Hard', color: '#ef4444' }
};

function QADisplay({ data, onExportPDF, onGenerateNew }) {
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [filter, setFilter] = useState('all');
  const { qaDataset, metadata } = data;

  const toggleExpand = (index) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedIds(newExpanded);
  };

  const expandAll = () => {
    setExpandedIds(new Set(qaDataset.map((_, i) => i)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const filteredQA = filter === 'all' 
    ? qaDataset 
    : qaDataset.filter(qa => qa.type === filter);

  const typeCounts = qaDataset.reduce((acc, qa) => {
    acc[qa.type] = (acc[qa.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="qa-display">
      {/* Header Stats */}
      <div className="results-header">
        <div className="success-badge">
          <CheckCircle size={24} />
          <span>Generation Complete!</span>
        </div>
        
        <div className="stats-grid">
          <div className="stat-card">
            <FileText size={20} />
            <div>
              <span className="stat-value">{metadata.totalQuestions}</span>
              <span className="stat-label">Questions</span>
            </div>
          </div>
          <div className="stat-card">
            <Award size={20} />
            <div>
              <span className="stat-value">{(metadata.accuracy * 100).toFixed(0)}%</span>
              <span className="stat-label">Accuracy</span>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button className="btn-secondary" onClick={onGenerateNew}>
            <RefreshCw size={18} />
            Generate New
          </button>
          <button className="btn-primary" onClick={onExportPDF}>
            <Download size={18} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-section">
        <div className="filter-tabs">
          <button 
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({qaDataset.length})
          </button>
          {Object.entries(typeCounts).map(([type, count]) => {
            const config = typeConfig[type];
            if (!config) return null;
            return (
              <button
                key={type}
                className={`filter-tab ${filter === type ? 'active' : ''}`}
                onClick={() => setFilter(type)}
                style={{ '--tab-color': config.color }}
              >
                {config.label} ({count})
              </button>
            );
          })}
        </div>
        
        <div className="expand-controls">
          <button onClick={expandAll}>Expand All</button>
          <button onClick={collapseAll}>Collapse All</button>
        </div>
      </div>

      {/* Questions List */}
      <div className="questions-list">
        {filteredQA.map((qa, index) => {
          const originalIndex = qaDataset.indexOf(qa);
          const isExpanded = expandedIds.has(originalIndex);
          const config = typeConfig[qa.type] || typeConfig.short_answer;
          const difficulty = difficultyConfig[qa.difficulty];
          const Icon = config.icon;

          return (
            <div 
              key={originalIndex}
              className={`question-card ${isExpanded ? 'expanded' : ''}`}
              style={{ '--card-color': config.color }}
            >
              <div 
                className="question-header"
                onClick={() => toggleExpand(originalIndex)}
              >
                <div className="question-meta">
                  <span className="question-number">Q{originalIndex + 1}</span>
                  <span className="type-badge" style={{ background: `${config.color}20`, color: config.color }}>
                    <Icon size={14} />
                    {config.label}
                  </span>
                  {difficulty && (
                    <span 
                      className="difficulty-badge"
                      style={{ background: `${difficulty.color}20`, color: difficulty.color }}
                    >
                      {difficulty.label}
                    </span>
                  )}
                </div>
                <button className="expand-btn">
                  {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
              </div>

              <div className="question-text">{qa.question}</div>

              {qa.type === 'mcq' && qa.options && (
                <div className="options-list">
                  {qa.options.map((option, i) => (
                    <div 
                      key={i} 
                      className={`option ${isExpanded && option === qa.answer ? 'correct' : ''}`}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}

              {isExpanded && (
                <div className="answer-section">
                  <div className="answer">
                    <span className="answer-label">Answer:</span>
                    <span className="answer-text">{qa.answer}</span>
                  </div>
                  {qa.explanation && (
                    <div className="explanation">
                      <span className="explanation-label">Explanation:</span>
                      <span className="explanation-text">{qa.explanation}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default QADisplay;



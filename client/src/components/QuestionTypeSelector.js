import React from 'react';
import { CheckSquare, Square, ListChecks, MessageSquare, ToggleLeft, PenLine } from 'lucide-react';
import './QuestionTypeSelector.css';

const questionTypes = [
  { 
    id: 'mcq', 
    label: 'Multiple Choice', 
    description: '4 options with one correct answer',
    icon: ListChecks,
    color: '#06b6d4'
  },
  { 
    id: 'short_answer', 
    label: 'Short Answer', 
    description: 'Direct questions with concise answers',
    icon: MessageSquare,
    color: '#a78bfa'
  },
  { 
    id: 'true_false', 
    label: 'True / False', 
    description: 'Evaluate statement accuracy',
    icon: ToggleLeft,
    color: '#f472b6'
  },
  { 
    id: 'fill_blanks', 
    label: 'Fill in the Blanks', 
    description: 'Complete sentences with missing terms',
    icon: PenLine,
    color: '#10b981'
  }
];

function QuestionTypeSelector({ selectedTypes, onTypesChange, disabled }) {
  const toggleType = (typeId) => {
    if (disabled) return;
    
    if (selectedTypes.includes(typeId)) {
      onTypesChange(selectedTypes.filter(t => t !== typeId));
    } else {
      onTypesChange([...selectedTypes, typeId]);
    }
  };

  return (
    <div className="question-type-selector">
      <h3 className="selector-title">Select Question Types</h3>
      <div className="type-grid">
        {questionTypes.map((type) => {
          const isSelected = selectedTypes.includes(type.id);
          const Icon = type.icon;
          
          return (
            <button
              key={type.id}
              className={`type-card ${isSelected ? 'selected' : ''}`}
              onClick={() => toggleType(type.id)}
              disabled={disabled}
              style={{ '--type-color': type.color }}
            >
              <div className="type-header">
                <div className="type-icon">
                  <Icon size={20} />
                </div>
                <div className="checkbox">
                  {isSelected ? <CheckSquare size={20} /> : <Square size={20} />}
                </div>
              </div>
              <div className="type-content">
                <span className="type-label">{type.label}</span>
                <span className="type-description">{type.description}</span>
              </div>
            </button>
          );
        })}
      </div>
      {selectedTypes.length === 0 && (
        <p className="warning-text">Please select at least one question type</p>
      )}
    </div>
  );
}

export default QuestionTypeSelector;



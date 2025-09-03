import React, { useState, useEffect } from 'react';
import { detectRecurringPatterns } from '../utils/recurringPatterns';
import './PatternAlerts.css';

const PatternAlerts = ({ dreams }) => {
  const [patterns, setPatterns] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState([]);

  useEffect(() => {
    const detectedPatterns = detectRecurringPatterns(dreams)
      .filter(p => !dismissed.includes(p.pattern + p.type));
    setPatterns(detectedPatterns);
  }, [dreams, dismissed]);

  const handleDismiss = (pattern, type) => {
    setDismissed(prev => [...prev, pattern + type]);
  };

  const handleExpand = () => {
    setExpanded(!expanded);
  };

  if (patterns.length === 0) return null;

  return (
    <div className={`pattern-alerts ${expanded ? 'expanded' : ''}`}>
      <div className="alert-header" onClick={handleExpand}>
        <h3>
          <i className="fas fa-bell"></i> 
          Recurring Dream Patterns
          <span className="badge">{patterns.length}</span>
        </h3>
        <button className="toggle-btn">
          {expanded ? 'Show Less' : 'Show More'}
        </button>
      </div>
      
      <div className="alerts-container">
        {(expanded ? patterns : patterns.slice(0, 2)).map((pattern, index) => (
          <div key={`${pattern.pattern}-${index}`} className={`alert ${pattern.type}`}>
            <div className="alert-content">
              <span className="pattern-type">{pattern.type}</span>
              <p>{pattern.message}</p>
              <div className="pattern-meta">
                <span className="last-seen">
                  Last seen: {new Date(pattern.lastOccurrence).toLocaleDateString()}
                </span>
                <span className="streak">
                  {pattern.count} occurrence{pattern.count > 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <button 
              className="dismiss-btn"
              onClick={() => handleDismiss(pattern.pattern, pattern.type)}
              aria-label="Dismiss alert"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PatternAlerts;
import React from 'react';
import './ThemeVisualization.css';

const ThemeVisualization = ({ themes }) => {
  if (!themes || themes.length === 0) return null;

  return (
    <div className="theme-visualization">
      <h3>Detected Themes</h3>
      <div className="theme-container">
        {themes.map((theme, index) => (
          <div 
            key={theme.theme} 
            className="theme-card"
            style={{
              backgroundColor: `rgba(110, 142, 251, ${0.2 + (0.6 * (1 - index/themes.length))})`,
              transform: `scale(${1 - (index * 0.05)})`
            }}
          >
            <h4 className="theme-title">{theme.theme}</h4>
            <div className="confidence-meter">
              <div 
                className="confidence-bar"
                style={{ width: `${theme.confidence}%` }}
              ></div>
              <span className="confidence-value">{theme.confidence}%</span>
            </div>
            <p className="theme-description">{theme.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThemeVisualization;
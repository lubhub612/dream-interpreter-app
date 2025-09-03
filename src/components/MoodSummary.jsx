import React from 'react';
import './MoodSummary.css';

const MoodSummary = ({ dreams }) => {
  if (!dreams || dreams.length === 0) return null;

  
  const avgIntensity = dreams.reduce((sum, dream) => 
    sum + (dream.mood?.intensity || 50), 0) / dreams.length;
  
  
  const moodCounts = dreams.reduce((counts, dream) => {
    const mood = dream.mood?.type || 'neutral';
    counts[mood] = (counts[mood] || 0) + 1;
    return counts;
  }, {});

  
  const mostCommonMood = Object.entries(moodCounts).sort((a, b) => 
    b[1] - a[1]
  )[0][0];

  
  const moodColors = {
    happy: '#4caf50',
    neutral: '#2196f3',
    anxious: '#ff9800',
    fearful: '#f44336',
    confused: '#9c27b0'
  };

  return (
    <div className="mood-summary">
      <h3>Mood Summary</h3>
      <div className="summary-grid">
        <div className="summary-card">
          <h4>Average Intensity</h4>
          <div className="intensity-meter">
            <div 
              className="intensity-bar"
              style={{ width: `${avgIntensity}%` }}
            ></div>
            <span className="intensity-value">{avgIntensity.toFixed(0)}/100</span>
          </div>
        </div>
        
        <div className="summary-card">
          <h4>Most Common Mood</h4>
          <div className="common-mood">
            <span 
              className="mood-bubble"
              style={{ backgroundColor: moodColors[mostCommonMood] }}
            ></span>
            <span className="mood-name">{mostCommonMood}</span>
          </div>
        </div>
        
        <div className="summary-card">
          <h4>Mood Distribution</h4>
          <div className="mood-distribution">
            {Object.entries(moodCounts).map(([mood, count]) => (
              <div key={mood} className="mood-dist-item">
                <span className="mood-label">{mood}</span>
                <div className="mood-bar-container">
                  <div 
                    className="mood-bar"
                    style={{ 
                      width: `${(count / dreams.length) * 100}%`,
                      backgroundColor: moodColors[mood]
                    }}
                  ></div>
                </div>
                <span className="mood-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoodSummary;
import React from 'react';
import './PatternsAnalysis.css';

const PatternsAnalysis = ({ dreams }) => {
  
  const analyzeSymbolFrequency = () => {
    const symbolCount = {};
    
    dreams.forEach(dream => {
      if (dream.interpretation?.symbols) {
        dream.interpretation.symbols.forEach(symbol => {
          const symbolName = symbol.symbol.toLowerCase();
          symbolCount[symbolName] = (symbolCount[symbolName] || 0) + 1;
        });
      }
    });
    
    return Object.entries(symbolCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  };

  const analyzeMoodFrequency = () => {
    const moodCount = {};
    
    dreams.forEach(dream => {
      moodCount[dream.mood] = (moodCount[dream.mood] || 0) + 1;
    });
    
    return Object.entries(moodCount)
      .sort((a, b) => b[1] - a[1]);
  };

  const analyzeTimePatterns = () => {
    if (dreams.length < 2) return null;
    
    
    const sortedDreams = [...dreams].sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );
    
    
    const intervals = [];
    for (let i = 1; i < sortedDreams.length; i++) {
      const prevDate = new Date(sortedDreams[i-1].date);
      const currDate = new Date(sortedDreams[i].date);
      const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));
      intervals.push(diffDays);
    }
    
    
    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    
    return {
      totalDreams: dreams.length,
      firstRecorded: new Date(sortedDreams[0].date).toLocaleDateString(),
      lastRecorded: new Date(sortedDreams[sortedDreams.length - 1].date).toLocaleDateString(),
      averageInterval: avgInterval.toFixed(1)
    };
  };

  const analyzeTagFrequency = () => {
    const tagCount = {};
    
    dreams.forEach(dream => {
      dream.tags?.forEach(tag => {
        tagCount[tag] = (tagCount[tag] || 0) + 1;
      });
    });
    
    return Object.entries(tagCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  };

  const frequentSymbols = analyzeSymbolFrequency();
  const moodFrequency = analyzeMoodFrequency();
  const timePatterns = analyzeTimePatterns();
  const frequentTags = analyzeTagFrequency();

  const analyzeThemeTrends = () => {
  const themeCounts = {};
  
  dreams.forEach(dream => {
    if (dream.interpretation?.themes) {
      dream.interpretation.themes.forEach(theme => {
        const themeName = theme.theme;
        themeCounts[themeName] = (themeCounts[themeName] || 0) + 1;
      });
    }
  });
  
  return Object.entries(themeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([theme, count]) => ({
      theme,
      count,
      percentage: ((count / dreams.length) * 100).toFixed(1)
    }));
};



  return (
    <div className="patterns-analysis">
      <h3>Dream Patterns Analysis</h3>
      
      {dreams.length === 0 ? (
        <p className="empty-message">Record more dreams to see pattern analysis</p>
      ) : (
        <>
          <div className="analysis-section">
            <h4>Most Common Symbols</h4>
            {frequentSymbols.length > 0 ? (
              <ul className="symbol-list">
                {frequentSymbols.map(([symbol, count]) => (
                  <li key={symbol}>
                    <span className="symbol">{symbol}</span>
                    <span className="count">{count} {count === 1 ? 'occurrence' : 'occurrences'}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No symbols detected in your dreams yet</p>
            )}
          </div>
          
          <div className="analysis-section">
            <h4>Mood Distribution</h4>
            <div className="mood-distribution">
              {moodFrequency.map(([mood, count]) => (
                <div key={mood} className="mood-bar">
                  <div className="mood-label">{mood}</div>
                  <div 
                    className="bar" 
                    style={{ width: `${(count / dreams.length) * 100}%` }}
                    data-count={count}
                  ></div>
                </div>
              ))}
            </div>
          </div>
          
          {timePatterns && (
            <div className="analysis-section">
              <h4>Recording Patterns</h4>
              <div className="time-stats">
                <div className="stat">
                  <span className="stat-value">{timePatterns.totalDreams}</span>
                  <span className="stat-label">total dreams</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{timePatterns.averageInterval}</span>
                  <span className="stat-label">avg days between</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{timePatterns.firstRecorded}</span>
                  <span className="stat-label">first recorded</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{timePatterns.lastRecorded}</span>
                  <span className="stat-label">last recorded</span>
                </div>
              </div>
            </div>
          )}
          
          <div className="analysis-section">
            <h4>Most Used Tags</h4>
            {frequentTags.length > 0 ? (
              <div className="tag-cloud">
                {frequentTags.map(([tag, count]) => (
                  <span 
                    key={tag} 
                    className="tag"
                    style={{ 
                      fontSize: `${0.8 + (count / frequentTags[0][1]) * 1.2}rem`,
                      opacity: 0.7 + (count / frequentTags[0][1]) * 0.3
                    }}
                  >
                    {tag} ({count})
                  </span>
                ))}
              </div>
            ) : (
              <p>No tags used yet</p>
            )}
          </div>

          <div className="analysis-section">
  <h4>Most Common Themes</h4>
  {analyzeThemeTrends().length > 0 ? (
    <div className="theme-trends">
      {analyzeThemeTrends().map(({ theme, count, percentage }) => (
        <div key={theme} className="theme-trend">
          <div className="theme-info">
            <span className="theme-name">{theme}</span>
            <span className="theme-count">{count} ({percentage}%)</span>
          </div>
          <div className="trend-bar">
            <div 
              className="trend-fill"
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p>No theme data available</p>
  )}
</div>
        </>
      )}
    </div>
  );
};

export default PatternsAnalysis;
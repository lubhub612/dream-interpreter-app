import React, { useState, useEffect } from 'react';
import './SearchFilter.css';
import { EMOTIONAL_TERMS } from '../utils/emotionalTerms';


const SearchFilter = ({ dreams }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMood, setSelectedMood] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedTag, setSelectedTag] = useState('all');
  const [filteredDreams, setFilteredDreams] = useState(dreams);
  const [insights, setInsights] = useState(null);
  const [filters, setFilters] = useState({});

  
  const calculateDreamSentiment = (dreamText) => {
    let score = 0;
    let count = 0;
    const text = dreamText.toLowerCase();
    
    Object.entries(EMOTIONAL_TERMS).forEach(([term, data]) => {
      if (text.includes(term)) {
        score += data.category === 'positive' ? data.weight : 
                data.category === 'negative' ? -data.weight : 0;
        count++;
      }
    });
    
    return count > 0 ? (score / count) : 0;
  };

  const calculateSentiment = (dreams) => {
  let score = 0;
  let count = 0;
  
  dreams.forEach(dream => {
    const text = dream.text ? dream.text.toLowerCase() : '';
    Object.entries(EMOTIONAL_TERMS).forEach(([term, data]) => {
      if (text.includes(term)) {
        score += data.category === 'positive' ? data.weight : 
                data.category === 'negative' ? -data.weight : 0;
        count++;
      }
    });
  });
  
  return count > 0 ? (score / count) : 0;
};

  
  const getMoodCategory = (score) => {
    if (score > 0.3) return 'happy';
    if (score < -0.3) return 'fearful';
    if (score < 0) return 'anxious';
    return 'neutral';
  };

  const emotionalTimeline = (dreams) => {
  return dreams.map(dream => {
    const dreamText = dream.text ? dream.text.toLowerCase() : '';
    const emotions = Object.keys(EMOTIONAL_TERMS).filter(term => 
      dreamText.includes(term.toLowerCase())
      
    );
    
    const primaryEmotion = emotions.length > 0 
      ? emotions.reduce((a, b) => 
          EMOTIONAL_TERMS[a].weight > EMOTIONAL_TERMS[b].weight ? a : b
        )
      : 'neutral';
      
    return {
      date: dream.date ? new Date(dream.date) : new Date(),
      emotions,
      primaryEmotion,
      sentimentScore: calculateSentiment([dream])
    };
  });
};


const analyzePatterns = (timeline) => {
  

  if (timeline.length === 0) {
    return {
      mostCommon: 'neutral',
      trend: 'no data',  
      emotionDistribution: { neutral: 0 }
    };
  }
  
  const emotionCounts = timeline.reduce((acc, { primaryEmotion }) => {
    acc[primaryEmotion] = (acc[primaryEmotion] || 0) + 1;
    return acc;
  }, {});

  
  const now = new Date();
  const recent = timeline.filter(d => 
    (now - d.date) <= 7 * 24 * 60 * 60 * 1000
  );
  const previous = timeline.filter(d => 
    (now - d.date) > 7 * 24 * 60 * 60 * 1000 && 
    (now - d.date) <= 14 * 24 * 60 * 60 * 1000
  );

  const recentAvg = recent.reduce((sum, e) => sum + e.sentimentScore, 0) / (recent.length || 1);
  const previousAvg = previous.reduce((sum, e) => sum + e.sentimentScore, 0) / (previous.length || 1);

  return {
    mostCommon: Object.keys(emotionCounts).reduce((a, b) => 
      emotionCounts[a] > emotionCounts[b] ? a : b, 'neutral'),
    trend: recentAvg > previousAvg ? 'more positive' : 
           recentAvg < previousAvg ? 'more negative' : 'stable',
    emotionDistribution: emotionCounts
  };
};

const analyzeMoodCorrelations = (dreams) => {
  console.log('Analyzing dreams:', dreams); 
  
  const moodSymbols = {};
  
  (dreams || []).forEach(dream => {
    try {
      
      const mood = dream?.mood?.type || 'neutral';
      console.log(`Processing dream with mood: ${mood}`); 
      
      
      const symbols = Array.isArray(dream?.interpretation?.symbols) 
        ? dream.interpretation.symbols
        : [];
      console.log(`Found ${symbols.length} symbols`); 
      
      symbols.forEach(symbol => {
        const symbolName = String(symbol?.symbol || '').toLowerCase().trim();
        if (symbolName) {
          if (!moodSymbols[mood]) moodSymbols[mood] = {};
          moodSymbols[mood][symbolName] = (moodSymbols[mood][symbolName] || 0) + 1;
          console.log(`Added symbol: ${symbolName} to mood: ${mood}`); 
        }
      });
    } catch (error) {
      console.error('Error processing dream:', error, dream);
    }
  });
  
  console.log('Final moodSymbols:', moodSymbols); 
  return moodSymbols;
};

const predictNextMood = (dreams) => {
  if (!dreams || dreams.length < 3) return null;
  
  const validMoods = ['happy', 'anxious', 'neutral'];
  const lastThree = dreams.slice(-3)
    .map(d => validMoods.includes(d?.mood?.type) ? d.mood.type : 'neutral');
  
  const happyCount = lastThree.filter(m => m === 'happy').length;
  const anxiousCount = lastThree.filter(m => m === 'anxious').length;
  
  if (happyCount >= 2) return { mood: 'happy', confidence: happyCount/3 };
  if (anxiousCount >= 2) return { mood: 'anxious', confidence: anxiousCount/3 };
  
  return { mood: 'neutral', confidence: 0.5 };
};

useEffect(() => {
    const timeline = emotionalTimeline(filteredDreams);
    setInsights(analyzePatterns(timeline));
  }, [filteredDreams]);



const DreamEntrySuggestions = ({ dreams }) => {
  const prediction = predictNextMood(dreams);
  
  const getSuggestions = (mood) => {
    const suggestionData = {
      happy: {
        main: "Your dreams show positive patterns recently",
        activities: [
          "Journal about the joyful elements in these dreams",
          "Create art inspired by uplifting dream imagery",
          "Practice gratitude meditation focusing on these positive themes"
        ],
        tip: "Positive dreams often reflect contentment in waking life - consider what's going well"
      },
      anxious: {
        main: "Your dreams show anxious tendencies",
        activities: [
          "Try 4-7-8 breathing before bed (inhale 4s, hold 7s, exhale 8s)",
          "Establish a calming pre-sleep routine with herbal tea",
          "Write down worries before bed to 'empty your mind'"
        ],
        tip: "Anxious dreams may reveal unresolved daytime stress - look for connections"
      },
      neutral: {
        main: "Your dreams show neutral patterns",
        activities: [
          "Look for subtle symbols that might have deeper meaning",
          "Note any recurring locations or characters",
          "Compare with dreams from the same time last year"
        ],
        tip: "Neutral dreams often process daily experiences - reflect on recent events"
      },
      fearful: {
        main: "Your dreams contain fearful elements",
        activities: [
          "Practice 'dream rescripting' by mentally rewriting scary endings",
          "Use grounding techniques when recalling disturbing dreams",
          "Consider discussing recurring nightmares with a therapist"
        ],
        tip: "Fearful dreams can indicate areas needing attention in your waking life"
      }
    };

    const data = suggestionData[mood] || {
      main: "Keep tracking your dreams",
      activities: ["Continue recording your dream patterns regularly"],
      tip: "Consistent tracking reveals valuable insights over time"
    };

    return (
      <div className={`suggestion-content ${mood}`}>
        <h4>{data.main}</h4>
        
        <div className="suggestion-activities">
          <h5>Recommended Activities:</h5>
          <ul>
            {data.activities.map((activity, index) => (
              <li key={index}>{activity}</li>
            ))}
          </ul>
        </div>
        
        <div className="suggestion-tip">
          <h5>Reflection Tip:</h5>
          <p>{data.tip}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="suggestions-container">
      <h3>Dream Insights</h3>
      
      {prediction ? (
        <div className="prediction-banner">
          <div className="prediction-mood">
            Current trend: <span className={prediction.mood}>{prediction.mood}</span>
            <span className="confidence-badge">
              {prediction.confidence > 0.6 ? 'High' : 'Moderate'} confidence
            </span>
          </div>
          {getSuggestions(prediction.mood)}
        </div>
      ) : (
        <div className="no-prediction">
          <p>We need at least 3 dreams to detect patterns</p>
          <p>Keep recording your dreams to unlock insights</p>
        </div>
      )}
    </div>
  );
};

const analyzeArchetypes = (dreams) => {
  const archetypes = {};
  
  (dreams || []).forEach(dream => {
    const archetype = dream?.archetype || 'UNCATEGORIZED';
    if (!archetypes[archetype]) {
      archetypes[archetype] = { count: 0, examples: [] };
    }
    archetypes[archetype].count++;
    if (dream.text && archetypes[archetype].examples.length < 3) {
      archetypes[archetype].examples.push(dream.text.substring(0, 100) + '...');
    }
  });
  
  return archetypes;
};

const getArchetypePrompts = (archetype) => {
  const PROMPTS = {
    SHADOW: [
      "What part of yourself might this shadow represent?",
      "How do you react when you see these traits in others?"
    ],
    HERO: [
      "What challenges is your heroic side facing?",
      "How can you apply this heroic energy in daily life?"
    ],
    ANIMA: [
      "What feminine qualities are emerging?",
      "How balanced are these qualities in your waking life?"
    ],
    UNCATEGORIZED: [
      "What patterns do you notice in these dreams?",
      "How do these dreams make you feel?"
    ]
  };

  return PROMPTS[archetype] || PROMPTS.UNCATEGORIZED;
};

const ArchetypeInsights = ({ dreams }) => {
    const archetypeStats = analyzeArchetypes(dreams);
    
    return (
      <div className="archetype-insights">
        <h3>Archetype Patterns in Filtered Dreams</h3>
        
        {Object.keys(archetypeStats).length > 0 ? (
          <div className="archetype-grid">
            {Object.entries(archetypeStats)
              .sort((a, b) => b[1].count - a[1].count)
              .map(([archetype, stats]) => (
                <div key={archetype} className={`archetype-card ${archetype.toLowerCase()}`}>
                  <div className="archetype-header">
                    <h4>{archetype}</h4>
                    <span className="count-badge">{stats.count}</span>
                  </div>
                  
                  {stats.examples.length > 0 && (
                    <div className="archetype-examples">
                      <h5>Example Fragments:</h5>
                      <ul>
                        {stats.examples.map((text, i) => (
                          <li key={i}>{text}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="archetype-prompts">
                    <h5>Reflection Prompts:</h5>
                    <ul>
                      {getArchetypePrompts(archetype)
                        .slice(0, 2)
                        .map((prompt, i) => (
                          <li key={i}>{prompt}</li>
                        ))}
                    </ul>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="no-archetypes">
            <p>No archetypes detected in filtered dreams</p>
            <p>Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    );
  };

const formatPeriod = (period) => {
  const [year, month] = period.split('-');
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  return `${monthNames[parseInt(month)]} ${year}`;
};

const groupByTime = (dreams) => {
    return dreams.reduce((acc, dream) => {
      const date = new Date(dream.date);
      const period = `${date.getFullYear()}-${date.getMonth()}`;
      if (!acc[period]) acc[period] = [];
      acc[period].push(dream);
      return acc;
    }, {});
};

const analyzeSymbolEvolution = (dreams) => {
    const timeGroups = groupByTime(dreams);
    const symbolData = {};

    Object.entries(timeGroups).forEach(([period, periodDreams]) => {
      periodDreams.forEach(dream => {
        dream.interpretation?.symbols?.forEach(symbol => {
          if (!symbolData[symbol.name]) {
            symbolData[symbol.name] = {
              occurrences: [],
              meaningChanges: []
            };
          }
          
          
          symbolData[symbol.name].occurrences.push({
            period,
            mood: dream.mood.type,
            context: symbol.context,
            meaning: symbol.interpretation
          });
        });
      });
    });

    
    Object.keys(symbolData).forEach(symbol => {
      const occurrences = symbolData[symbol].occurrences;
      if (occurrences.length > 1) {
        
        for (let i = 1; i < occurrences.length; i++) {
          if (occurrences[i].meaning !== occurrences[i-1].meaning) {
            symbolData[symbol].meaningChanges.push({
              fromPeriod: occurrences[i-1].period,
              toPeriod: occurrences[i].period,
              oldMeaning: occurrences[i-1].meaning,
              newMeaning: occurrences[i].meaning,
              moodChange: occurrences[i].mood !== occurrences[i-1].mood
            });
          }
        }
      }
    });

    return symbolData;
  };

  const SymbolEvolution = ({ dreams }) => {
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const symbolTimeline = analyzeSymbolEvolution(dreams);


  return (
    <div className="symbol-evolution">
      <div className="symbol-selector">
        <h3>Track Symbol Evolution</h3>
        <select 
          onChange={(e) => setSelectedSymbol(e.target.value)}
          value={selectedSymbol || ''}
        >
          <option value="">Select a symbol</option>
          {Object.keys(symbolTimeline).map(symbol => (
            <option key={symbol} value={symbol}>
              {symbol} ({symbolTimeline[symbol].occurrences.length}x)
            </option>
          ))}
        </select>
      </div>

      {selectedSymbol && symbolTimeline[selectedSymbol] && (
        <div className="evolution-details">
          <h4>{selectedSymbol} Meaning Over Time</h4>
          
          <div className="timeline">
            {symbolTimeline[selectedSymbol].occurrences.map((occ, i) => (
              <div key={i} className={`timeline-event ${occ.mood}`}>
                <div className="timeline-period">{formatPeriod(occ.period)}</div>
                <div className="timeline-meaning">
                  <strong>Interpretation:</strong> {occ.meaning}
                </div>
                <div className="timeline-context">
                  <strong>Context:</strong> {occ.context}
                </div>
                <div className="timeline-mood">
                  <span className="mood-badge">{occ.mood}</span>
                </div>
              </div>
            ))}
          </div>

          {symbolTimeline[selectedSymbol].meaningChanges.length > 0 && (
            <div className="meaning-changes">
              <h5>Significant Changes:</h5>
              <ul>
                {symbolTimeline[selectedSymbol].meaningChanges.map((change, i) => (
                  <li key={i}>
                    <strong>{formatPeriod(change.fromPeriod)} → {formatPeriod(change.toPeriod)}:</strong>
                    <div className="change-detail">
                      "{change.oldMeaning}" → "{change.newMeaning}"
                    </div>
                    {change.moodChange && (
                      <div className="mood-change-note">
                        (Accompanied by mood change)
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

  const trackArchetypeFrequency = (dreams) => {
  return dreams.reduce((acc, dream) => {
    if (dream.interpretation.archetypes) {
      dream.interpretation.archetypes.mainArchetypes.forEach(archetype => {
        acc[archetype.name] = (acc[archetype.name] || 0) + 1;
      });
    }
    return acc;
  }, {});
}; 


  
  const applyFilters = () => {
    let results = [...dreams];

    
    if (searchTerm) {
      results = results.filter(dream => 
        dream.text.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    
    if (selectedMood !== 'all') {
      results = results.filter(dream => {
        const score = calculateDreamSentiment(dream.text);
        return getMoodCategory(score) === selectedMood;
      });
    }

    
    if (dateRange.start || dateRange.end) {
      results = results.filter(dream => {
        const dreamDate = new Date(dream.date);
        const start = dateRange.start ? new Date(dateRange.start) : null;
        const end = dateRange.end ? new Date(dateRange.end) : null;
        
        return (!start || dreamDate >= start) && 
               (!end || dreamDate <= end);
      });
    }

    
    if (selectedTag !== 'all') {
      results = results.filter(dream => 
      dream.tags &&  dream.tags.includes(selectedTag)
      );
    }

    setFilteredDreams(results);
  };

  const archetypeFrequency = trackArchetypeFrequency(filteredDreams);

  
  const allTags = [...new Set(dreams.flatMap(dream => dream.tags || []))];

  
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    applyFilters();
  };

  
  const handleDateSubmit = (e) => {
    e.preventDefault();
    applyFilters();
  };

  return (
    <div className="dream-journal-container">
      <div className="search-filter-container">
        <h3>Search & Filter Dreams</h3>
        
        
        <form onSubmit={handleSearchSubmit} className="search-box">
          <input
            type="text"
            placeholder="Search dream content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit">
            <i className="fas fa-search"></i>
          </button>
        </form>

        
        <div className="filter-section">
          <h4>Filter by Mood:</h4>
          <div className="mood-filters">
            <button 
              className={selectedMood === 'all' ? 'active' : ''}
              onClick={() => {
                setSelectedMood('all');
                applyFilters();
              }}
            >
              All
            </button>
            <button 
              className={selectedMood === 'happy' ? 'active' : ''}
              onClick={() => {
                setSelectedMood('happy');
                applyFilters();
              }}
            >
              Happy
            </button>
            <button 
              className={selectedMood === 'neutral' ? 'active' : ''}
              onClick={() => {
                setSelectedMood('neutral');
                applyFilters();
              }}
            >
              Neutral
            </button>
            <button 
              className={selectedMood === 'anxious' ? 'active' : ''}
              onClick={() => {
                setSelectedMood('anxious');
                applyFilters();
              }}
            >
              Anxious
            </button>
            <button 
              className={selectedMood === 'fearful' ? 'active' : ''}
              onClick={() => {
                setSelectedMood('fearful');
                applyFilters();
              }}
            >
              Fearful
            </button>
          </div>
        </div>

        
        <div className="filter-section">
          <h4>Filter by Date:</h4>
          <form onSubmit={handleDateSubmit} className="date-filter">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
            />
            <span>to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
            />
            <button type="submit">Apply</button>
          </form>
        </div>

        
        {allTags.length > 0 && (
          <div className="filter-section">
            <h4>Filter by Tag:</h4>
            <div className="tag-filters">
              <button
                className={selectedTag === 'all' ? 'active' : ''}
                onClick={() => {
                  setSelectedTag('all');
                  applyFilters();
                }}
              >
                All
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  className={selectedTag === tag ? 'active' : ''}
                  onClick={() => {
                    setSelectedTag(tag);
                    applyFilters();
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {insights && (
        <div className="emotional-insights">
          <h3>Emotional Patterns in These Dreams</h3>
          
          <div className="insight-cards">
            <div className="insight-card">
              <h4>Most Common Mood</h4>
              <p className={`mood-${insights.mostCommon}`}>
                {insights.mostCommon}
              </p>
            </div>
            
            <div className="insight-card">
              <h4>Recent Trend</h4>
              <p className={`trend-${insights.trend.includes('positive') ? 'up' : 
                            insights.trend.includes('negative') ? 'down' : 'neutral'}`}>
                {insights.trend}
              </p>
            </div>
            
            <div className="insight-card">
              <h4>Mood Distribution</h4>
              <div className="mood-distribution">
                {Object.entries(insights.emotionDistribution).map(([emotion, count]) => (
                  <div key={emotion} className="mood-bar">
                    <span className="mood-label">{emotion}</span>
                    <div 
                      className={`bar ${emotion}`}
                      style={{ width: `${(count / filteredDreams.length) * 100}%` }}
                    ></div>
                    <span className="mood-count">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredDreams.length > 0 ? (
  <div className="symbol-insights">
    <h3>Mood-Symbol Connections</h3>
    {(() => {
      const correlations = analyzeMoodCorrelations(filteredDreams);
      console.log('Rendering correlations:', correlations); 
      
      return Object.keys(correlations).length > 0 ? (
        Object.entries(correlations).map(([mood, symbols]) => (
          <div key={mood} className="mood-symbol-group" data-mood={mood}>
            <h4>{mood.charAt(0).toUpperCase() + mood.slice(1)} Dreams</h4>
            {Object.keys(symbols).length > 0 ? (
              <div className="symbol-cloud">
                {Object.entries(symbols)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([symbol, count]) => (
                    <span 
                      key={`${mood}-${symbol}`} 
                      className="symbol-tag"
                      style={{ 
                        fontSize: `${Math.min(24, 10 + count * 2)}px`,
                        opacity: Math.min(1, 0.5 + count * 0.1)
                      }}
                    >
                      {symbol} ({count})
                    </span>
                  ))}
              </div>
            ) : (
              <p className="no-symbols-message">No symbols recorded</p>
            )}
          </div>
        ))
      ) : (
        <div className="no-correlations-message">
          <p>No mood-symbol correlations found in filtered dreams.</p>
          <p>Try:</p>
          <ul>
            <li>Checking if dreams have mood and symbol data</li>
            <li>Expanding your date range</li>
            <li>Removing some filters</li>
          </ul>
        </div>
      );
    })()}
  </div>
) : (
  <div className="no-dreams-message">
    No dreams match your current filters.
  </div>
)}

   <div className="archetype-frequency">
        <h4>Archetypes in Current Selection</h4>
        {Object.keys(archetypeFrequency).length > 0 ? (
          <ul className="archetype-tags">
            {Object.entries(archetypeFrequency)
              .sort((a, b) => b[1] - a[1])
              .map(([name, count]) => (
                <li 
                  key={name} 
                  className="archetype-tag"
                  onClick={() => setFilters({...filters, archetype: name})}
                >
                  {name} ({count})
                </li>
              ))}
          </ul>
        ) : (
          <p>No archetypes found in filtered dreams</p>
        )}
      </div>

     <div className="suggestions-container">
        <DreamEntrySuggestions dreams={filteredDreams} />
      </div>
      <ArchetypeInsights dreams={filteredDreams} />
      <SymbolEvolution dreams={filteredDreams} />

      
      <div className="dream-results">
        <h3>Dream Entries ({filteredDreams.length})</h3>
        
        {filteredDreams.length === 0 ? (
          <p>No dreams match your filters.</p>
        ) : (
          <div className="dream-list">
            {filteredDreams.map(dream => {
              const sentimentScore = calculateDreamSentiment(dream.text);
              const mood = getMoodCategory(sentimentScore);
              
              return (
                <div key={dream.id} className={`dream-card ${mood}`}>
                  <div className="dream-header">
                    <h4>{dream.title || 'Untitled Dream'}</h4>
                   <span className="dream-date">
                       {dream.date ? new Date(dream.date).toLocaleDateString() : 'No date'}
                   </span>
                    <span className={`mood-indicator ${mood}`}>
                      {mood}
                    </span>
                  </div>
                  <p className="dream-text">{dream.text}</p>
                  {dream.tags && dream.tags.length > 0 && (
                    <div className="dream-tags">
                      {dream.tags.map(tag => (
                        <span key={tag} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchFilter;



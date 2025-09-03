import React from 'react';
import './Interpretation.css';
import ThemeVisualization from './ThemeVisualization';

const ArchetypeAnalysis = ({ archetypes }) => {


  return (
    <div className="archetype-analysis">
      <h3>Jungian Archetype Analysis</h3>
      
      {archetypes.length > 0 ? (
        <div className="archetype-cards">
          {archetypes.map((archetype, i) => (
            <div key={i} className={`archetype-card ${archetype.confidence > 75 ? 'high-confidence' : ''}`}>
              <h4>{archetype.name}</h4>
              <div className="confidence-meter">
                <div style={{ width: `${archetype.confidence}%` }}></div>
                <span>{archetype.confidence}%</span>
              </div>
              <p className="interpretation">{archetype.interpretation}</p>
              
              <div className="evidence">
                <h5>Evidence:</h5>
                <ul>
                  {Object.entries(archetype.evidence).map(([type, items]) => (
                    items.length > 0 && (
                      <li key={type}>
                        <strong>{type}:</strong> {items.join(', ')}
                      </li>
                    )
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No strong archetypal patterns detected</p>
      )}
    </div>
  );
};

const Interpretation = ({ interpretation }) => {
  console.log(interpretation)
  return (
    <div className="interpretation">
      <h3>Dream Analysis</h3>
      <p className="interpretation-text">{interpretation.text}</p>
        {interpretation.themes && interpretation.themes.length > 0 && (
        <ThemeVisualization themes={interpretation.themes} />
      )}
      
      {interpretation.archetypes &&
      ArchetypeAnalysis({archetypes:interpretation.archetypes})

      }
     

      {interpretation.symbols.length > 0 && (
        <div className="symbols">
          <h4>Symbolic Meanings:</h4>
          <ul>
            {interpretation.symbols.map((symbol, index) => (
              <li key={index}>
                <strong>{symbol.symbol}:</strong> {symbol.meaning}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {interpretation.keywords.length > 0 && (
        <div className="keywords">
          <h4>Key Themes:</h4>
          <div className="keyword-tags">
            {interpretation.keywords.map((word, index) => (
              <span key={index} className="keyword-tag">{word}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Interpretation;
import React from 'react';
import { JUNGIAN_ARCHETYPES } from '../utils/jungianArchetypes';
import './ArchetypeAnalysis.css';

const ArchetypeAnalysis = ({ archetypes }) => {
  if (!archetypes || archetypes.mainArchetypes.length === 0) return null;

  return (
    <div className="archetype-analysis">
      <h3>Jungian Archetype Analysis</h3>
      <p className="intro-text">
        These universal patterns reveal deep aspects of your psyche:
      </p>
      
      <div className="archetypes-grid">
        {archetypes.mainArchetypes.map((archetype, index) => (
          <div key={index} className="archetype-card">
            <h4 className="archetype-name">{archetype.name}</h4>
            <p className="archetype-description">{archetype.description}</p>
            
            {archetype.matchedSymbols.length > 0 && (
              <div className="matched-items">
                <span className="matched-label">Matched Symbols:</span>
                <div className="matched-tags">
                  {archetype.matchedSymbols.map((symbol, i) => (
                    <span key={i} className="symbol-tag">{symbol}</span>
                  ))}
                </div>
              </div>
            )}
            
            {archetype.matchedThemes.length > 0 && (
              <div className="matched-items">
                <span className="matched-label">Matched Themes:</span>
                <div className="matched-tags">
                  {archetype.matchedThemes.map((theme, i) => (
                    <span key={i} className="theme-tag">{theme}</span>
                  ))}
                </div>
              </div>
            )}
            
            <div className="interpretation">
              <p className="interpretation-text">{archetype.interpretation}</p>
            </div>
          </div>
        ))}
      </div>
      
      {archetypes.archetypalMotifs.length > 0 && (
        <div className="motifs-section">
          <h4>Archetypal Motifs</h4>
          <div className="motifs-list">
            {archetypes.archetypalMotifs.map((motif, index) => (
              <div key={index} className="motif-item">
                <span className="motif-name">{motif.name}</span>
                {motif.matchedSymbols.length > 0 && (
                  <span className="motif-details">
                    (Symbols: {motif.matchedSymbols.join(', ')})
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArchetypeAnalysis;
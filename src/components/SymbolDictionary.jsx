import React from 'react';
import './SymbolDictionary.css';

const SymbolDictionary = () => {
  const commonSymbols = [
    { symbol: 'Water', meaning: 'Emotions, subconscious, purification' },
    { symbol: 'Flying', meaning: 'Freedom, ambition, escape from problems' },
    { symbol: 'Teeth falling out', meaning: 'Anxiety, insecurity, life changes' },
    { symbol: 'Being chased', meaning: 'Avoiding an issue or fear in waking life' },
    { symbol: 'Death', meaning: 'Transition, change, ending of something' },
  ];

  return (
    <div className="symbol-dictionary">
      <h3>Common Dream Symbols</h3>
      <div className="symbol-grid">
        {commonSymbols.map((item, index) => (
          <div key={index} className="symbol-card">
            <h4>{item.symbol}</h4>
            <p>{item.meaning}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SymbolDictionary;
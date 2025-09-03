// utils/emotionalTerms.js

export const EMOTIONAL_TERMS = {
  
  happy: { weight: 8, category: 'positive' },
  joy: { weight: 7, category: 'positive' },
  love: { weight: 9, category: 'positive' },
  peaceful: { weight: 6, category: 'positive' },
  excited: { weight: 5, category: 'positive' },
  content: { weight: 5, category: 'positive' },
  hopeful: { weight: 6, category: 'positive' },
  grateful: { weight: 5, category: 'positive' },
  cheerful: { weight: 5, category: 'positive' },
  blissful: { weight: 4, category: 'positive' },
  ecstatic: { weight: 5, category: 'positive' },
  
  
  sad: { weight: 8, category: 'negative' },
  angry: { weight: 7, category: 'negative' },
  anxious: { weight: 9, category: 'negative' },
  fearful: { weight: 9, category: 'negative' },
  stressed: { weight: 6, category: 'negative' },
  lonely: { weight: 5, category: 'negative' },
  guilty: { weight: 5, category: 'negative' },
  ashamed: { weight: 5, category: 'negative' },
  frustrated: { weight: 6, category: 'negative' },
  depressed: { weight: 7, category: 'negative' },
  terrified: { weight: 8, category: 'negative' },
  
  
  confused: { weight: 7, category: 'complex' },
  curious: { weight: 5, category: 'complex' },
  surprised: { weight: 5, category: 'complex' },
  nostalgic: { weight: 4, category: 'complex' },
  conflicted: { weight: 6, category: 'complex' },
  overwhelmed: { weight: 7, category: 'complex' },
  detached: { weight: 5, category: 'complex' },
  ambivalent: { weight: 5, category: 'complex' },
  bewildered: { weight: 6, category: 'complex' }
};

export const getEmotionCategory = (term) => {
  return EMOTIONAL_TERMS[term]?.category || 'neutral';
};

export const getEmotionColor = (term) => {
  const category = getEmotionCategory(term);
  switch(category) {
    case 'positive': return '#4caf50';
    case 'negative': return '#f44336';
    case 'complex': return '#ff9800';
    default: return '#9e9e9e';
  }
};

export const getEmotionWeight = (term) => {
  return EMOTIONAL_TERMS[term]?.weight || 0;
};
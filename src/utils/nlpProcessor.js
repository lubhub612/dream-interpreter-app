import nlp from 'compromise';

export const detectThemesNLP = (dreamText) => {
  const doc = nlp(dreamText);
  const themes = [];
  
 
  const actions = doc.verbs().out('array');
  const nouns = doc.nouns().out('array');
  
  
  const adventureActions = ['explore', 'travel', 'discover', 'journey'];
  if (actions.some(a => adventureActions.includes(a))) {
    themes.push('adventure');
  }
  
  
  const romanceNouns = ['love', 'partner', 'romance', 'kiss'];
  if (nouns.some(n => romanceNouns.includes(n))) {
    themes.push('romance');
  }
  
  
  const workNouns = ['work', 'job', 'office', 'boss'];
  if (nouns.some(n => workNouns.includes(n))) {
    themes.push('work');
  }
  
  
  
  return [...new Set(themes)]; 
};


export const analyzeDreamText = (text) => {
  const doc = nlp(text);
  
  
  const nouns = doc.nouns().out('array');
  
  
  const verbs = doc.verbs().out('array');
  
  
  const adjectives = doc.adjectives().out('array');
  
  
  const people = doc.people().out('array');
  
  
  const places = doc.places().out('array');
  
  
  const emotionWords = doc.match('#Emotion').out('array');
  
  
  return {
    nouns,
    verbs,
    adjectives,
    people,
    places,
    themes: detectThemesNLP(text),
    emotionWords
  };
};


export const extractDreamKeywords = (text) => {
  const analysis = analyzeDreamText(text);
  
  
  const allWords = [
    ...analysis.nouns,
    ...analysis.verbs,
    ...analysis.adjectives,
    ...analysis.people,
    ...analysis.places,
    ...analysis.themes,
    ...analysis.emotionWords
  ];
  
  
  const wordCount = {};
  allWords.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1;
  });
  
  return Object.entries(wordCount)
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word);
};


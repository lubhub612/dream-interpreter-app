import { analyzeDreamText, extractDreamKeywords } from './nlpProcessor';
import { detectJungianArchetypes } from './jungianArchetypes';


const symbolMeanings = {
  
  water: ["emotions", "subconscious mind", "purification", "life changes"],
  fire: ["passion", "anger", "transformation", "destruction and renewal"],
  flying: ["freedom", "ambition", "escape from problems", "spiritual growth"],
  falling: ["insecurity", "loss of control", "fear of failure", "surrender"],
  teeth: ["confidence", "appearance", "communication", "aging anxieties"],
  death: ["transformation", "endings leading to new beginnings", "fear of change"],
  chase: ["avoidance", "fear", "running from problems", "unresolved conflicts"],
  house: ["the self", "different aspects of personality", "family dynamics"],
  snake: ["transformation", "healing", "hidden threats", "wisdom"],
  spider: ["creativity", "feeling trapped", "feminine energy", "patience"],
  
  
  family: ["relationships", "personal history", "support systems", "obligations"],
  stranger: ["unknown aspects of self", "new opportunities", "unconscious fears"],
  celebrity: ["ideals", "aspirations", "public image", "desires for recognition"],
  
  
  dog: ["loyalty", "protection", "instincts", "faithfulness"],
  cat: ["independence", "mystery", "feminine energy", "intuition"],
  bird: ["freedom", "spirituality", "messages", "higher perspective"],
  
  
  red: ["passion", "anger", "vitality", "danger"],
  blue: ["calm", "communication", "truth", "stability"],
  black: ["mystery", "the unknown", "subconscious", "potential"],
  white: ["purity", "new beginnings", "clarity", "spiritual connection"],
  
  
  running: ["avoidance", "pursuing goals", "desire for freedom", "anxiety"],
  crying: ["emotional release", "sadness", "healing", "vulnerability"],
  laughing: ["joy", "relief", "nervous energy", "social connection"],
  
  
  money: ["self-worth", "resources", "security anxieties", "power dynamics"],
  car: ["life direction", "control", "personal journey", "momentum"],
  phone: ["communication", "connection", "missed opportunities", "social anxiety"]
};


const moodInterpretations = {
  happy: {
    base: "The uplifting nature of your dream suggests feelings of fulfillment",
    positive: "This positive imagery reflects contentment in your waking life",
    negative: "Despite the overall happiness, there may be subtle anxieties"
  },
  neutral: {
    base: "Your dream's neutral tone suggests processing of daily experiences",
    positive: "The balanced nature indicates emotional stability",
    negative: "The neutrality may mask underlying unresolved thoughts"
  },
  anxious: {
    base: "The anxious elements reveal unresolved stress or worries",
    positive: "Even in anxiety, there are opportunities for growth",
    negative: "These fears may indicate areas needing attention"
  },
  fearful: {
    base: "The fear points to deep-seated concerns requiring examination",
    positive: "Facing these fears can lead to personal transformation",
    negative: "The intensity suggests significant unresolved issues"
  },
  confused: {
    base: "The confusion reflects uncertainty about life direction",
    positive: "This disorientation may precede important insights",
    negative: "The lack of clarity indicates need for self-reflection"
  }
};


const themeInterpretations = {
  adventure: "This adventurous theme suggests a desire for new experiences",
  romance: "Romantic elements may reflect relationship needs or self-love",
  work: "Work-related content mirrors professional concerns or ambitions",
  school: "School settings often relate to performance anxiety or learning",
  travel: "Travel motifs can indicate life transitions or new perspectives"
};



const THEME_DESCRIPTIONS = {
  adventure: "Dreams of exploration and new experiences",
  romance: "Dreams about relationships and intimacy",
  work: "Dreams related to professional life",
  school: "Dreams about education and learning",
  family: "Dreams involving family members",
  chase: "Dreams about being pursued or chasing",
  falling: "Dreams involving falling or loss of control",
  flying: "Dreams about flying or levitation"
};

const MOOD_INTENSITY_SCALE = {
  happy: {
    base: 70,
    modifiers: {
      'very': +20,
      'extremely': +30,
      'slightly': -15,
      'somewhat': -10
    }
  },
  neutral: {
    base: 50,
    modifiers: {
      'completely': +10,
      'mostly': +5,
      'somewhat': -5
    }
  },
  anxious: {
    base: 60,
    modifiers: {
      'very': +20,
      'extremely': +30,
      'mildly': -15,
      'somewhat': -10
    }
  },
  fearful: {
    base: 80,
    modifiers: {
      'terrified': +20,
      'very': +10,
      'slightly': -15
    }
  },
  confused: {
    base: 55,
    modifiers: {
      'completely': +20,
      'very': +10,
      'somewhat': -5
    }
  }
};

export const calculateMoodIntensity = (mood, dreamText) => {
  const moodConfig = MOOD_INTENSITY_SCALE[mood] || MOOD_INTENSITY_SCALE.neutral;
  let intensity = moodConfig.base;
  
  
  for (const [modifier, value] of Object.entries(moodConfig.modifiers)) {
    if (dreamText.toLowerCase().includes(modifier)) {
      intensity += value;
      break; 
    }
  }
  
  
  return Math.min(100, Math.max(0, intensity));
};

const getMoodDescription = (mood, intensity) => {
  const descriptors = {
    happy: [
      [0, 40, 'slightly happy'],
      [40, 70, 'happy'],
      [70, 90, 'very happy'],
      [90, 101, 'ecstatic']
    ],
    neutral: [
      [0, 40, 'somewhat neutral'],
      [40, 60, 'neutral'],
      [60, 80, 'calm'],
      [80, 101, 'completely neutral']
    ],
    anxious: [
      [0, 40, 'slightly anxious'],
      [40, 70, 'anxious'],
      [70, 90, 'very anxious'],
      [90, 101, 'panicked']
    ],
    fearful: [
      [0, 40, 'slightly fearful'],
      [40, 70, 'fearful'],
      [70, 90, 'terrified'],
      [90, 101, 'petrified']
    ],
    confused: [
      [0, 40, 'somewhat confused'],
      [40, 70, 'confused'],
      [70, 90, 'very confused'],
      [90, 101, 'completely bewildered']
    ]
  };
  
  const ranges = descriptors[mood] || descriptors.neutral;
  for (const [min, max, desc] of ranges) {
    if (intensity >= min && intensity < max) {
      return desc;
    }
  }
  return mood;
};




const THEME_KEYWORDS = {
  adventure: {
    keywords: ['adventure', 'explore', 'journey', 'travel', 'discover', 'quest', 'expedition', 'voyage'],
    weight: 1,
    description: "Dreams of exploration and new experiences",
    relatedThemes: ['discovery', 'freedom']
  },
  romance: {
    keywords: ['love', 'romance', 'kiss', 'date', 'partner', 'relationship', 'crush', 'flirt', 'couple', 'marriage'],
    weight: 1.2,
    description: "Dreams about relationships and intimacy",
    relatedThemes: ['connection', 'emotion']
  },
  work: {
    keywords: ['work', 'job', 'office', 'boss', 'colleague', 'meeting', 'project', 'deadline', 'presentation', 'career'],
    weight: 1,
    description: "Dreams related to professional life",
    relatedThemes: ['stress', 'achievement']
  },
  school: {
    keywords: ['school', 'class', 'teacher', 'homework', 'test', 'exam', 'student', 'university', 'study'],
    weight: 0.9,
    description: "Dreams about education and learning",
    relatedThemes: ['learning', 'pressure']
  },
  family: {
    keywords: ['family', 'parent', 'mother', 'father', 'sibling', 'child', 'home', 'relative', 'ancestor'],
    weight: 1.1,
    description: "Dreams involving family members",
    relatedThemes: ['relationships', 'roots']
  },
  chase: {
    keywords: ['chase', 'run', 'escape', 'flee', 'pursue', 'follow', 'hunt', 'track'],
    weight: 1,
    description: "Dreams about being pursued or chasing",
    relatedThemes: ['fear', 'conflict']
  },
  falling: {
    keywords: ['fall', 'drop', 'plummet', 'tumble', 'descend', 'sink', 'trip', 'slip'],
    weight: 1,
    description: "Dreams involving falling or loss of control",
    relatedThemes: ['anxiety', 'instability']
  },
  flying: {
    keywords: ['fly', 'soar', 'float', 'glide', 'wing', 'airborne', 'levitate', 'hover'],
    weight: 1,
    description: "Dreams about flying or levitation",
    relatedThemes: ['freedom', 'escape']
  }
};


const THEME_PHRASES = {
  work: ["got fired", "missed deadline", "big presentation", "promotion at"],
  romance: ["fell in love", "first kiss", "proposed to", "met my soulmate"],
  anxiety: ["couldn't find", "was lost", "too late", "missed my chance"]
};

export const detectThemes = (dreamText) => {
  if (!dreamText || typeof dreamText !== 'string') return [];
  
  const text = dreamText.toLowerCase();
  const themeScores = {};
  const wordCount = text.split(/\s+/).length;
  const MIN_WORD_COUNT = 20; 

  
  Object.entries(THEME_KEYWORDS).forEach(([theme, {keywords, weight}]) => {
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi'); 
      const matches = text.match(regex);
      if (matches) {
        themeScores[theme] = (themeScores[theme] || 0) + (matches.length * weight);
      }
    });
  });

  
  const maxScore = Math.max(...Object.values(themeScores), 1);
  const threshold = maxScore * 0.3; 

  return Object.entries(themeScores)
    .filter(([_, score]) => score >= threshold)
    .map(([theme, score]) => ({
      theme,
      confidence: Math.min(100, Math.round((score / maxScore) * 100)),
      description: THEME_DESCRIPTIONS[theme],
      keywords: THEME_KEYWORDS[theme].keywords.filter(kw => 
        new RegExp(`\\b${kw}\\b`, 'i').test(text)
      )
    }))
    .sort((a, b) => b.confidence - a.confidence);
};



const analyzeEmotionalTone = (adjectives, emotionWords) => {
  const positiveWords = ['happy', 'joyful', 'peaceful', 'excited', 'calm'];
  const negativeWords = ['scared', 'angry', 'anxious', 'fearful', 'tense'];
  
  const positiveCount = [...adjectives, ...emotionWords]
    .filter(word => positiveWords.includes(word)).length;
  const negativeCount = [...adjectives, ...emotionWords]
    .filter(word => negativeWords.includes(word)).length;

  if (positiveCount > negativeCount + 2) return 'strongly positive';
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount + 2) return 'strongly negative';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
};


const interpretSymbols = (symbols) => {
  return symbols.map(symbol => {
    const meanings = symbolMeanings[symbol.toLowerCase()] || 
      ["personal significance", "unique meaning to you"];
    return {
      symbol,
      meanings,
      primaryMeaning: meanings[0]
    };
  });
};


export const interpretDream = (dreamText, mood = 'neutral') => {
  
  if (!dreamText || typeof dreamText !== 'string' || dreamText.trim().length < 10) {
    throw new Error('Please provide a detailed dream description (at least 10 characters)');
  }

  
  const nlpAnalysis = analyzeDreamText(dreamText);
  const keywords = extractDreamKeywords(dreamText);
  const emotionalTone = analyzeEmotionalTone(nlpAnalysis.adjectives, nlpAnalysis.emotionWords);
  
  
  const uniqueSymbols = [...new Set(nlpAnalysis.nouns)];
  const symbolInterpretations = interpretSymbols(uniqueSymbols.filter(s => symbolMeanings[s.toLowerCase()]));
  
  
  const moodInterpretation = moodInterpretations[mood] || moodInterpretations.neutral;
  let interpretation = `${moodInterpretation.base}. `;
  
  
  interpretation += `The dream's emotional tone is ${emotionalTone}. `;
  
  
  if (symbolInterpretations.length > 0) {
    interpretation += "Key symbols and their potential meanings: ";
    interpretation += symbolInterpretations.map(s => 
      `${s.symbol} (${s.meanings.join(' or ')})`
    ).join(', ') + ". ";
  }
  
  
  if (keywords.length > 0) {
    const topKeywords = keywords.slice(0, 3);
    interpretation += `Prominent themes include ${topKeywords.join(', ')}.`;
  }
  
  
  if (emotionalTone.includes('positive')) {
    interpretation += ` ${moodInterpretation.positive}.`;
  } else if (emotionalTone.includes('negative')) {
    interpretation += ` ${moodInterpretation.negative}.`;
  }
  
  
  interpretation += " Consider how these elements might relate to your current life circumstances.";
 
  const themes = detectThemes(dreamText);
  const archetypes = detectJungianArchetypes(dreamText);
  const intensity = calculateMoodIntensity(mood, dreamText);

  return {
    text: interpretation,
    symbols: symbolInterpretations.map(s => ({
      symbol: s.symbol,
      meaning: s.meanings.join(', '),
      primaryMeaning: s.primaryMeaning
    })),
    themes,
    keywords: keywords.slice(0, 5),
    mood : {
      type: mood,
      intensity,
      description: getMoodDescription(mood, intensity)
    },
    emotionalTone,
    archetypes,
    rawAnalysis: nlpAnalysis
  };
};


export const analyzeMultipleDreams = (dreams) => {
  return dreams.map(dream => ({
    ...dream,
    interpretation: interpretDream(dream.text, dream.mood)
  }));
};


export const analyzeDreamPatterns = (dreams) => {
  if (dreams.length === 0) return null;
  
  
  const symbolFrequency = {};
  dreams.forEach(dream => {
    if (dream.interpretation?.symbols) {
      dream.interpretation.symbols.forEach(symbol => {
        const symbolName = symbol.symbol.toLowerCase();
        symbolFrequency[symbolName] = (symbolFrequency[symbolName] || 0) + 1;
      });
    }
  });
  
  
  const moodFrequency = {};
  dreams.forEach(dream => {
    moodFrequency[dream.mood] = (moodFrequency[dream.mood] || 0) + 1;
  });
  
  
  const sortedDreams = [...dreams].sort((a, b) => new Date(a.date) - new Date(b.date));
  const intervals = [];
  for (let i = 1; i < sortedDreams.length; i++) {
    const diffDays = Math.round(
      (new Date(sortedDreams[i].date) - new Date(sortedDreams[i-1].date)) / (1000 * 60 * 60 * 24));
    intervals.push(diffDays);
  }
  
  
  const tagFrequency = {};
  dreams.forEach(dream => {
    dream.tags?.forEach(tag => {
      tagFrequency[tag] = (tagFrequency[tag] || 0) + 1;
    });
  });
  
  return {
    totalDreams: dreams.length,
    symbolFrequency: Object.entries(symbolFrequency)
      .sort((a, b) => b[1] - a[1]),
    moodFrequency: Object.entries(moodFrequency)
      .sort((a, b) => b[1] - a[1]),
    averageInterval: intervals.length > 0 ? 
      intervals.reduce((a, b) => a + b, 0) / intervals.length : 0,
    firstRecorded: sortedDreams[0].date,
    lastRecorded: sortedDreams[sortedDreams.length - 1].date,
    tagFrequency: Object.entries(tagFrequency)
      .sort((a, b) => b[1] - a[1])
  };
};


export const detectRecurringSymbols = (dreams, threshold = 2) => {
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
    .filter(([_, count]) => count >= threshold)
    .sort((a, b) => b[1] - a[1]);
};


export const analyzeMoodTrends = (dreams) => {
  if (dreams.length === 0) return null;
  
  
  const moodValues = {
    happy: 4,
    neutral: 3,
    confused: 2,
    anxious: 1,
    fearful: 0
  };
  
  
  const sortedDreams = [...dreams].sort((a, b) => 
    new Date(a.date) - new Date(b.date)
  );
  
  
  const firstDate = new Date(sortedDreams[0].date);
  const lastDate = new Date(sortedDreams[sortedDreams.length - 1].date);
  const dayDiff = (lastDate - firstDate) / (1000 * 60 * 60 * 24);
  const groupBy = dayDiff > 90 ? 'monthly' : 'weekly';
  
  
  const groupedDreams = {};
  
  sortedDreams.forEach(dream => {
    const date = new Date(dream.date);
    let periodKey;
    
    if (groupBy === 'weekly') {
      
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      periodKey = weekStart.toISOString().split('T')[0];
    } else {
      
      periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }
    
    if (!groupedDreams[periodKey]) {
      groupedDreams[periodKey] = [];
    }
    
    groupedDreams[periodKey].push({
      ...dream,
      moodValue: moodValues[dream.mood] || 0
    });
  });
  
  
  const moodTrends = Object.entries(groupedDreams).map(([period, dreams]) => {
    const moodSum = dreams.reduce((sum, dream) => sum + dream.moodValue, 0);
    const averageMood = moodSum / dreams.length;
    
    
    const moodCounts = dreams.reduce((counts, dream) => {
      counts[dream.mood] = (counts[dream.mood] || 0) + 1;
      return counts;
    }, {});
    
    
    const dominantMood = Object.entries(moodCounts)
      .sort((a, b) => b[1] - a[1])[0][0];
    
    return {
      period,
      date: period, 
      averageMood,
      dominantMood,
      dreamCount: dreams.length,
      moodDistribution: moodCounts
    };
  });
  
  
  moodTrends.sort((a, b) => new Date(a.date) - new Date(b.date));
  
  return {
    groupBy,
    moodTrends,
    overallAverage: moodTrends.reduce((sum, trend) => sum + trend.averageMood, 0) / moodTrends.length,
    firstDate: sortedDreams[0].date,
    lastDate: sortedDreams[sortedDreams.length - 1].date,
    totalDreams: dreams.length
  };
};


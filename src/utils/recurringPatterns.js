
const PATTERN_THRESHOLDS = {
  SYMBOL: 3,      
  THEME: 2,       
  MOOD: 4,        
  TIME_WINDOW: 30 
};


export const detectRecurringPatterns = (dreams) => {
  if (dreams.length < 3) return []; 
  
  const now = new Date();
  const recentDreams = dreams.filter(dream => 
    (now - new Date(dream.date)) / (1000 * 60 * 60 * 24) <= PATTERN_THRESHOLDS.TIME_WINDOW
  );

  const patterns = [
    ...detectRecurringSymbols(recentDreams),
    ...detectRecurringThemes(recentDreams),
    ...detectConsecutiveMoods(recentDreams),
    ...detectTimeBasedPatterns(recentDreams)
  ];

  return patterns.sort((a, b) => b.significance - a.significance);
};


const detectRecurringSymbols = (dreams) => {
  const symbolCounts = {};
  
  dreams.forEach(dream => {
    if (dream.interpretation?.symbols) {
      dream.interpretation.symbols.forEach(symbol => {
        const symbolName = symbol.symbol.toLowerCase();
        symbolCounts[symbolName] = (symbolCounts[symbolName] || 0) + 1;
      });
    }
  });

  return Object.entries(symbolCounts)
    .filter(([_, count]) => count >= PATTERN_THRESHOLDS.SYMBOL)
    .map(([symbol, count]) => ({
      type: 'symbol',
      pattern: symbol,
      count,
      significance: count / PATTERN_THRESHOLDS.SYMBOL,
      message: `The symbol "${symbol}" has appeared ${count} times in your recent dreams.`,
      lastOccurrence: dreams.find(d => 
        d.interpretation?.symbols?.some(s => s.symbol.toLowerCase() === symbol)
      ).date
    }));
};


const detectRecurringThemes = (dreams) => {
  const themeCounts = {};
  
  dreams.forEach(dream => {
    if (dream.interpretation?.themes) {
      dream.interpretation.themes.forEach(theme => {
        const themeName = theme.theme.toLowerCase();
        themeCounts[themeName] = (themeCounts[themeName] || 0) + 1;
      });
    }
  });

  return Object.entries(themeCounts)
    .filter(([_, count]) => count >= PATTERN_THRESHOLDS.THEME)
    .map(([theme, count]) => ({
      type: 'theme',
      pattern: theme,
      count,
      significance: count / PATTERN_THRESHOLDS.THEME,
      message: `The theme "${theme}" has appeared in ${count} of your recent dreams.`,
      lastOccurrence: dreams.find(d => 
        d.interpretation?.themes?.some(t => t.theme.toLowerCase() === theme)
      ).date
    }));
};


const detectConsecutiveMoods = (dreams) => {
  const patterns = [];
  let currentMood = null;
  let currentCount = 0;
  
  
  const sortedDreams = [...dreams].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );

  sortedDreams.forEach(dream => {
    if (dream.mood === currentMood) {
      currentCount++;
    } else {
      if (currentCount >= PATTERN_THRESHOLDS.MOOD) {
        patterns.push({
          type: 'mood',
          pattern: currentMood,
          count: currentCount,
          significance: currentCount / PATTERN_THRESHOLDS.MOOD,
          message: `You've had ${currentCount} consecutive ${currentMood} dreams.`,
          lastOccurrence: sortedDreams[
            sortedDreams.findIndex(d => d.mood === currentMood)
          ].date
        });
      }
      currentMood = dream.mood;
      currentCount = 1;
    }
  });

  return patterns;
};

const detectTimeBasedPatterns = (dreams) => {
  const patterns = [];
  const dayCounts = {
    0: 0, 
    1: 0, 
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0  
  };

  dreams.forEach(dream => {
    const day = new Date(dream.date).getDay();
    dayCounts[day]++;
  });


  const averagePerDay = dreams.length / 7;
  Object.entries(dayCounts).forEach(([day, count]) => {
    if (count > averagePerDay * 1.5) { 
      const dayName = ['Sunday','Monday','Tuesday','Wednesday',
                      'Thursday','Friday','Saturday'][day];
      patterns.push({
        type: 'time',
        pattern: dayName,
        count,
        significance: count / averagePerDay,
        message: `You frequently dream on ${dayName}s (${count} occurrences).`,
        lastOccurrence: dreams.find(d => 
          new Date(d.date).getDay() === parseInt(day)).date
      });
    }
  });

  return patterns;
};
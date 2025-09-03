// utils/jungianArchetypes.js

const JUNGIAN_ARCHETYPES = {
  SELF: {
    name: "The Self",
    description: "Represents wholeness and the unified psyche",
    symbols: ["mandala", "circle", "square", "child", "divine child", "golden ball"],
    themes: ["wholeness", "unity", "center", "total personality"],
    emotions: ["awe", "peace", "completeness"],
    characterRoles: ["wise child", "divine being", "unified figure"],
    narrativePatterns: ["achieving balance", "finding center", "symbolic completion"],
    interpretation: "Indicates psychological integration and self-realization",
    weight: 1.5
  },
  SHADOW: {
    name: "The Shadow",
    description: "Represents repressed aspects of personality",
    symbols: ["dark figure", "monster", "enemy", "stalker", "beast"],
    themes: ["fear", "anger", "shame", "hidden aspects"],
    emotions: ["fear", "anger", "disgust", "unease"],
    characterRoles: ["dark stranger", "threatening figure", "unknown pursuer"],
    narrativePatterns: ["being chased", "confronting darkness", "facing unknown"],
    interpretation: "Suggests confronting denied aspects of yourself",
    weight: 1.3
  },
  ANIMA: {
    name: "The Anima",
    description: "Feminine aspect in the male unconscious",
    symbols: ["mysterious woman", "goddess", "siren", "sophia"],
    themes: ["relationships", "femininity", "emotions", "intuition"],
    emotions: ["attraction", "longing", "fascination"],
    characterRoles: ["feminine guide", "alluring woman", "muse"],
    narrativePatterns: ["romantic encounter", "feminine guidance", "emotional revelation"],
    interpretation: "Represents connection to feminine qualities or relationships",
    weight: 1.2
  },
  ANIMUS: {
    name: "The Animus",
    description: "Masculine aspect in the female unconscious",
    symbols: ["hero", "wise man", "warrior", "king"],
    themes: ["action", "logic", "assertiveness", "masculinity"],
    emotions: ["respect", "admiration", "intimidation"],
    characterRoles: ["masculine guide", "authority figure", "protector"],
    narrativePatterns: ["masculine guidance", "intellectual challenge", "confrontation"],
    interpretation: "Represents connection to masculine qualities or relationships",
    weight: 1.2
  },
  PERSONA: {
    name: "The Persona",
    description: "Social mask presented to the world",
    symbols: ["mask", "costume", "uniform", "role"],
    themes: ["appearances", "social identity", "performance"],
    emotions: ["anxiety", "relief", "frustration"],
    characterRoles: ["performer", "actor", "public figure"],
    narrativePatterns: ["identity confusion", "role playing", "social performance"],
    interpretation: "Concerns about social identity and self-presentation",
    weight: 1.1
  }
};

const ARCHETYPAL_CONTEXTS = {
  TRANSFORMATION: {
    triggers: ["transform", "change", "become", "metamorphosis"],
    archetypes: ["SELF", "SHADOW", "TRICKSTER"]
  },
  CONFLICT: {
    triggers: ["fight", "battle", "argument", "oppose"],
    archetypes: ["HERO", "SHADOW", "TRICKSTER"]
  }
};

const ARCHETYPAL_RELATIONSHIPS = {
  
  SHADOW: {
    opposite: "SELF",
    oftenWith: ["PERSONA"],
    transformsTo: ["SELF"]
  },
  ANIMA: {
    oftenWith: ["ANIMUS"],
    complementary: "ANIMUS"
  }
};

const NARRATIVE_PATTERNS = {
  TRANSFORMATION: {
    triggers: ["transform into", "become", "change form", "metamorphosis"],
    archetypes: ["SELF", "SHADOW"]
  },
  CONFLICT: {
    triggers: ["fight with", "battle against", "struggle with", "oppose"],
    archetypes: ["SHADOW", "HERO"]
  }
};

export const detectJungianArchetypes = (dream) => {
  
  const { 
    text = '', 
    emotions = [], 
    characters = [], 
    symbols = [] 
  } = dream || {};
  const content = text.toLowerCase();
  const detected = [];
  const contextMatches = {};

  
  Object.entries(JUNGIAN_ARCHETYPES).forEach(([key, archetype]) => {
    const symbolMatches = archetype.symbols.filter(s => 
      new RegExp(`\\b${s}\\b`, 'i').test(content)
    );
    const themeMatches = archetype.themes.filter(t => 
      new RegExp(`\\b${t}\\b`, 'i').test(content)
    );
   

    const normalizedEmotions = emotions
    .filter(e => e && typeof e === 'string')
    .map(e => e.toLowerCase());

     const emotionMatches = normalizedEmotions.filter(e => 
      (archetype.emotions || []).includes(e)
    );

    if (symbolMatches.length > 0 || themeMatches.length > 0 || emotionMatches.length > 0) {
      detected.push({
        archetype: key,
        name: archetype.name,
        confidence: calculateConfidence(symbolMatches, themeMatches, emotionMatches, archetype.weight),
        evidence: {
          symbols: symbolMatches,
          themes: themeMatches,
          emotions: emotionMatches
        },
        interpretation: archetype.interpretation
      });
    }
  });

  
  characters.forEach(character => {
    Object.entries(JUNGIAN_ARCHETYPES).forEach(([key, archetype]) => {
      const roleMatches = archetype.roles?.some(r => 
        character.role && new RegExp(r, 'i').test(character.role)
      );
      const descMatches = archetype.descriptions?.some(d => 
        character.description && new RegExp(d, 'i').test(character.description)
      );

      if (roleMatches || descMatches) {
        detected.push({
          archetype: key,
          name: archetype.name,
          confidence: 80, 
          evidence: {
            character: character.name,
            role: character.role,
            description: character.description
          },
          interpretation: `${archetype.name} represented by ${character.name}`
        });
      }
    });
  });

  
  Object.entries(ARCHETYPAL_CONTEXTS).forEach(([context, { triggers, archetypes }]) => {
    const hasContext = triggers.some(t => new RegExp(t, 'i').test(content));
    if (hasContext) {
      archetypes.forEach(archetype => {
        contextMatches[archetype] = (contextMatches[archetype] || 0) + 1;
      });
    }
  });

  
  detected.forEach(d => {
    if (contextMatches[d.archetype]) {
      d.confidence = Math.min(100, d.confidence + (contextMatches[d.archetype] * 10));
      d.contextualBoost = true;
    }
  });

  
  const uniqueDetected = [];
  const seen = new Set();
  
  detected.forEach(d => {
    if (!seen.has(d.archetype)) {
      seen.add(d.archetype);
      uniqueDetected.push(d);
    } else {
      const existing = uniqueDetected.find(x => x.archetype === d.archetype);
      if (d.confidence > existing.confidence) {
        Object.assign(existing, d);
      }
    }
  });

  return uniqueDetected.sort((a, b) => b.confidence - a.confidence);
};

const calculateConfidence = (symbols, themes, emotions, weight = 1) => {
  const symbolScore = symbols.length * 20;
  const themeScore = themes.length * 15;
  const emotionScore = emotions.length * 25;
  return Math.min(100, (symbolScore + themeScore + emotionScore) * weight);
};


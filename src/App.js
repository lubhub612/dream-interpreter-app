import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DreamForm from './components/DreamForm';
import Interpretation from './components/Interpretation';
import DreamHistory from './components/DreamHistory';
import SymbolDictionary from './components/SymbolDictionary';
import SearchFilter from './components/SearchFilter';
import PatternsAnalysis from './components/PatternsAnalysis';
import MoodTimeline from './components/MoodTimeline';
import PatternAlerts from './components/PatternAlerts';
import MoodIntensityChart from './components/MoodIntensityChart';
import MoodSummary from './components/MoodSummary';
import WordCloud from './components/WordCloud';
import Footer from './components/Footer';
import { interpretDream } from './utils/dreamInterpreter';
import './App.css';


const App = () => {
  const [interpretation, setInterpretation] = useState(null);
  const [dreams, setDreams] = useState([]);
   const [error, setError] = useState(null);
   const [filteredDreams, setFilteredDreams] = useState([]);
const [activeFilters, setActiveFilters] = useState({
  searchTerm: '',
  mood: 'all',
  dateRange: { start: null, end: null },
  tag: 'all'
});


   useEffect(() => {
    const savedDreams = localStorage.getItem('dreamJournal');
    if (savedDreams) {
      setDreams(JSON.parse(savedDreams));
    }
  }, []);

  
  useEffect(() => {
    localStorage.setItem('dreamJournal', JSON.stringify(dreams));
  }, [dreams]);

  useEffect(() => {
  const filtered = dreams.filter(dream => {
    
    const matchesSearch = activeFilters.searchTerm === '' || 
      dream.text.toLowerCase().includes(activeFilters.searchTerm.toLowerCase()) ||
      (dream.interpretation && dream.interpretation.text.toLowerCase().includes(activeFilters.searchTerm.toLowerCase()));

    
    const matchesMood = activeFilters.mood === 'all' || 
      dream.mood === activeFilters.mood;

    
    const dreamDate = new Date(dream.date);
    const matchesDate = !activeFilters.dateRange.start || !activeFilters.dateRange.end || 
      (dreamDate >= new Date(activeFilters.dateRange.start) && 
       dreamDate <= new Date(activeFilters.dateRange.end));

    
    const matchesTag = activeFilters.tag === 'all' || 
      dream.tags.includes(activeFilters.tag);

    return matchesSearch && matchesMood && matchesDate && matchesTag;
  });

  setFilteredDreams(filtered);
}, [dreams, activeFilters]);


  const interpretDream1 = (dreamData) => {
    setError(null);

    try {
      console.group('Dream Interpretation');
      console.log('Received (App):', {
    type: typeof dreamData,
    constructor: dreamData?.constructor?.name,
    value: dreamData
  });

  
 
      
      if (dreamData === undefined || dreamData === null) {
        throw new Error('No dream data received');
      }


      if (typeof dreamData !== 'object' || Array.isArray(dreamData)) {
        throw new Error(`Expected object, received ${typeof dreamData}`);
      } 
      
      
      const { dreamText, mood = 'neutral' } = dreamData;
      
      
      if (typeof dreamText !== 'string') {
        throw new Error('Dream text must be a string');
      }
      
      const trimmedText = dreamText.trim();
      if (!trimmedText) {
        throw new Error('Please describe your dream');
      }
      
      if (trimmedText.length < 10) {
        throw new Error('Please provide more details (at least 10 characters)');
      }
      
      
      const validMoods = ['happy', 'neutral', 'anxious', 'fearful', 'confused'];
      if (!validMoods.includes(mood)) {
        throw new Error(`Invalid mood: ${mood}`);
      }

      
      console.log('Interpreting dream with:', { dreamText: trimmedText, mood });
      const interpretationResult = interpretDream(trimmedText, mood);
      console.log('Interpretation result:', interpretationResult);
      
      const newDream = {
        id: Date.now(), 
        text: trimmedText,
        mood,
        intensity : dreamData.intensity,
        tags: dreamData.tags || [],
        date: dreamData.date.toISOString(),
        interpretation: interpretationResult,
      };

      setInterpretation(interpretationResult);
      setDreams(prevDreams => [newDream, ...prevDreams]);
    } catch (error) {
      console.groupEnd();
      console.error('Interpretation Error:', {
        message: error.message,
        receivedData: dreamData,
        stack: error.stack
      });
      setError(error.message);
      
    }

  };

  const selectDream = (dream) => {
    setInterpretation(dream.interpretation);
  };

  const deleteDream = (id) => {
    setDreams(prev => prev.filter(dream => dream.id !== id));
  };

  const updateDreamTags = (id, newTags) => {
    setDreams(prev => prev.map(dream => 
      dream.id === id ? { ...dream, tags: newTags } : dream
    ));
  };

  const handleSearch = (searchTerm) => {
  setActiveFilters(prev => ({ ...prev, searchTerm }));
};

const handleFilterByMood = (mood) => {
  setActiveFilters(prev => ({ ...prev, mood }));
};

const handleFilterByDate = (dateRange) => {
  setActiveFilters(prev => ({ 
    ...prev, 
    dateRange: {
      start: dateRange.start || null,
      end: dateRange.end || null
    }
  }));
};

const handleFilterByTags = (tag) => {
  setActiveFilters(prev => ({ ...prev, tag }));
};

  return (
    <div className="app">
      <Header />
      {error && (
        <div className="global-error">
          {error}
          <button onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}
      <main className="main-content">
        <div className="left-column">
          
          <DreamForm onInterpret={interpretDream1} />
          {interpretation && (
            <Interpretation 
              interpretation={interpretation} 
              symbols={interpretation.symbols} 
            />
          )}
          {dreams && (
            <>
          <MoodSummary dreams={dreams} />
          <PatternsAnalysis dreams={dreams} />
          <WordCloud dreams={dreams} />
          <DreamHistory 
            dreams={filteredDreams} 
            onSelectDream={(dream) => setInterpretation(dream.interpretation)}
            onDeleteDream={deleteDream}
            onUpdateTags={updateDreamTags}
          />
          </>
          )}
          <MoodTimeline dreams={dreams} />
        <MoodIntensityChart dreams={dreams} />
          
        </div>
        <div className="right-column">
        <SearchFilter dreams={dreams} />
        <PatternAlerts dreams={dreams} />
        <SymbolDictionary />
          
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
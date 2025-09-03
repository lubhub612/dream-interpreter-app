import React, { useState } from 'react';
import { interpretDream } from '../utils/dreamInterpreter';
import './DreamForm.css';

const DreamForm = ({ onInterpret }) => {
  const [dreamText, setDreamText] = useState('');
  const [mood, setMood] = useState('neutral');
  const [tags, setTags] = useState('');
  const [intensity, setIntensity] = useState(50);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!dreamText.trim()) {
      alert('Please describe your dream');
      return;
    }

    setIsLoading(true);
    
    
    const processedTags = tags.split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const dreamData = {
      dreamText: dreamText.trim(),
      mood,
      intensity,
      tags: processedTags,
      date: new Date() 
    };

    onInterpret(dreamData);
    setIsLoading(false);
  };

  return (
    <form className="dream-form" onSubmit={handleSubmit}>
      <h2>Describe Your Dream</h2>
      <textarea
        value={dreamText}
        onChange={(e) => setDreamText(e.target.value)}
        placeholder="Describe your dream in detail..."
        required
      />
      
      <div className="form-group">
        <label>Mood:</label>
        <select value={mood} onChange={(e) => setMood(e.target.value)}>
          <option value="happy">Happy</option>
          <option value="neutral">Neutral</option>
          <option value="anxious">Anxious</option>
          <option value="fearful">Fearful</option>
          <option value="confused">Confused</option>
        </select>
      </div>

      <div className="form-group">
        
        <label>
  Mood Intensity: 
  <span className="intensity-value" data-intensity={intensity}>
    {intensity}%
  </span>
</label>
        <input
          type="range"
          min="0"
          max="100"
          value={intensity}
          onChange={(e) => setIntensity(parseInt(e.target.value))}
          className="intensity-slider"
          data-mood={mood}
        />
        <div className="intensity-labels">
          <span>Mild</span>
          <span>Moderate</span>
          <span>Intense</span>
        </div>
      </div>
      
      <div className="form-group">
        <label>Tags (comma separated):</label>
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="e.g., flying, water, childhood"
        />
      </div>
      
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Save & Interpret Dream'}
      </button>
    </form>
  );
};

export default DreamForm;


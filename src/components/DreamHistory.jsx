import React, { useState } from 'react';
import './DreamHistory.css';

const DreamHistory = ({ dreams, onSelectDream, onDeleteDream, onUpdateTags }) => {
  const [editingTags, setEditingTags] = useState(null);
  const [tempTags, setTempTags] = useState('');

  const handleEditTags = (dream) => {
    setEditingTags(dream.id);
    setTempTags(dream.tags.join(', '));
  };

  const saveTags = (id) => {
    const processedTags = tempTags.split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
    onUpdateTags(id, processedTags);
    setEditingTags(null);
  };

  return (
    <div className="dream-history">
      <h3>Your Dream Journal</h3>
      
      {dreams.length === 0 ? (
        <p className="empty-message">No dreams saved yet. Record your first dream!</p>
      ) : (
        <ul className="dream-list">
          {dreams.map(dream => (
            <li key={dream.id} className="dream-item">
              <div className="dream-header">
                <span className="dream-date">
                  {new Date(dream.date).toLocaleDateString()}
                </span>
                <span className="dream-mood" data-mood={dream.mood}>
                  {dream.mood} 
                </span>
              </div>
              
              <p 
                className="dream-preview" 
                onClick={() => onSelectDream(dream)}
              >
                {dream.text.substring(0, 60)}... 
              </p>
              
              <div className="dream-tags">
                {editingTags === dream.id ? (
                  <div className="tags-edit">
                    <input
                      type="text"
                      value={tempTags}
                      onChange={(e) => setTempTags(e.target.value)}
                      placeholder="Enter tags separated by commas"
                    />
                    <button onClick={() => saveTags(dream.id)}>Save</button>
                    <button onClick={() => setEditingTags(null)}>Cancel</button>
                  </div>
                ) : (
                  <>
                    {dream.tags.length > 0 ? (
                      dream.tags.map((tag, index) => (
                        <span key={index} className="tag">{tag}</span>
                      ))
                    ) : (
                      <span className="no-tags">No tags</span>
                    )}
                    <button 
                      className="edit-tags-btn"
                      onClick={() => handleEditTags(dream)}
                    >
                      Edit Tags
                    </button>
                  </>
                )}
              </div>
              
              <button 
                className="delete-btn"
                onClick={() => onDeleteDream(dream.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default DreamHistory;




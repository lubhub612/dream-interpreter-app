import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './MoodTimeline.css';


const moodValues = {
  happy: 4,
  neutral: 3,
  confused: 2,
  anxious: 1,
  fearful: 0
};

const MoodTimeline = ({ dreams }) => {
  
  const processData = () => {
    if (dreams.length === 0) return [];
    
    
    const sortedDreams = [...dreams].sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );
    
    
    const dateFormat = getDateFormat(sortedDreams);
    
    
    const timelineData = [];
    const moodCounts = {};
    const moodSums = {};
    
    sortedDreams.forEach(dream => {
      const date = new Date(dream.date);
      let periodKey;
      
      if (dateFormat === 'weekly') {
        
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        periodKey = weekStart.toISOString().split('T')[0];
      } else {
        
        periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }
      
      if (!moodCounts[periodKey]) {
        moodCounts[periodKey] = 0;
        moodSums[periodKey] = 0;
      }
      
      moodCounts[periodKey]++;
      moodSums[periodKey] += moodValues[dream.mood] || 0;
    });
    
    
    Object.keys(moodCounts).forEach(key => {
      timelineData.push({
        period: formatPeriodLabel(key, dateFormat),
        date: key,
        mood: moodSums[key] / moodCounts[key],
        count: moodCounts[key]
      });
    });
    
    return timelineData.sort((a, b) => new Date(a.date) - new Date(b.date));
  };
  
  
  const getDateFormat = (dreams) => {
    if (dreams.length < 2) return 'weekly';
    
    const firstDate = new Date(dreams[0].date);
    const lastDate = new Date(dreams[dreams.length - 1].date);
    const dayDiff = (lastDate - firstDate) / (1000 * 60 * 60 * 24);
    
    return dayDiff > 90 ? 'monthly' : 'weekly';
  };
  
  
  const formatPeriodLabel = (periodKey, dateFormat) => {
    if (dateFormat === 'weekly') {
      const date = new Date(periodKey);
      const endDate = new Date(date);
      endDate.setDate(date.getDate() + 6);
      return `${date.toLocaleDateString('default', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('default', { day: 'numeric' })}`;
    } else {
      const [year, month] = periodKey.split('-');
      return new Date(year, month - 1).toLocaleDateString('default', { month: 'long', year: 'numeric' });
    }
  };
  
  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const moodValue = payload[0].value;
      let moodLabel = '';
      let moodColor = '';
      
      if (moodValue >= 3.5) {
        moodLabel = 'Mostly Happy';
        moodColor = '#4caf50';
      } else if (moodValue >= 2.5) {
        moodLabel = 'Mostly Neutral';
        moodColor = '#2196f3';
      } else if (moodValue >= 1.5) {
        moodLabel = 'Mostly Confused';
        moodColor = '#ff9800';
      } else {
        moodLabel = 'Mostly Anxious/Fearful';
        moodColor = '#f44336';
      }
      
      return (
        <div className="custom-tooltip">
          <p className="period">{label}</p>
          <p className="mood" style={{ color: moodColor }}>
            {moodLabel} (Avg: {moodValue.toFixed(1)})
          </p>
          <p className="count">{payload[0].payload.count} dreams</p>
        </div>
      );
    }
    return null;
  };

  const chartData = processData();

  return (
    <div className="mood-timeline">
      <h3>Mood Over Time</h3>
      
      {chartData.length === 0 ? (
        <p className="empty-message">Record more dreams to see mood trends</p>
      ) : (
        <>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="period" 
                  tick={{ fontSize: 12 }}
                  tickMargin={10}
                />
                <YAxis 
                  domain={[0, 4]}
                  tickCount={5}
                  tickFormatter={(value) => {
                    const moods = Object.entries(moodValues);
                    const mood = moods.find(m => m[1] === value);
                    return mood ? mood[0] : '';
                  }}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke="#6e8efb"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Average Mood"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mood-legend">
            <div className="legend-item">
              <span className="color-box" style={{ backgroundColor: '#4caf50' }}></span>
              <span>Happy (4)</span>
            </div>
            <div className="legend-item">
              <span className="color-box" style={{ backgroundColor: '#2196f3' }}></span>
              <span>Neutral (3)</span>
            </div>
            <div className="legend-item">
              <span className="color-box" style={{ backgroundColor: '#ff9800' }}></span>
              <span>Confused (2)</span>
            </div>
            <div className="legend-item">
              <span className="color-box" style={{ backgroundColor: '#f44336' }}></span>
              <span>Anxious/Fearful (0-1)</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MoodTimeline;
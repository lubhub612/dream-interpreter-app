import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './MoodIntensityChart.css';

const MoodIntensityChart = ({ dreams }) => {
  
  const processData = () => {
    if (!dreams || dreams.length === 0) return [];
    
    
    const sortedDreams = [...dreams].sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );
    
    return sortedDreams.map(dream => ({
      date: new Date(dream.date).toLocaleDateString(),
      mood: dream.type,
      intensity: dream.intensity,
      description: dream.description
    }));
  };

  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-tooltip">
          <p className="date">{label}</p>
          <p className="mood" data-mood={data.mood}>
            Mood: <strong>{data.mood}</strong>
          </p>
          <p className="intensity">
            Intensity: <strong>{data.intensity}/100</strong>
          </p>
          <p className="description">{data.description}</p>
        </div>
      );
    }
    return null;
  };

  
  const moodColors = {
    happy: '#4caf50',
    neutral: '#2196f3',
    anxious: '#ff9800',
    fearful: '#f44336',
    confused: '#9c27b0'
  };

  const chartData = processData();

  return (
    <div className="mood-intensity-chart">
      <h3>Mood Intensity Over Time</h3>
      
      {chartData.length === 0 ? (
        <p className="empty-message">Record more dreams to see mood intensity trends</p>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickMargin={10}
              />
              <YAxis 
                domain={[0, 100]}
                tickCount={6}
                tick={{ fontSize: 12 }}
                label={{ 
                  value: 'Intensity', 
                  angle: -90, 
                  position: 'insideLeft',
                  fontSize: 14
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="intensity"
                stroke="#6e8efb"
                strokeWidth={2}
                dot={props => (
                  <circle
                    cx={props.cx}
                    cy={props.cy}
                    r={6}
                    fill={moodColors[props.payload.mood] || '#6e8efb'}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                )}
                activeDot={props => (
                  <circle
                    cx={props.cx}
                    cy={props.cy}
                    r={8}
                    fill={moodColors[props.payload.mood] || '#6e8efb'}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                )}
              />
            </LineChart>
          </ResponsiveContainer>
          
          <div className="mood-legend">
            {Object.entries(moodColors).map(([mood, color]) => (
              <div key={mood} className="legend-item">
                <span 
                  className="color-box" 
                  style={{ backgroundColor: color }}
                ></span>
                <span className="mood-label">{mood}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodIntensityChart;
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import './WordCloud.css';


const EMOTIONAL_TERMS = {
  
  happy: 8, joy: 7, love: 9, peaceful: 6, excited: 5, 
  content: 5, hopeful: 6, grateful: 5, cheerful: 5,
  
  
  sad: 8, angry: 7, anxious: 9, fearful: 9, stressed: 6,
  lonely: 5, guilty: 5, ashamed: 5, frustrated: 6,
  
  
  confused: 7, curious: 5, surprised: 5, nostalgic: 4,
  conflicted: 6, overwhelmed: 7, detached: 5
};

const WordCloud = ({ dreams }) => {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!dreams || dreams.length === 0) return;

    
    const allText = dreams.map(d => d.text).join(' ').toLowerCase();

    
    const termCounts = Object.keys(EMOTIONAL_TERMS).reduce((acc, term) => {
      const regex = new RegExp(`\\b${term}\\b`, 'gi');
      const matches = allText.match(regex);
      if (matches) {
        acc[term] = matches.length * EMOTIONAL_TERMS[term];
      }
      return acc;
    }, {});

    
    const terms = Object.entries(termCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30) 
      .map(([text, count]) => ({ text, count }));

    if (terms.length === 0) return;

    
    const width = svgRef.current.clientWidth;
    const height = 300;

    
    d3.select(svgRef.current).selectAll('*').remove();

    
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    
    const layout = d3.arc.cloud()
      .size([width, height])
      .words(terms.map(d => ({ text: d.text, size: d.count * 2 })))
      .padding(5)
      .rotate(() => (Math.random() - 0.5) * 30) 
      .font('sans-serif')
      .fontSize(d => d.size)
      .on('end', draw);

    layout.start();

    function draw(words) {
      
      const colorScale = d3.scaleLinear()
        .domain([-10, 0, 10]) 
        .range(['#f44336', '#9e9e9e', '#4caf50']); 

      
      const getWordColor = (word) => {
        if (['happy', 'joy', 'love', 'peaceful', 'excited', 'content', 'hopeful', 'grateful', 'cheerful'].includes(word)) {
          return colorScale(5); 
        } else if (['sad', 'angry', 'anxious', 'fearful', 'stressed', 'lonely', 'guilty', 'ashamed', 'frustrated'].includes(word)) {
          return colorScale(-5); 
        }
        return colorScale(0); 
      };

      svg.append('g')
        .attr('transform', `translate(${width/2},${height/2})`)
        .selectAll('text')
        .data(words)
        .enter().append('text')
        .style('font-size', d => `${d.size}px`)
        .style('font-family', 'sans-serif')
        .style('fill', d => getWordColor(d.text))
        .attr('text-anchor', 'middle')
        .attr('transform', d => `translate(${[d.x, d.y]})rotate(${d.rotate})`)
        .text(d => d.text)
        .on('mouseover', function() {
          d3.select(this).style('font-weight', 'bold');
        })
        .on('mouseout', function() {
          d3.select(this).style('font-weight', 'normal');
        });
    }

  }, [dreams]);

  return (
    <div className="word-cloud-container">
      <h3>Emotional Word Cloud</h3>
      {dreams && dreams.length > 0 ? (
        <>
          <p className="description">
            Most prominent emotional terms in your dreams. Size indicates frequency and importance.
          </p>
          <div className="cloud-wrapper">
            <svg ref={svgRef} className="word-cloud"></svg>
          </div>
          <div className="legend">
            <div className="legend-item">
              <span className="color-box positive"></span>
              <span>Positive Emotions</span>
            </div>
            <div className="legend-item">
              <span className="color-box negative"></span>
              <span>Negative Emotions</span>
            </div>
            <div className="legend-item">
              <span className="color-box neutral"></span>
              <span>Neutral/Complex</span>
            </div>
          </div>
        </>
      ) : (
        <p className="empty-message">No dream data available for word cloud</p>
      )}
    </div>
  );
};

export default WordCloud;
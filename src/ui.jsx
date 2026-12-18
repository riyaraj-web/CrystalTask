import { useState } from 'react';

// Score chips for displaying review scores
export function ScoreChip({ label, value }) {
  const isLow = value <= 2;
  return (
    <span className={`score-chip ${isLow ? 'low' : 'neutral'}`}>
      {label}: {value}
    </span>
  );
}

// Score input (1-5 segmented control)
export function ScoreInput({ label, value, onChange, name }) {
  return (
    <div className="score-input">
      <label className="score-label" id={`${name}-label`}>{label}</label>
      <div className="score-buttons" role="radiogroup" aria-labelledby={`${name}-label`}>
        {[1, 2, 3, 4, 5].map(score => {
          const isLow = score <= 2;
          const isActive = value === score;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={isActive}
              className={`score-btn ${isLow ? 'low' : ''} ${isActive ? 'active' : ''}`}
              onClick={() => onChange(score)}
            >
              {score}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Sparkline for employee dashboard
export function Sparkline({ data }) {
  if (!data || data.length === 0) return null;

  const width = 200;
  const height = 40;
  const padding = 4;
  const max = 5;
  const min = 1;

  const points = data.map((value, index) => {
    const x = padding + (index / (data.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((value - min) / (max - min)) * (height - 2 * padding);
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="sparkline" aria-label="Score trend over time">
      <polyline
        points={points}
        fill="none"
        stroke="var(--facet-teal)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((value, index) => {
        const x = padding + (index / (data.length - 1)) * (width - 2 * padding);
        const y = height - padding - ((value - min) / (max - min)) * (height - 2 * padding);
        return (
          <circle
            key={index}
            cx={x}
            cy={y}
            r="3"
            fill="var(--facet-teal)"
          />
        );
      })}
    </svg>
  );
}

// Format month for display
export function formatMonth(monthStr) {
  const [year, month] = monthStr.split('-');
  const date = new Date(year, parseInt(month) - 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// Format date
export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// Calculate average of three scores
export function calculateAverage(outputQuality, attendance, teamwork) {
  return ((outputQuality + attendance + teamwork) / 3).toFixed(1);
}

// Get current month in YYYY-MM format
export function getCurrentMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// Generate list of months from start to current
export function getMonthOptions(startYear = 2024) {
  const current = new Date();
  const months = [];
  
  for (let year = startYear; year <= current.getFullYear(); year++) {
    const maxMonth = year === current.getFullYear() ? current.getMonth() + 1 : 12;
    for (let month = 1; month <= maxMonth; month++) {
      const monthStr = `${year}-${String(month).padStart(2, '0')}`;
      months.push(monthStr);
    }
  }
  
  return months.reverse(); // Newest first
}

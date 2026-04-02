import React from 'react';
import StatCard from './StatCard';

const StatsGrid = ({ cards }) => {
  return (
    <div className="stats-grid">
      {cards.map((card, index) => (
        <StatCard 
          key={index}
          icon={card.icon}
          label={card.label}
          value={card.value}
          colorClass={card.colorClass}
        />
      ))}
    </div>
  );
};

export default StatsGrid;

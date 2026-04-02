import React from 'react';

const StatCard = ({ icon: Icon, label, value, colorClass }) => {
  return (
    <div className="stat-card">
      <div className={`icon-box ${colorClass}`}><Icon size={24} /></div>
      <div>
        <h3>{label}</h3>
        <p>{value}</p>
      </div>
    </div>
  );
};

export default StatCard;

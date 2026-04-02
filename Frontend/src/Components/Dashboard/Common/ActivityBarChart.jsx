import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';


const ActivityBarChart = ({ data, title }) => {
  return (
    <div className="chart-box">
      <h3>{title || 'Activity Hub'}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis 
            dataKey="date" 
            tickFormatter={(date) => date.slice(5)} 
            style={{ fontSize: '12px' }} 
          />
          <YAxis allowDecimals={false} style={{ fontSize: '12px' }} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
          <Legend />
          <Bar dataKey="dailyUploads" name="Uploads" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="dailyDownloads" name="Downloads" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ActivityBarChart;

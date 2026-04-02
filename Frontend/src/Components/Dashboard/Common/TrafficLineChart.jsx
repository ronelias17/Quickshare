import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import FormatBytes from '../../../HelperFunctions/FormatBytes';


const TrafficLineChart = ({ data, title }) => {
  return (
    <div className="chart-box">
      <h3>{title || 'Traffic Volume'}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis 
            dataKey="date" 
            tickFormatter={(date) => date.slice(5)} 
            style={{ fontSize: '12px' }} 
          />
          <YAxis 
            tickFormatter={(value) => FormatBytes(value, 0)} 
            width={80} 
            style={{ fontSize: '12px' }} 
          />
          <Tooltip 
            formatter={(value) => FormatBytes(value)}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
          <Legend />
          <Line type="monotone" dataKey="totalUploadedBytes" name="Upstream" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
          <Line type="monotone" dataKey="totalDownloadedBytes" name="Downstream" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrafficLineChart;

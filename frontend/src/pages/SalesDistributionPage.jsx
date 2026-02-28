import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SalesDistributionPage = () => {
  const [data, setData] = useState([]);
  const COLORS = ['#BB86FC', '#03DAC6', '#CF6679', '#FFB74D', '#4FC3F7'];

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('http://127.0.0.1:5000/api/category-analysis', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        // Fix: Ensure numbers are actually numbers
        const formatted = res.data.map(item => ({ name: item.Category, value: parseFloat(item.Revenue) }));
        setData(formatted);
      });
  }, []);

  return (
    <div style={{ background: '#1e1e1e', padding: '30px', borderRadius: '12px' }}>
      <h2>🛍️ Sales Distribution by Category</h2>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={80} outerRadius={140} paddingAngle={5} dataKey="value">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ background: '#333', border: 'none' }} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
export default SalesDistributionPage;
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SalesTrendPage = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('http://127.0.0.1:5000/api/monthly-sales', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setData(res.data));
  }, []);

  return (
    <div style={{ background: '#1e1e1e', padding: '30px', borderRadius: '12px' }}>
      <h2>📈 Monthly Sales Trend</h2>
      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="Month" stroke="#888" />
          <YAxis stroke="#888" />
          <Tooltip contentStyle={{ background: '#333', border: 'none' }} />
          <Area type="monotone" dataKey="MonthlyRevenue" stroke="#03DAC6" fill="#03DAC6" fillOpacity={0.3} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
export default SalesTrendPage;
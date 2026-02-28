import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useOutletContext } from 'react-router-dom';

const RevenuePage = () => {
  const [data, setData] = useState([]);
  
  
  // Safely grab dates
  const dateRange = useOutletContext() || { start: '', end: '' }; 

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    let url = 'http://127.0.0.1:5000/api/revenue-by-segment';
    if (dateRange.start && dateRange.end) {
      url += `?start=${dateRange.start}&end=${dateRange.end}`;
    }

    axios.get(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        // Force the Revenue to be a Number so the chart can definitely read it
        const formattedData = res.data.map(item => ({
          ...item,
          TotalRevenue: parseFloat(item.TotalRevenue) || 0
        }));
        setData(formattedData);
      })
      .catch(err => console.error("Error fetching revenue:", err));
      
  }, [dateRange]);

  return (
    <div style={{ background: '#1e1e1e', padding: '30px', borderRadius: '12px' }}>
      <h2>💰 Revenue by Customer Segment</h2>
      
      {/* If there is no data, show a friendly message instead of a blank box */}
      {data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 0', color: '#888' }}>
          <h3>No sales data found for this date range.</h3>
          <p>Try expanding your dates or clicking "Clear" in the top right.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="Segment" stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip contentStyle={{ background: '#333', border: 'none', color: '#fff' }} />
            <Bar dataKey="TotalRevenue" fill="#BB86FC" name="Revenue ($)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default RevenuePage;
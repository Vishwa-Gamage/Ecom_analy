import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DashboardHome = () => {
  const [stats, setStats] = useState({ revenue: 0, category: 'Loading...', segments: 0 });
  const [aov, setAov] = useState(0);
  const [topProducts, setTopProducts] = useState([]);
  
  // Grab the global dates
  const dateRange = useOutletContext() || { start: '', end: '' };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = { headers: { Authorization: `Bearer ${token}` } };
    
    // Setup date query string
    let params = '';
    if (dateRange.start && dateRange.end) {
      params = `?start=${dateRange.start}&end=${dateRange.end}`;
    }

    // 1. Fetch Basic Stats
    axios.get(`http://127.0.0.1:5000/api/revenue-by-segment${params}`, headers)
      .then(res => {
        const total = res.data.reduce((acc, curr) => acc + parseFloat(curr.TotalRevenue || 0), 0);
        setStats(prev => ({ ...prev, revenue: total, segments: res.data.length }));
      }).catch(err => console.error(err));

    axios.get(`http://127.0.0.1:5000/api/category-analysis${params}`, headers)
      .then(res => {
        if(res.data.length > 0) setStats(prev => ({ ...prev, category: res.data[0].Category }));
      }).catch(err => console.error(err));

    // 2. Fetch NEW Average Order Value
    axios.get(`http://127.0.0.1:5000/api/kpi/aov${params}`, headers)
      .then(res => setAov(res.data.AOV || 0))
      .catch(err => console.error(err));

    // 3. Fetch NEW Top Products
    axios.get(`http://127.0.0.1:5000/api/top-products${params}`, headers)
      .then(res => {
        const formatted = res.data.map(p => ({
          name: p.ProductName,
          Revenue: parseFloat(p.TotalRevenue)
        }));
        setTopProducts(formatted);
      }).catch(err => console.error(err));

  }, [dateRange]);

  return (
    <div>
      <h1>👋 Welcome back, Admin!</h1>
      <p style={{ color: '#aaa' }}>Here is your system overview.</p>

      {/* --- KPI CARDS --- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginTop: '30px' }}>
        
        <div style={{ padding: '25px', background: '#1e1e1e', borderRadius: '10px', borderLeft: '5px solid #bb86fc', boxShadow: '0 4px 6px rgba(0,0,0,0.2)' }}>
          <h4 style={{ margin: 0, color: '#aaa', fontSize: '14px' }}>TOTAL REVENUE</h4>
          <h2 style={{ color: '#fff', margin: '10px 0 0 0' }}>${stats.revenue.toLocaleString()}</h2>
        </div>

        {/* NEW AOV KPI CARD */}
        <div style={{ padding: '25px', background: '#1e1e1e', borderRadius: '10px', borderLeft: '5px solid #FFB74D', boxShadow: '0 4px 6px rgba(0,0,0,0.2)' }}>
          <h4 style={{ margin: 0, color: '#aaa', fontSize: '14px' }}>AVG ORDER VALUE (AOV)</h4>
          <h2 style={{ color: '#fff', margin: '10px 0 0 0' }}>${aov.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
        </div>
        
        <div style={{ padding: '25px', background: '#1e1e1e', borderRadius: '10px', borderLeft: '5px solid #03DAC6', boxShadow: '0 4px 6px rgba(0,0,0,0.2)' }}>
          <h4 style={{ margin: 0, color: '#aaa', fontSize: '14px' }}>TOP CATEGORY</h4>
          <h2 style={{ color: '#fff', margin: '10px 0 0 0' }}>{stats.category}</h2>
        </div>
      </div>

      {/* --- TOP 5 PRODUCTS CHART --- */}
      <div style={{ marginTop: '40px', background: '#1e1e1e', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.2)' }}>
        <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '15px', marginTop: 0 }}>🏆 Top 5 Best-Selling Products</h3>
        
        {topProducts.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            {/* layout="vertical" makes it a horizontal bar chart! */}
            <BarChart data={topProducts} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={false} />
              {/* For vertical layout, XAxis is numbers, YAxis is text */}
              <XAxis type="number" stroke="#888" />
              <YAxis dataKey="name" type="category" width={150} stroke="#ccc" tick={{fontSize: 12}} />
              <Tooltip contentStyle={{ background: '#333', border: 'none', color: '#fff', borderRadius: '8px' }} />
              <Bar dataKey="Revenue" fill="#03DAC6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ color: '#888', textAlign: 'center', padding: '40px 0' }}>No product data found for this period.</p>
        )}
      </div>

    </div>
  );
};

export default DashboardHome;
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import './Dashboard.css';

// --- MOVE THIS OUTSIDE THE COMPONENT ---
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="label">{`${label} : $${payload[0].value.toLocaleString()}`}</p>
      </div>
    );
  }
  return null;
};
// ---------------------------------------

const Dashboard = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [olapData, setOlapData] = useState([]);

  // KPI States
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [topCategory, setTopCategory] = useState("Loading...");

  const COLORS = ['#BB86FC', '#03DAC6', '#CF6679', '#FFB74D', '#4FC3F7'];

  // Auth Helper
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  // Logout Helper
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.reload();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = getAuthHeaders();

        // 1. Revenue
        const revRes = await axios.get('http://127.0.0.1:5000/api/revenue-by-segment', headers);
        setRevenueData(revRes.data);
        const total = revRes.data.reduce((acc, curr) => acc + parseFloat(curr.TotalRevenue || 0), 0);
        setTotalRevenue(total);

        // 2. Monthly Sales
        const salesRes = await axios.get('http://127.0.0.1:5000/api/monthly-sales', headers);
        setSalesData(salesRes.data);

        // 3. Categories (FIXED HERE)
        const catRes = await axios.get('http://127.0.0.1:5000/api/category-analysis', headers);
        
        // We convert the API response to ensure Revenue is a NUMBER, not a string
        const formattedCategoryData = catRes.data.map(item => ({
          name: item.Category,       // Recharts likes 'name' property
          value: parseFloat(item.Revenue) // Force conversion to Number
        }));
        
        setCategoryData(formattedCategoryData);
        if(formattedCategoryData.length > 0) setTopCategory(formattedCategoryData[0].name);

        // 4. OLAP Data
        const olapRes = await axios.get('http://127.0.0.1:5000/api/olap/rollup', headers);
        setOlapData(olapRes.data);

      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">📊 Analytics Overview</h1>
          <p style={{color: '#888', margin: 0}}>Real-time business insights</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      {/* KPI Cards Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">TOTAL REVENUE</div>
          <div className="kpi-value">${totalRevenue.toLocaleString()}</div>
        </div>
        <div className="kpi-card" style={{borderLeftColor: '#03DAC6'}}>
          <div className="kpi-title">TOP CATEGORY</div>
          <div className="kpi-value">{topCategory}</div>
        </div>
        <div className="kpi-card" style={{borderLeftColor: '#CF6679'}}>
          <div className="kpi-title">ACTIVE SEGMENTS</div>
          <div className="kpi-value">{revenueData.length}</div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="charts-grid">
        
        {/* Chart 1: Revenue by Segment */}
        <div className="chart-card">
          <h3 className="chart-title">Revenue by Customer Segment</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="Segment" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="TotalRevenue" fill="#BB86FC" radius={[4, 4, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
{/* Chart 2: Product Category (Pie) */}
        <div className="chart-card">
          <h3 className="chart-title">Sales Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"  // <--- Changed to "value"
                nameKey="name"   // <--- Added "name"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 3: Monthly Trends (Full Width) */}
        <div className="chart-card full-width">
          <h3 className="chart-title">Monthly Sales Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#03DAC6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#03DAC6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="Month" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="MonthlyRevenue" stroke="#03DAC6" fillOpacity={1} fill="url(#colorSales)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* OLAP Table (Full Width) */}
        <div className="chart-card full-width">
          <h3 className="chart-title">Detailed Report (OLAP Rollup)</h3>
          <div className="table-container">
            <table className="olap-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Quarter</th>
                  <th>Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {olapData.map((row, index) => {
                  const isGrandTotal = row.Year === 'Grand Total';
                  const isYearlyTotal = row.Quarter === 'Yearly Total';
                  const rowClass = isGrandTotal ? 'row-grand-total' : (isYearlyTotal ? 'row-total' : '');

                  return (
                    <tr key={index} className={rowClass}>
                      <td>{row.Year}</td>
                      <td>{row.Quarter}</td>
                      <td>${row.Revenue ? parseFloat(row.Revenue).toLocaleString(undefined, {minimumFractionDigits: 2}) : '0.00'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
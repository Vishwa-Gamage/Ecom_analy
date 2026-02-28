import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import './Layout.css';

const Layout = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  // GLOBAL DATE STATE (Defaults to empty, meaning "All Time")
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/'; 
  };

  const closeSidebar = () => setIsMobileOpen(false);

  // Clear dates button
  const clearDates = () => setDateRange({ start: '', end: '' });

  return (
    <div className="app-container">
      <nav className={`sidebar ${isMobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>📊 Analytics</h2>
          <button className="mobile-close-btn" onClick={closeSidebar}>✖</button>
        </div>
        <ul className="nav-links">
          <li><Link to="/" onClick={closeSidebar}>🏠 Dashboard Home</Link></li>
          <li><Link to="/revenue" onClick={closeSidebar}>💰 Revenue Analysis</Link></li>
          <li><Link to="/trends" onClick={closeSidebar}>📈 Sales Trends</Link></li>
          <li><Link to="/distribution" onClick={closeSidebar}>🚀 Sales Distribution</Link></li>
          <li><Link to="/olap" onClick={closeSidebar}>📑 Detailed Report</Link></li>
        </ul>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="main-content">
        <header className="top-header">
          <button className="mobile-menu-btn" onClick={() => setIsMobileOpen(true)}>☰</button>
          <h3 className="header-title">E-Commerce Admin</h3>
          
          {/* --- NEW GLOBAL DATE PICKER --- */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', color: '#888' }}>Filter:</span>
            <input 
              type="date" 
              value={dateRange.start} 
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              style={{ padding: '5px', background: '#333', color: '#fff', border: '1px solid #555', borderRadius: '5px' }}
            />
            <span style={{ color: '#888' }}>to</span>
            <input 
              type="date" 
              value={dateRange.end} 
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              style={{ padding: '5px', background: '#333', color: '#fff', border: '1px solid #555', borderRadius: '5px' }}
            />
            {(dateRange.start || dateRange.end) && (
              <button onClick={clearDates} style={{ background: 'none', border: 'none', color: '#cf6679', cursor: 'pointer' }}>✖ Clear</button>
            )}
          </div>
        </header>
        
        <div className="content-wrapper">
          {/* PASS THE DATES TO ALL PAGES VIA CONTEXT */}
          <Outlet context={dateRange} />
        </div>
      </div>
    </div>
  );
};

export default Layout;
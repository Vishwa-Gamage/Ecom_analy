import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Layout from './Components/Layout';

// Import Pages
import DashboardHome from './Pages/DashboardHome';
import RevenuePage from './Pages/RevenuePage';
import SalesTrendPage from './Pages/SalesTrendPage';
import SalesDistributionPage from './Pages/SalesDistributionPage';
import OlapPage from './pages/OlapPage';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  if (!token) {
    return <Login setToken={setToken} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardHome />} />
          <Route path="revenue" element={<RevenuePage />} />
          <Route path="trends" element={<SalesTrendPage />} />
          <Route path="distribution" element={<SalesDistributionPage />} />
          <Route path="olap" element={<OlapPage />} />
        </Route>
        {/* Redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
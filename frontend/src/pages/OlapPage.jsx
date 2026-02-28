import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';
import '../Dashboard.css';

const OlapPage = () => {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  
  // Grab global dates
  const dateRange = useOutletContext() || { start: '', end: '' };

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    let url = 'http://127.0.0.1:5000/api/olap/rollup';
    if (dateRange.start && dateRange.end) {
      url += `?start=${dateRange.start}&end=${dateRange.end}`;
    }

    axios.get(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setData(res.data))
      .catch(err => console.error("Error fetching OLAP data:", err));
  }, [dateRange]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const processedData = useMemo(() => {
    let filtered = data.filter((row) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        String(row.Year).toLowerCase().includes(searchLower) ||
        String(row.Quarter).toLowerCase().includes(searchLower) ||
        String(row.Revenue).toLowerCase().includes(searchLower)
      );
    });

    if (sortConfig.key !== null) {
      filtered.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'Revenue') {
          aValue = parseFloat(aValue) || 0;
          bValue = parseFloat(bValue) || 0;
        }

        if (aValue < bValue) { return sortConfig.direction === 'ascending' ? -1 : 1; }
        if (aValue > bValue) { return sortConfig.direction === 'ascending' ? 1 : -1; }
        return 0;
      });
    }
    return filtered;
  }, [data, searchTerm, sortConfig]);

  // --- NEW ROBUST BLOB EXPORT FUNCTION ---
  const exportToCSV = () => {
    if (processedData.length === 0) {
      alert("No data available to export.");
      return;
    }

    // Create the CSV content
    const headers = ["Year", "Quarter", "Total Revenue"];
    const rows = processedData.map(row => [
      row.Year,
      row.Quarter,
      parseFloat(row.Revenue).toFixed(2)
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.join(","))
    ].join("\n");

    // Create a Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Ecom_OLAP_Report.csv");
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getSortIcon = (columnName) => {
    if (sortConfig.key !== columnName) return ' ↕';
    return sortConfig.direction === 'ascending' ? ' ↑' : ' ↓';
  };

  return (
    <div style={{ background: '#1e1e1e', padding: '30px', borderRadius: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 style={{ margin: 0 }}>📑 Detailed Report (OLAP Rollup)</h2>
        
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <button 
            onClick={exportToCSV}
            style={{ padding: '10px 15px', backgroundColor: '#03DAC6', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            ⬇ Export CSV
          </button>

          <input 
            type="text" 
            placeholder="Search..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '10px 15px', borderRadius: '8px', border: '1px solid #333', background: '#2c2c2c', color: '#fff', width: '200px', outline: 'none' }}
          />
        </div>
      </div>

      <div className="table-container">
        <table className="olap-table">
          <thead>
            <tr>
              <th onClick={() => requestSort('Year')} style={{ cursor: 'pointer', userSelect: 'none' }}>Year {getSortIcon('Year')}</th>
              <th onClick={() => requestSort('Quarter')} style={{ cursor: 'pointer', userSelect: 'none' }}>Quarter {getSortIcon('Quarter')}</th>
              <th onClick={() => requestSort('Revenue')} style={{ cursor: 'pointer', userSelect: 'none' }}>Total Revenue {getSortIcon('Revenue')}</th>
            </tr>
          </thead>
          <tbody>
            {processedData.length > 0 ? (
              processedData.map((row, index) => (
                <tr key={index} className={row.Year === 'Grand Total' ? 'row-grand-total' : (row.Quarter === 'Yearly Total' ? 'row-total' : '')}>
                  <td>{row.Year}</td>
                  <td>{row.Quarter}</td>
                  <td>${parseFloat(row.Revenue).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: '#888' }}>No results found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OlapPage;
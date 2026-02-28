import React, { useState } from 'react';
import axios from 'axios';

const Login = ({ setToken }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/login', {
        username,
        password
      });

      const token = response.data.access_token;
      localStorage.setItem('token', token);
      setToken(token);
      
    } catch  {
      setError('Invalid Username or Password');
    }
  };

  // --- STYLES ---
  const pageStyle = {
    height: '100vh',
    width: '100vw',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fefefe', // Light gray background
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    margin: 0,
    position: 'absolute', // Ensures it covers the full screen
    top: 0,
    left: 0
  };

  const cardStyle = {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)', // Soft shadow
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    margin: '10px 0',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '16px',
    boxSizing: 'border-box' // Ensures padding doesn't break width
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '15px',
    transition: 'background-color 0.2s'
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h2 style={{ color: '#333', marginBottom: '20px' }}>🔒 Analytics Login</h2>
        
        {error && (
          <div style={{ backgroundColor: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '4px', marginBottom: '15px', fontSize: '14px' }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div style={{ textAlign: 'left', marginBottom: '5px', fontSize: '14px', color: '#666' }}>Username</div>
          <input 
            type="text" 
            placeholder="Enter your username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
          />
          
          <div style={{ textAlign: 'left', marginTop: '10px', marginBottom: '5px', fontSize: '14px', color: '#666' }}>Password</div>
          <input 
            type="password" 
            placeholder="Enter your password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
          
          <button 
            type="submit" 
            style={buttonStyle}
            onMouseOver={(e) => e.target.style.backgroundColor = '#0056b3'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#007bff'}
          >
            Sign In
          </button>
        </form>
        
        <p style={{ marginTop: '20px', fontSize: '12px', color: '#aaa' }}>
          Restricted Access • Authorized Personnel Only
        </p>
      </div>
    </div>
  );
};

export default Login;
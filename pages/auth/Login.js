import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // For demo purposes - replace with actual API call
      const response = await fetch('http://localhost:5001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        // Store token and user data
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Redirect based on role
        if (data.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Cannot connect to server. Please try again.');
      console.error('Login error:', err);
      
      // For demo/development - simulate successful login
      if (process.env.NODE_ENV === 'development') {
        setTimeout(() => {
          const demoUser = {
            _id: 'demo-admin-id',
            name: 'Admin User',
            email: 'admin@insa.gov.et',
            role: 'admin',
            division: 'IT',
            status: 'active'
          };
          localStorage.setItem('token', 'demo-token-123');
          localStorage.setItem('user', JSON.stringify(demoUser));
          navigate('/admin/dashboard');
        }, 1000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="logo">
            <span className="logo-icon">🔐</span>
            <h1>INSA Request System</h1>
          </div>
          <h2>Admin Portal</h2>
          <p>Sign in to manage users and requests</p>
        </div>

        <div className="login-card">
          <h3>Sign In</h3>
          
          {error && <div className="error-message">❌ {error}</div>}
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@insa.gov.et"
                required
                disabled={loading}
              />
              <div className="input-hint">Use your organization email</div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              className="login-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="login-footer">
            <div className="demo-credentials">
              <h4>Demo Credentials:</h4>
              <p><strong>Email:</strong> admin@insa.gov.et</p>
              <p><strong>Password:</strong> Admin@123</p>
            </div>
            
            <div className="forgot-password">
              <a href="/forgot-password">Forgot password?</a>
            </div>
          </div>
        </div>

        <div className="login-info">
          <div className="info-card">
            <div className="info-icon">👥</div>
            <h4>User Management</h4>
            <p>Add, edit, and manage system users</p>
          </div>
          <div className="info-card">
            <div className="info-icon">📋</div>
            <h4>Request Tracking</h4>
            <p>Monitor and manage all form submissions</p>
          </div>
          <div className="info-card">
            <div className="info-icon">⚙️</div>
            <h4>System Control</h4>
            <p>Configure system settings and permissions</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
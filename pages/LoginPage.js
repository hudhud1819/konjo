import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Login.css';

const Login = ({ setUser, setToken }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const API_BASE_URL = 'http://localhost:5001/api';

  // Check for saved credentials
  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    const savedPassword = localStorage.getItem('rememberedPassword');
    const rememberMe = localStorage.getItem('rememberMe') === 'true';
    
    if (rememberMe && savedEmail && savedPassword) {
      setFormData(prev => ({
        ...prev,
        email: savedEmail,
        password: savedPassword,
        rememberMe: true
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password');
      return;
    }
    
    // Validate email format (INSA email pattern)
    const emailPattern = /^[a-zA-Z0-9._%+-]+@insa\.gov\.et$/i;
    if (!emailPattern.test(formData.email)) {
      setError('Please use a valid INSA email address (@insa.gov.et)');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      console.log('🔐 INSA Login attempt for:', formData.email);
      
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Authentication failed');
      }
      
      console.log('✅ INSA Login successful for:', result.user.name);
      
      // Save to localStorage if remember me is checked
      if (formData.rememberMe) {
        localStorage.setItem('rememberedEmail', formData.email);
        localStorage.setItem('rememberedPassword', formData.password);
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberedEmail');
        localStorage.removeItem('rememberedPassword');
        localStorage.removeItem('rememberMe');
      }
      
      // Save token and user to localStorage
      localStorage.setItem('insa_token', result.token);
      localStorage.setItem('insa_user', JSON.stringify(result.user));
      
      // Update app state
      setToken(result.token);
      setUser(result.user);
      
      // Add login timestamp
      localStorage.setItem('lastLogin', new Date().toISOString());
      
      // Redirect based on role
      redirectBasedOnRole(result.user);
      
    } catch (error) {
      console.error('❌ INSA Login error:', error.message);
      
      // Specific error messages
      if (error.message.includes('network') || error.message.includes('fetch')) {
        setError('Cannot connect to INSA server. Please check your network connection.');
      } else if (error.message.includes('Invalid email')) {
        setError('Please use your official INSA email address (@insa.gov.et)');
      } else {
        setError(error.message || 'Login failed. Please verify your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const redirectBasedOnRole = (user) => {
    // Check for redirect from protected route
    const from = location.state?.from || '/';
    
    switch (user.role) {
      case 'admin':
        navigate('/admin/dashboard', { 
          replace: true,
          state: { welcomeMessage: `Welcome, ${user.name}! System Administrator` }
        });
        break;
      case 'approver':
        navigate('/approver/dashboard', { 
          replace: true,
          state: { welcomeMessage: `Welcome, ${user.name}! ${user.division} Division Approver` }
        });
        break;
      case 'requester':
        navigate('/requester/dashboard', { 
          replace: true,
          state: { welcomeMessage: `Welcome, ${user.name}! ${user.division} Division` }
        });
        break;
      default:
        navigate('/dashboard', { replace: true });
    }
  };

  const handleForgotPassword = () => {
    alert('INSA Password Recovery:\n\nPlease contact the IT Help Desk:\n📞 Ext: 5555\n✉️ helpdesk@insa.gov.et\n📍 Building A, 3rd Floor');
  };

  const handleDemoLogin = (email, password) => {
    setFormData({
      email,
      password,
      rememberMe: false
    });
    
    // Auto-submit after a short delay
    setTimeout(() => {
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      document.querySelector('.login-form').dispatchEvent(submitEvent);
    }, 100);
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        {/* Left side - INSA Branding */}
        <div className="login-left">
          {/* Ethiopian Flag */}
          <div className="ethiopian-flag">
            <div className="flag-green"></div>
            <div className="flag-yellow"></div>
            <div className="flag-red"></div>
            <div className="flag-blue"></div>
          </div>
          
          <div className="insa-header">
            <div className="insa-logo-container">
              <div className="insa-logo"></div>
            </div>
            <div className="insa-title">
              <h1>INSA WORKFLOW SYSTEM</h1>
              <h2>Information Network Security Administration</h2>
            </div>
          </div>
          
          <div className="brand-info">
            <h2 className="welcome-title">Secure Digital Platform</h2>
            <p className="welcome-subtitle">
              Official workflow management system for internal processes, 
              document approvals, and resource requests within INSA.
            </p>
            
            <div className="features-list">
              <div className="feature">
                <div className="feature-icon">👑</div>
                <div className="feature-text">
                  <strong>Administrator Access</strong>
                  <span>Full system control and user management</span>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon">👔</div>
                <div className="feature-text">
                  <strong>Division Approver</strong>
                  <span>Review, approve, and forward requests</span>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon">👤</div>
                <div className="feature-text">
                  <strong>Staff Requester</strong>
                  <span>Submit and track workflow requests</span>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon">🔒</div>
                <div className="feature-text">
                  <strong>Government Grade Security</strong>
                  <span>End-to-end encryption and audit logging</span>
                </div>
              </div>
            </div>
            
            <div className="demo-credentials">
              <h3>Test Credentials</h3>
              
              <div className="credential-item">
                <strong>System Administrator</strong>
                <span>nahom@insa.gov.et / 123</span>
                <button 
                  onClick={() => handleDemoLogin('nahom@insa.gov.et', '123')}
                  className="demo-login-btn"
                  style={{
                    marginTop: '8px',
                    padding: '4px 12px',
                    background: 'rgba(255, 215, 0, 0.2)',
                    border: '1px solid #ffd700',
                    color: '#ffd700',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Use this account
                </button>
              </div>
              
              <div className="credential-item">
                <strong>IT Division Approver</strong>
                <span>selam.it@insa.gov.et / 123</span>
                <button 
                  onClick={() => handleDemoLogin('selam.it@insa.gov.et', '123')}
                  className="demo-login-btn"
                  style={{
                    marginTop: '8px',
                    padding: '4px 12px',
                    background: 'rgba(255, 215, 0, 0.2)',
                    border: '1px solid #ffd700',
                    color: '#ffd700',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Use this account
                </button>
              </div>
              
              <div className="credential-item">
                <strong>IT Staff Requester</strong>
                <span>hannah@insa.gov.et / 123</span>
                <button 
                  onClick={() => handleDemoLogin('hannah@insa.gov.et', '123')}
                  className="demo-login-btn"
                  style={{
                    marginTop: '8px',
                    padding: '4px 12px',
                    background: 'rgba(255, 215, 0, 0.2)',
                    border: '1px solid #ffd700',
                    color: '#ffd700',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Use this account
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right side - Login Form */}
        <div className="login-right">
          {/* Security Badge */}
          <div className="security-badge">
            <span>🔒</span>
            <span>Secure Connection</span>
          </div>
          
          <div className="login-form-container">
            <div className="form-header">
              <h2>Employee Portal</h2>
              <p>Sign in with your INSA credentials</p>
            </div>
            
            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email">
                  INSA Email Address
                </label>
                <div className="input-with-icon">
                  <span className="input-icon">📧</span>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="firstname.lastname@insa.gov.et"
                    disabled={loading}
                    required
                    autoComplete="email"
                    className={error ? 'error' : ''}
                    pattern="^[a-zA-Z0-9._%+-]+@insa\.gov\.et$"
                    title="Please use your official INSA email address"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="password">
                  Password
                </label>
                <div className="password-input-wrapper input-with-icon">
                  <span className="input-icon">🔑</span>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your secure password"
                    disabled={loading}
                    required
                    autoComplete="current-password"
                    className={error ? 'error' : ''}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              
              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span>Remember this device</span>
                </label>
                
                <button
                  type="button"
                  className="forgot-password"
                  onClick={handleForgotPassword}
                  disabled={loading}
                >
                  Forgot Password?
                </button>
              </div>
              
              <button
                type="submit"
                className="login-button"
                disabled={loading || !formData.email || !formData.password}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Authenticating...
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <span>→</span>
                  </>
                )}
              </button>
              
              <div className="login-footer">
                <div className="contact-info">
                  <strong>Need Assistance?</strong>
                  <p>Contact INSA IT Help Desk</p>
                  <p>📞 Extension: 5555 | ✉️ helpdesk@insa.gov.et</p>
                  <p>⏰ Mon-Fri: 8:30 AM - 5:30 PM</p>
                </div>
                
                <div className="version-info">
                  <div className="version">
                    INSA Workflow System v2.1.4
                  </div>
                  <div className="secure-connection">
                    <span>🔐</span>
                    <span>TLS 1.3 Encrypted</span>
                  </div>
                </div>
              </div>
            </form>
          </div>
          
          {/* System Status */}
          <div className="system-status">
            <div className="status-item">
              <span className="status-dot online"></span>
              <span>INSA Data Center: Online</span>
            </div>
            <div className="status-item">
              <span className="status-dot online"></span>
              <span>Authentication Service: Active</span>
            </div>
            <div className="status-item">
              <span className="status-dot"></span>
              <span>Last Security Audit: {new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
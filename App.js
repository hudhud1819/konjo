import React, { useState, useEffect, createContext, useContext } from 'react';
import logo from './assets/logo.png';
import RequesterDashboard from './pages/RequesterDashboard';
import ApproverDashboard from './pages/ApproverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SupervisorDashboard from './pages/SupervisorDashboard';
import HeadDashboard from './pages/HeadDashboard';
import './App.css';

// Create User Context
export const UserContext = createContext();

// Route Protection Helper
export const requireAuth = (user, requiredRole, Component) => {
  if (!user) {
    return (
      <div className="access-denied insa-card">
        <h2>🔒 Access Denied</h2>
        <p>Please login to access this page.</p>
      </div>
    );
  }
  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="access-denied insa-card">
        <h2>🚫 Insufficient Permissions</h2>
        <p>Your role ({user.role}) does not have access to this page.</p>
        <p>Required role: {requiredRole}</p>
      </div>
    );
  }
  return <Component user={user} />;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserContext.Provider');
  }
  return context;
};

// Function to get sidebar items based on role
const getSidebarItems = (role) => {
  if (role === 'requester') {
    return [
      { id: 'notifications', label: 'Notifications', icon: '🔔' },
      { id: 'dashboard', label: 'Dashboard Overview', icon: '📊' },
      { id: 'create-request', label: 'Create Request', icon: '➕' },
      { id: 'customer-complaint', label: 'Customer Complaint', icon: '📋' },
      { id: 'my-requests', label: 'My Requests', icon: '📄' },
      { id: 'draft', label: 'Draft', icon: '📝' },
      { id: 'report', label: 'Report', icon: '📈' }
    ];
  } else if (role === 'approver') {
    return [
      { id: 'notifications', label: 'Notifications', icon: '🔔' },
      { id: 'dashboard', label: 'Dashboard Overview', icon: '📊' },
      { id: 'all-requests', label: 'All Requests', icon: '📄' },
      { id: 'pending-approval', label: 'Pending Approval', icon: '⏳' },
      { id: 'report', label: 'Report', icon: '📈' }
    ];
  } else if (role === 'admin') {
    return [
      { id: 'notifications', label: 'Notifications', icon: '🔔' },
      { id: 'dashboard', label: 'Dashboard Overview', icon: '📊' },
      { id: 'users', label: 'User Management', icon: '👥' },
      { id: 'all-requests', label: 'All Requests', icon: '📄' },
      { id: 'pending-approval', label: 'Pending Approval', icon: '⏳' },
      { id: 'report', label: 'Report', icon: '📈' }
    ];
  } else if (role === 'supervisor') {
    return [
      { id: 'dashboard', label: 'Team Dashboard', icon: '📊' },
      { id: 'my-team', label: 'My Team', icon: '👥' },
      { id: 'team-requests', label: 'Team Requests', icon: '📄' },
      { id: 'approvals', label: 'Approvals', icon: '✅' },
      { id: 'notifications', label: 'Notifications', icon: '🔔' },
      { id: 'report', label: 'Team Reports', icon: '📈' }
    ];
  } else if (role === 'head') {
    return [
      { id: 'dashboard', label: 'Department Dashboard', icon: '📊' },
      { id: 'department-requests', label: 'Department Requests', icon: '📄' },
      { id: 'approvals', label: 'Approvals', icon: '✅' },
      { id: 'team-mrts', label: 'Reports', icon: '📊' },
      { id: 'settings', label: 'Department Settings', icon: '⚙️' }
    ];
  }
  return [];
};

// ✅ COMPLETE MongoDB users (all your original users)
const mongoUsers = {
  'admin': [
    {
      _id: '697877ddb78b882d21b3a04e',
      name: 'Adminn',
      email: 'admn@insa.com',
      password: 'Admin1234',
      employeeId: 'AD001',
      department: 'IAS',
      subdepartment: null,
      role: 'admin',
      status: 'active',
      isSubDeptHead: false,
      phone: '0911223344',
      notificationSettings: {
        emailNotifications: true,
        pushNotifications: true,
        desktopNotifications: true
      }
    }
  ],
  'requester': [
    {
      _id: '6978782eb78b882d21b3acdd',
      name: 'requesterrr',
      email: 'request@insa.com',
      password: '123',
      employeeId: 'REQ001',
      department: 'IAS',
      subdepartment: null,
      role: 'requester',
      status: 'active',
      isSubDeptHead: false,
      phone: '+251091235678'
    }
  ],
  'supervisor': [
    {
      _id: '6978ccdb1c74df56c3bdb235',
      name: 'supp',
      email: 'ssss@gmail.com',
      password: '123',
      employeeId: 'SUP009',
      department: 'IAS',
      subdepartment: 'CGP',
      role: 'supervisor',
      status: 'active',
      isSubDeptHead: false,
      phone: '+251958876533'
    }
  ],
  'head': [
    {
      _id: '697877ddb78b882d21b3a014',
      name: 'Alex (IAS Head)',
      email: 'head.ias@insa.gov.et',
      password: '123',
      employeeId: 'HD001',
      department: 'IAS',
      subdepartment: 'HEAD',
      role: 'head',
      status: 'active',
      isSubDeptHead: false,
      phone: '+251911223344',
      departmentSize: 45
    },
    {
      _id: '697877ddb78b882d21b3a015',
      name: 'Michael (DG Head)',
      email: 'head.dg@insa.gov.et',
      password: '123',
      employeeId: 'HD002',
      department: 'DG',
      subdepartment: 'HEAD',
      role: 'head',
      status: 'active',
      isSubDeptHead: false,
      phone: '+251922334455',
      departmentSize: 32
    }
  ],
  'approver': [
    {
      _id: '697877ddb78b882d21b3a005',
      name: 'Selam (IAS Approver)',
      email: 'approver.ias@insa.gov.et',
      password: '123',
      employeeId: 'APP001',
      department: 'IAS',
      subdepartment: 'CGP',
      role: 'approver',
      status: 'active',
      isSubDeptHead: false,
      phone: '+251933445566'
    },
    {
      _id: '697877ddb78b882d21b3a006',
      name: 'Mark (DG Approver)',
      email: 'approver.dg@insa.gov.et',
      password: '123',
      employeeId: 'APP002',
      department: 'DG',
      subdepartment: 'CAD',
      role: 'approver',
      status: 'active',
      isSubDeptHead: false,
      phone: '+251944556677'
    },
    {
      _id: '697877ddb78b882d21b3a007',
      name: 'Tizita (IWIS Approver)',
      email: 'approver.iwis@insa.gov.et',
      password: '123',
      employeeId: 'APP003',
      department: 'IWIS',
      subdepartment: 'CDD',
      role: 'approver',
      status: 'active',
      isSubDeptHead: false,
      phone: '+251955667788'
    }
  ]
};

// Helper function to get role display name
const getRoleDisplayName = (role) => {
  const roleNames = {
    'requester': 'Employee',
    'approver': 'Approver',
    'supervisor': 'Supervisor',
    'head': 'Department Head',
    'admin': 'Administrator'
  };
  return roleNames[role] || role;
};

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeSidebarItem, setActiveSidebarItem] = useState('dashboard');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSwitchAccount, setShowSwitchAccount] = useState(false);
  const [loginCredentials, setLoginCredentials] = useState({
    identifier: '',
    password: ''
  });
  const [showLoginForm, setShowLoginForm] = useState(true);

  // Handle input changes for login form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setLoginCredentials(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // ✅ COMPLETE: Handle form submission for login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');

    const { identifier, password } = loginCredentials;

    if (!identifier.trim() || !password.trim()) {
      setLoginError('Please enter both Employee ID/Email and Password');
      setIsLoading(false);
      return;
    }

    try {
      console.log('🔄 Attempting login with:', identifier);
      
      // First try backend API
      const response = await fetch('http://localhost:5001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password: password.trim()
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Backend login successful:', result.user.name);
        handleSuccessfulLogin(result.user);
      } else {
        // If backend fails, try local MongoDB fallback
        console.log('🔄 Trying local fallback...');
        const fallbackResult = await tryLocalLogin(identifier, password);
        if (!fallbackResult.success) {
          setLoginError(result.message || 'Invalid Employee ID/Email or Password');
        }
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      
      // Try local MongoDB fallback
      const fallbackResult = await tryLocalLogin(identifier, password);
      if (!fallbackResult.success) {
        setLoginError('Cannot connect to server. Please check if backend is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ COMPLETE: Local MongoDB login fallback
  const tryLocalLogin = async (identifier, password) => {
    console.log('🔄 Local fallback login for:', identifier);
    
    // Combine all users from all roles
    const allUsers = [
      ...mongoUsers.admin,
      ...mongoUsers.requester,
      ...mongoUsers.supervisor,
      ...mongoUsers.head,
      ...mongoUsers.approver
    ];
    
    // Find user by employee ID (case-insensitive) or email
    const user = allUsers.find(u => 
      (u.employeeId.toLowerCase() === identifier.toLowerCase() || 
       u.email.toLowerCase() === identifier.toLowerCase()) && 
      u.password === password
    );
    
    if (user) {
      console.log('✅ Local login successful:', user.name);
      
      const userData = {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        employeeId: user.employeeId,
        role: user.role,
        department: user.department || '',
        subdepartment: user.subdepartment || '',
        status: user.status || 'active',
        isSubDeptHead: user.isSubDeptHead || false,
        phone: user.phone || '',
        notificationSettings: user.notificationSettings || {
          emailNotifications: true,
          pushNotifications: true,
          desktopNotifications: true
        },
        createdAt: user.createdAt || new Date(),
        updatedAt: user.updatedAt || new Date()
      };
      
      // Add department size for heads
      if (user.role === 'head' && user.departmentSize) {
        userData.departmentSize = user.departmentSize;
      }
      
      handleSuccessfulLogin(userData);
      return { success: true };
    }
    
    return { success: false, message: 'Invalid credentials' };
  };

  // ✅ Handle successful login
  const handleSuccessfulLogin = (userData) => {
    setCurrentUser(userData);
    localStorage.setItem('insa_user', JSON.stringify(userData));
    setActiveSidebarItem('dashboard');
    
    // Clear login form
    setLoginCredentials({
      identifier: '',
      password: ''
    });
    
    setLoginError('');
    
    console.log(`✅ Login successful: ${userData.name} (${userData.role})`);
  };

  // ✅ Get other users for switch account feature
  const getOtherUsers = () => {
    if (!currentUser) return [];
    
    // Get all users of the same role
    const sameRoleUsers = mongoUsers[currentUser.role] || [];
    
    // Filter out current user
    return sameRoleUsers.filter(user => 
      user.email !== currentUser.email && user.employeeId !== currentUser.employeeId
    );
  };

  // ✅ Switch user function
  const switchUser = (user) => {
    setIsLoading(true);
    setShowUserDropdown(false);
    setShowSwitchAccount(false);
    
    setTimeout(() => {
      const userData = {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        employeeId: user.employeeId,
        role: user.role,
        department: user.department || '',
        subdepartment: user.subdepartment || '',
        status: user.status || 'active',
        isSubDeptHead: user.isSubDeptHead || false,
        phone: user.phone || '',
        notificationSettings: user.notificationSettings || {
          emailNotifications: true,
          pushNotifications: true,
          desktopNotifications: true
        },
        createdAt: user.createdAt || new Date(),
        updatedAt: user.updatedAt || new Date()
      };
      
      if (user.role === 'head' && user.departmentSize) {
        userData.departmentSize = user.departmentSize;
      }
      
      setCurrentUser(userData);
      localStorage.setItem('insa_user', JSON.stringify(userData));
      setIsLoading(false);
      
      console.log(`🔄 Switched to: ${user.name} (${user.role})`);
    }, 500);
  };

  // ✅ Quick login for demo buttons
  const quickLogin = (role, specificUser = null) => {
    let user;
    
    if (specificUser) {
      // Find specific user by employee ID
      const allUsers = [
        ...mongoUsers.admin,
        ...mongoUsers.requester,
        ...mongoUsers.supervisor,
        ...mongoUsers.head,
        ...mongoUsers.approver
      ];
      user = allUsers.find(u => u.employeeId === specificUser);
    } else {
      // Get first user of the role
      const usersForRole = mongoUsers[role];
      user = usersForRole ? usersForRole[0] : null;
    }
    
    if (user) {
      setLoginCredentials({
        identifier: user.employeeId,
        password: user.password
      });
      
      // Auto-submit after a short delay
      setTimeout(() => {
        const fakeEvent = { preventDefault: () => {} };
        handleLoginSubmit(fakeEvent);
      }, 100);
    }
  };

  // ✅ Logout function
  const logout = () => {
    setCurrentUser(null);
    setShowUserDropdown(false);
    setShowSwitchAccount(false);
    localStorage.removeItem('insa_user');
    setActiveSidebarItem('dashboard');
    setLoginCredentials({
      identifier: '',
      password: ''
    });
    console.log('👋 User logged out');
  };

  // Toggle between login form and demo view
  const toggleLoginView = () => {
    setShowLoginForm(!showLoginForm);
    setLoginError('');
  };

  // ✅ Check for existing user session on app load
  useEffect(() => {
    const savedUser = localStorage.getItem('insa_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setCurrentUser(userData);
        console.log('🔄 Restored user session:', userData.name);
      } catch (error) {
        console.error('Error restoring user session:', error);
        localStorage.removeItem('insa_user');
      }
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-dropdown-container')) {
        setShowUserDropdown(false);
        setShowSwitchAccount(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <UserContext.Provider value={{ currentUser, logout, isLoading, switchUser }}>
      <div className="App insa-theme">
        {/* INSA Header with Logo & Dropdown */}
        <header className="insa-header">
          <div className="header-top-row">
            <div className="insa-logo-section">
              <div className="insa-logo">
                <img 
                  src={logo} 
                  alt="INSA Logo" 
                  className="insa-logo-image"
                />
              </div>
              <div className="insa-titles">
                <h1>Information Network Security Agency</h1>
                <p>Federal Democratic Republic of Ethiopia</p>
              </div>
              
              {/* User Dropdown in top-right */}
              {currentUser && (
                <div className="user-dropdown-container">
                  <button 
                    className="user-dropdown-trigger"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                  >
                    <div className="user-info-header">
                      <div className="user-avatar-small">{currentUser.name.charAt(0)}</div>
                      <div className="user-details-header">
                        <div className="user-name-header">{currentUser.name}</div>
                        <div className="user-role-header">{getRoleDisplayName(currentUser.role)}</div>
                      </div>
                    </div>
                    <span className="dropdown-arrow">▼</span>
                  </button>
                  
                  {showUserDropdown && (
                    <div className="user-dropdown-menu">
                      <div className="dropdown-user-info">
                        <div className="dropdown-avatar">
                          {currentUser.name.charAt(0)}
                        </div>
                        <div className="dropdown-user-details">
                          <h4>{currentUser.name}</h4>
                          <p className="dropdown-user-role">{getRoleDisplayName(currentUser.role)}</p>
                          <p className="dropdown-user-dept">Department: {currentUser.department}</p>
                          {currentUser.subdepartment && (
                            <p className="dropdown-user-subdept">Sub-department: {currentUser.subdepartment}</p>
                          )}
                          <p className="dropdown-user-id">Employee ID: {currentUser.employeeId}</p>
                          {currentUser.phone && (
                            <p className="dropdown-user-phone">Phone: {currentUser.phone}</p>
                          )}
                          {currentUser.isSubDeptHead && (
                            <p className="dropdown-user-subdept-head">👑 Sub-department Head</p>
                          )}
                          {currentUser.role === 'head' && currentUser.departmentSize && (
                            <p className="dropdown-user-dept-size">Department Size: {currentUser.departmentSize}</p>
                          )}
                          <p className="dropdown-user-email">{currentUser.email}</p>
                          <p className="dropdown-user-status">
                            <span className={`status-badge ${currentUser.status}`}>
                              {currentUser.status}
                            </span>
                          </p>
                        </div>
                      </div>
                      
                      <div className="dropdown-divider"></div>
                      
                      {/* Switch Account Section - Only show if other users exist */}
                      {getOtherUsers().length > 0 && (
                        <>
                          <button 
                            className="switch-account-toggle"
                            onClick={() => setShowSwitchAccount(!showSwitchAccount)}
                          >
                            <span className="switch-account-icon">🔄</span>
                            <span className="switch-account-label">Switch Account</span>
                            <span className={`switch-account-arrow ${showSwitchAccount ? 'expanded' : ''}`}>
                              {showSwitchAccount ? '▲' : '▼'}
                            </span>
                          </button>
                          
                          {showSwitchAccount && (
                            <div className="switch-account-section">
                              <div className="switch-account-users">
                                {getOtherUsers().map(user => (
                                  <button
                                    key={user._id}
                                    className="switch-account-user"
                                    onClick={() => switchUser(user)}
                                  >
                                    <span className="user-avatar-small">{user.name.charAt(0)}</span>
                                    <span className="user-info">
                                      <span className="user-name">{user.name}</span>
                                      <span className="user-role">{getRoleDisplayName(user.role)}</span>
                                      <span className="user-employee-id">{user.employeeId}</span>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          <div className="dropdown-divider"></div>
                        </>
                      )}
                      
                      <button className="dropdown-logout" onClick={logout}>
                        <span className="logout-icon">🚪</span>
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="insa-main">
          {isLoading ? (
            <div className="loading insa-card">
              <h2>🔄 {currentUser ? 'Loading Dashboard...' : 'Authenticating...'}</h2>
              <p>Please wait while we process your request</p>
              <div className="loading-spinner"></div>
            </div>
          ) : !currentUser ? (
            <div className="login-container">
              <div className="login-card insa-card">
                <div className="login-header">
                  <h2>🔐 INSA Workflow System Login</h2>
                  <p>Enter your credentials to access the system</p>
                </div>
                
                {showLoginForm ? (
                  <>
                    <form className="login-form" onSubmit={handleLoginSubmit}>
                      {/* Login Error Display */}
                      {loginError && (
                        <div className="error-message">
                          ❌ {loginError}
                        </div>
                      )}
                      
                      <div className="form-group">
                        <label htmlFor="identifier">
                          <span className="label-icon">🆔</span>
                          Employee ID / Email
                        </label>
                        <input
                          type="text"
                          id="identifier"
                          name="identifier"
                          value={loginCredentials.identifier}
                          onChange={handleInputChange}
                          placeholder="Enter your Employee ID or Email"
                          disabled={isLoading}
                          autoComplete="username"
                          className="insa-input"
                        />
                        <div className="input-hint">
                          Use AD001, SUP009, REQ001, HD001, APP001 or your email address
                        </div>
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="password">
                          <span className="label-icon">🔒</span>
                          Password
                        </label>
                        <input
                          type="password"
                          id="password"
                          name="password"
                          value={loginCredentials.password}
                          onChange={handleInputChange}
                          placeholder="Enter your password"
                          disabled={isLoading}
                          autoComplete="current-password"
                          className="insa-input"
                        />
                        <div className="input-hint">
                          Default passwords: Admin1234 for admin, 123 for others
                        </div>
                      </div>
                      
                      <button 
                        type="submit" 
                        className="insa-btn primary login-btn"
                        disabled={isLoading || !loginCredentials.identifier || !loginCredentials.password}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner"></span>
                            Authenticating...
                          </>
                        ) : (
                          <>
                            <span className="login-icon">🔑</span>
                            Login to System
                          </>
                        )}
                      </button>
                      
                      <div className="quick-login-buttons">
                        <p className="quick-login-title">Quick login with test accounts:</p>
                        <div className="quick-login-grid">
                          <button 
                            type="button"
                            className="quick-login-btn admin"
                            onClick={() => quickLogin('admin')}
                            disabled={isLoading}
                          >
                            👑 Admin (AD001)
                          </button>
                          <button 
                            type="button"
                            className="quick-login-btn requester"
                            onClick={() => quickLogin('requester')}
                            disabled={isLoading}
                          >
                            👤 Requester (REQ001)
                          </button>
                          <button 
                            type="button"
                            className="quick-login-btn supervisor"
                            onClick={() => quickLogin('supervisor')}
                            disabled={isLoading}
                          >
                            👨‍💼 Supervisor (SUP009)
                          </button>
                          <button 
                            type="button"
                            className="quick-login-btn head"
                            onClick={() => quickLogin('head', 'HD001')}
                            disabled={isLoading}
                          >
                            🎖️ Head (HD001)
                          </button>
                          <button 
                            type="button"
                            className="quick-login-btn approver"
                            onClick={() => quickLogin('approver', 'APP001')}
                            disabled={isLoading}
                          >
                            👔 Approver (APP001)
                          </button>
                        </div>
                      </div>
                    </form>
                    
                    <div className="login-footer">
                      <button 
                        type="button" 
                        className="insa-btn secondary toggle-demo-btn"
                        onClick={toggleLoginView}
                      >
                        <span className="demo-icon">⚡</span>
                        View All Demo Accounts
                      </button>
                      
                      <p className="system-info">
                        <span className="info-icon">ℹ️</span>
                        System Version: 2.1.0 | Backend: http://localhost:5001 | MongoDB Connected
                      </p>
                      <p className="support-info">
                        <span className="support-icon">🆘</span>
                        Having trouble? Contact IT Support at support@insa.gov.et
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="demo-login-section">
                    <div className="demo-login-header">
                      <button 
                        className="back-to-login-btn"
                        onClick={toggleLoginView}
                      >
                        <span className="back-icon">←</span>
                        Back to Login Form
                      </button>
                      <h3>⚡ Demo Accounts</h3>
                      <p>Select a pre-configured account to test the system</p>
                    </div>
                    
                    <div className="demo-accounts-grid">
                      {/* Admin */}
                      <div className="demo-account-card admin">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">👑</div>
                          <div className="demo-account-title">Administrator</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> Adminn</p>
                          <p><strong>ID:</strong> AD001</p>
                          <p><strong>Email:</strong> admn@insa.com</p>
                          <p><strong>Password:</strong> Admin1234</p>
                          <p><strong>Department:</strong> IAS</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('admin')}
                          disabled={isLoading}
                        >
                          Login as Admin
                        </button>
                      </div>
                      
                      {/* Requester */}
                      <div className="demo-account-card requester">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">👤</div>
                          <div className="demo-account-title">Employee</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> requesterrr</p>
                          <p><strong>ID:</strong> REQ001</p>
                          <p><strong>Email:</strong> request@insa.com</p>
                          <p><strong>Password:</strong> 123</p>
                          <p><strong>Department:</strong> IAS</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('requester')}
                          disabled={isLoading}
                        >
                          Login as Employee
                        </button>
                      </div>
                      
                      {/* Supervisor */}
                      <div className="demo-account-card supervisor">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">👨‍💼</div>
                          <div className="demo-account-title">Supervisor</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> supp</p>
                          <p><strong>ID:</strong> SUP009</p>
                          <p><strong>Email:</strong> ssss@gmail.com</p>
                          <p><strong>Password:</strong> 123</p>
                          <p><strong>Department:</strong> IAS</p>
                          <p><strong>Sub-department:</strong> CGP</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('supervisor')}
                          disabled={isLoading}
                        >
                          Login as Supervisor
                        </button>
                      </div>
                      
                      {/* Head - IAS */}
                      <div className="demo-account-card head">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">🎖️</div>
                          <div className="demo-account-title">IAS Head</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> Alex</p>
                          <p><strong>ID:</strong> HD001</p>
                          <p><strong>Email:</strong> head.ias@insa.gov.et</p>
                          <p><strong>Password:</strong> 123</p>
                          <p><strong>Department:</strong> IAS</p>
                          <p><strong>Sub-department:</strong> HEAD</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('head', 'HD001')}
                          disabled={isLoading}
                        >
                          Login as IAS Head
                        </button>
                      </div>
                      
                      {/* Head - DG */}
                      <div className="demo-account-card head">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">🎖️</div>
                          <div className="demo-account-title">DG Head</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> Michael</p>
                          <p><strong>ID:</strong> HD002</p>
                          <p><strong>Email:</strong> head.dg@insa.gov.et</p>
                          <p><strong>Password:</strong> 123</p>
                          <p><strong>Department:</strong> DG</p>
                          <p><strong>Sub-department:</strong> HEAD</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('head', 'HD002')}
                          disabled={isLoading}
                        >
                          Login as DG Head
                        </button>
                      </div>
                      
                      {/* Approvers */}
                      <div className="demo-account-card approver">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">👔</div>
                          <div className="demo-account-title">IAS Approver</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> Selam</p>
                          <p><strong>ID:</strong> APP001</p>
                          <p><strong>Email:</strong> approver.ias@insa.gov.et</p>
                          <p><strong>Password:</strong> 123</p>
                          <p><strong>Department:</strong> IAS</p>
                          <p><strong>Sub-department:</strong> CGP</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('approver', 'APP001')}
                          disabled={isLoading}
                        >
                          Login as CGP Approver
                        </button>
                      </div>
                      
                      <div className="demo-account-card approver">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">👔</div>
                          <div className="demo-account-title">DG Approver</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> Mark</p>
                          <p><strong>ID:</strong> APP002</p>
                          <p><strong>Email:</strong> approver.dg@insa.gov.et</p>
                          <p><strong>Password:</strong> 123</p>
                          <p><strong>Department:</strong> DG</p>
                          <p><strong>Sub-department:</strong> CAD</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('approver', 'APP002')}
                          disabled={isLoading}
                        >
                          Login as CAD Approver
                        </button>
                      </div>
                      
                      <div className="demo-account-card approver">
                        <div className="demo-account-header">
                          <div className="demo-account-icon">👔</div>
                          <div className="demo-account-title">IWIS Approver</div>
                        </div>
                        <div className="demo-account-info">
                          <p><strong>Name:</strong> Tizita</p>
                          <p><strong>ID:</strong> APP003</p>
                          <p><strong>Email:</strong> approver.iwis@insa.gov.et</p>
                          <p><strong>Password:</strong> 123</p>
                          <p><strong>Department:</strong> IWIS</p>
                          <p><strong>Sub-department:</strong> CDD</p>
                        </div>
                        <button 
                          className="demo-login-action-btn"
                          onClick={() => quickLogin('approver', 'APP003')}
                          disabled={isLoading}
                        >
                          Login as CDD Approver
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="dashboard-layout">
              {/* Sidebar */}
              <div className="insa-sidebar">
                {/* Sidebar navigation items */}
                <div className="sidebar-nav">
                  {getSidebarItems(currentUser.role).map(item => (
                    <button
                      key={item.id}
                      className={`sidebar-item ${activeSidebarItem === item.id ? 'active' : ''}`}
                      onClick={() => setActiveSidebarItem(item.id)}
                    >
                      <span className="sidebar-icon">{item.icon}</span>
                      <span className="sidebar-label">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Main content area */}
              <div className="dashboard-main-content">
                {currentUser.role === 'requester' ? (
                  <RequesterDashboard 
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('requester')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ) : currentUser.role === 'approver' ? (
                  <ApproverDashboard
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('approver')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ) : currentUser.role === 'supervisor' ? (
                  <SupervisorDashboard
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('supervisor')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ) : currentUser.role === 'head' ? (
                  <HeadDashboard
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('head')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ) : currentUser.role === 'admin' ? (
                  <AdminDashboard
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('admin')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ) : (
                  <div className="insa-card">
                    <h2>Unknown User Role</h2>
                    <p>Your role ({currentUser.role}) is not recognized.</p>
                    <button onClick={logout} className="insa-btn primary">
                      Switch User
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </UserContext.Provider>
  );
}

export default App;
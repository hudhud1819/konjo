import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './AdminDashboard.css';

// ==================== MODAL COMPONENTS ====================

// AddUserModal component
const AddUserModal = React.memo(({ 
  show, 
  onClose, 
  newUser, 
  setNewUser,
  availableSubdepartments,
  departmentStructure,
  passwordError,
  setPasswordError,
  passwordStrength,
  setPasswordStrength,
  handleAddUser,
  users
}) => {
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  
  useEffect(() => {
    if (!newUser._id) {
      setShowPasswordFields(true);
    } else {
      setShowPasswordFields(false);
    }
  }, [newUser._id]);

  if (!show) return null;

  const handleLocalClose = () => {
    onClose();
    setPasswordError('');
    setPasswordStrength('');
    setShowPasswordFields(false);
  };

  const checkPasswordStrength = (password) => {
    if (!password) return '';
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    if (strength < 3) return 'Weak';
    if (strength < 5) return 'Good';
    return 'Strong';
  };

  const handlePasswordChange = (e) => {
    const password = e.target.value;
    setNewUser(prev => ({ ...prev, password }));
    setPasswordStrength(checkPasswordStrength(password));
    
    if (newUser.confirmPassword && password === newUser.confirmPassword) {
      setPasswordError('');
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const confirmPassword = e.target.value;
    setNewUser(prev => ({ ...prev, confirmPassword }));
    if (newUser.password !== confirmPassword) {
      setPasswordError('Passwords do not match');
    } else {
      setPasswordError('');
    }
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const togglePasswordFields = () => {
    setShowPasswordFields(!showPasswordFields);
    if (showPasswordFields) {
      setNewUser(prev => ({ 
        ...prev, 
        password: '', 
        confirmPassword: '' 
      }));
      setPasswordError('');
      setPasswordStrength('');
    }
  };

  const handleSubmit = () => {
    handleAddUser();
  };

  return (
    <div className="modal-overlay" onClick={handleLocalClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>👥 {newUser._id ? 'Edit User' : 'Add New User'}</h2>
          <button className="modal-close" onClick={handleLocalClose}>
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={newUser.name}
                onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter full name"
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                placeholder="user@company.com"
                required
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Employee ID *</label>
              <input
                type="text"
                value={newUser.employeeId}
                onChange={(e) => setNewUser(prev => ({ ...prev, employeeId: e.target.value.toUpperCase() }))}
                placeholder="EMP001"
                required
              />
            </div>
            <div className="form-group">
              <label>Status *</label>
              <select
                value={newUser.status}
                onChange={(e) => setNewUser(prev => ({ ...prev, status: e.target.value }))}
                required
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending</option>
                <option value="on-leave">On Leave</option>
              </select>
            </div>
          </div>
          
          {!newUser._id ? (
            <div className="form-row">
              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={handlePasswordChange}
                  placeholder="Enter password"
                  required
                  minLength={8}
                />
                {newUser.password && (
                  <div className={`password-strength ${passwordStrength.toLowerCase()}`}>
                    Password Strength: {passwordStrength}
                    {newUser.password.length < 8 && " (Minimum 8 characters)"}
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Confirm Password *</label>
                <input
                  type="password"
                  value={newUser.confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  placeholder="Confirm password"
                  required
                  minLength={8}
                />
              </div>
            </div>
          ) : (
            <div className="password-change-section">
              <div className="form-row">
                <div className="form-group full-width">
                  <button 
                    type="button"
                    className="insa-btn secondary change-password-btn"
                    onClick={togglePasswordFields}
                  >
                    {showPasswordFields ? '❌ Cancel Password Change' : '🔐 Change Password'}
                  </button>
                </div>
              </div>
              
              {showPasswordFields && (
                <div className="form-row">
                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password (optional)"
                      minLength={8}
                    />
                    {newUser.password && (
                      <div className={`password-strength ${passwordStrength.toLowerCase()}`}>
                        Password Strength: {passwordStrength}
                        {newUser.password.length < 8 && " (Minimum 8 characters)"}
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      value={newUser.confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      placeholder="Confirm new password"
                      minLength={8}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          
          {passwordError && (
            <div className="error-message">
              ⚠️ {passwordError}
            </div>
          )}
          
          <div className="form-row">
            <div className="form-group">
              <label>Department *</label>
              <select
                value={newUser.department}
                onChange={(e) => setNewUser(prev => ({ 
                  ...prev, 
                  department: e.target.value,
                  subdepartment: ''
                }))}
                required
              >
                <option value="">Select Department</option>
                {Object.keys(departmentStructure).map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Subdepartment</label>
              <select
                value={newUser.subdepartment}
                onChange={(e) => setNewUser(prev => ({ ...prev, subdepartment: e.target.value }))}
                disabled={!newUser.department}
              >
                <option value="">Select Subdepartment</option>
                {availableSubdepartments.map(subdept => (
                  <option key={subdept} value={subdept}>
                    {subdept === 'HEAD' ? '👑 HEAD (Department Head)' : subdept}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Role *</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value }))}
                required
              >
                <option value="requester">Requester</option>
                <option value="approver">Approver</option>
                <option value="supervisor">Supervisor</option>
                <option value="head">Head</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                value={newUser.phone || ''}
                onChange={(e) => setNewUser(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1234567890"
              />
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button 
            className="insa-btn secondary"
            onClick={handleLocalClose}
          >
            Cancel
          </button>
          <button 
            className="insa-btn primary"
            onClick={handleSubmit}
            disabled={!!passwordError || !newUser.name || !newUser.email || 
                     !newUser.employeeId || (!newUser._id && !newUser.password) || 
                     !newUser.department || !newUser.role}
          >
            {newUser._id ? 'Update User' : 'Create User'}
          </button>
        </div>
      </div>
    </div>
  );
});

// FormBuilderModal component
const FormBuilderModal = React.memo(({
  show,
  onClose,
  newForm,
  setNewForm,
  currentField,
  setCurrentField,
  handleCreateForm,
  handleAddField,
  handleRemoveField
}) => {
  if (!show) return null;

  const handleLocalClose = () => {
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleLocalClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Form Builder</h2>
          <button className="modal-close" onClick={handleLocalClose}>
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <div className="form-settings">
            <h3>Form Settings</h3>
            <div className="form-group">
              <label>Form Name *</label>
              <input
                type="text"
                value={newForm.name}
                onChange={(e) => setNewForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter form name"
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newForm.description}
                onChange={(e) => setNewForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this form is for..."
                rows="3"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category *</label>
                <select
                  value={newForm.category}
                  onChange={(e) => setNewForm(prev => ({ ...prev, category: e.target.value }))}
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Document Control">Document Control</option>
                  <option value="Training">Training</option>
                  <option value="Access Request">Access Request</option>
                  <option value="Purchase Request">Purchase Request</option>
                  <option value="Leave Request">Leave Request</option>
                  <option value="Travel Request">Travel Request</option>
                </select>
              </div>
              <div className="form-group">
                <label>Icon</label>
                <select
                  value={newForm.icon}
                  onChange={(e) => setNewForm(prev => ({ ...prev, icon: e.target.value }))}
                >
                  <option value="📋">📋 Form</option>
                  <option value="📄">📄 Document</option>
                  <option value="👥">👥 Access</option>
                  <option value="💰">💰 Purchase</option>
                  <option value="🎓">🎓 Training</option>
                  <option value="🏖️">🏖️ Leave</option>
                  <option value="✈️">✈️ Travel</option>
                </select>
              </div>
            </div>
          </div>

          <div className="fields-builder">
            <h3>Form Fields</h3>
            {newForm.fields.length === 0 ? (
              <div className="empty-fields">
                <p>No fields added yet</p>
              </div>
            ) : (
              <div className="fields-list">
                {newForm.fields.map((field, index) => (
                  <div key={index} className="field-item">
                    <div className="field-header">
                      <span className="field-label">{field.label} ({field.type})</span>
                      {field.required && <span className="required-badge">Required</span>}
                    </div>
                    <button 
                      className="btn-danger btn-sm"
                      onClick={() => handleRemoveField(index)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="add-field-section">
              <h4>Add New Field</h4>
              <div className="field-inputs">
                <input
                  type="text"
                  placeholder="Field label"
                  value={currentField.label}
                  onChange={(e) => setCurrentField(prev => ({ ...prev, label: e.target.value }))}
                />
                <select
                  value={currentField.type}
                  onChange={(e) => setCurrentField(prev => ({ ...prev, type: e.target.value }))}
                >
                  <option value="text">Text</option>
                  <option value="textarea">Text Area</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="select">Dropdown</option>
                  <option value="checkbox">Checkbox</option>
                  <option value="radio">Radio Button</option>
                  <option value="file">File Upload</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                </select>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={currentField.required}
                    onChange={(e) => setCurrentField(prev => ({ ...prev, required: e.target.checked }))}
                  />
                  Required
                </label>
                <button 
                  className="insa-btn primary"
                  onClick={handleAddField}
                >
                  Add Field
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button 
            className="insa-btn secondary"
            onClick={handleLocalClose}
          >
            Cancel
          </button>
          <button 
            className="insa-btn primary"
            onClick={handleCreateForm}
            disabled={!newForm.name || !newForm.category}
          >
            Create Form
          </button>
        </div>
      </div>
    </div>
  );
});

// SystemSettingsModal component
const SystemSettingsModal = React.memo(({
  show,
  onClose,
  systemSettings,
  setSystemSettings,
  handleSaveSettings
}) => {
  if (!show) return null;

  const handleLocalClose = () => {
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleLocalClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⚙️ System Settings</h2>
          <button className="modal-close" onClick={handleLocalClose}>
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <div className="settings-tabs">
            <div className="settings-section">
              <h3>SLA Configuration</h3>
              <div className="sla-settings">
                {Object.entries(systemSettings.slaDefaults).map(([priority, hours]) => (
                  <div key={priority} className="sla-setting">
                    <label>{priority.charAt(0).toUpperCase() + priority.slice(1)}:</label>
                    <input
                      type="number"
                      value={hours}
                      onChange={(e) => setSystemSettings(prev => ({
                        ...prev,
                        slaDefaults: { ...prev.slaDefaults, [priority]: parseInt(e.target.value) || 0 }
                      }))}
                      min="1"
                      max="720"
                    />
                    <span>hours</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="settings-section">
              <h3>System Preferences</h3>
              <div className="preference-settings">
                <div className="preference-setting">
                  <label>Auto Archive After:</label>
                  <input
                    type="number"
                    value={systemSettings.autoArchiveDays}
                    onChange={(e) => setSystemSettings(prev => ({
                      ...prev,
                      autoArchiveDays: parseInt(e.target.value) || 0
                    }))}
                    min="1"
                    max="365"
                  />
                  <span>days</span>
                </div>
                <div className="preference-setting">
                  <label>Max File Upload Size:</label>
                  <input
                    type="number"
                    value={systemSettings.maxFileSize}
                    onChange={(e) => setSystemSettings(prev => ({
                      ...prev,
                      maxFileSize: parseInt(e.target.value) || 0
                    }))}
                    min="1"
                    max="100"
                  />
                  <span>MB</span>
                </div>
                <div className="preference-setting">
                  <label>System Timezone:</label>
                  <select
                    value={systemSettings.systemTimezone}
                    onChange={(e) => setSystemSettings(prev => ({
                      ...prev,
                      systemTimezone: e.target.value
                    }))}
                  >
                    <option value="UTC">UTC</option>
                    <option value="EST">EST (Eastern Time)</option>
                    <option value="PST">PST (Pacific Time)</option>
                    <option value="CET">CET (Central European Time)</option>
                    <option value="IST">IST (Indian Standard Time)</option>
                    <option value="GMT">GMT (Greenwich Mean Time)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="settings-section">
              <h3>Notification Settings</h3>
              <div className="notification-settings">
                <div className="notification-setting">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={systemSettings.notifications.email}
                      onChange={(e) => setSystemSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, email: e.target.checked }
                      }))}
                    />
                    Email Notifications
                  </label>
                </div>
                <div className="notification-setting">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={systemSettings.notifications.push}
                      onChange={(e) => setSystemSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, push: e.target.checked }
                      }))}
                    />
                    Push Notifications
                  </label>
                </div>
                <div className="notification-setting">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={systemSettings.notifications.slack}
                      onChange={(e) => setSystemSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, slack: e.target.checked }
                      }))}
                    />
                    Slack Notifications
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button 
            className="insa-btn secondary"
            onClick={handleLocalClose}
          >
            Cancel
          </button>
          <button 
            className="insa-btn primary"
            onClick={handleSaveSettings}
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
});

// RequestDetailsModal component
const RequestDetailsModal = React.memo(({
  show,
  onClose,
  request,
  handleRequestAction
}) => {
  if (!show || !request) return null;

  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { label: 'Pending', color: 'warning' },
      'under-review': { label: 'Under Review', color: 'info' },
      'completed': { label: 'Completed', color: 'success' },
      'rejected': { label: 'Rejected', color: 'danger' },
      'returned': { label: 'Returned', color: 'secondary' },
      'cancelled': { label: 'Cancelled', color: 'dark' }
    };
    
    if (status.includes('under-')) {
      return { label: 'Under Review', color: 'info' };
    }
    if (status.includes('forwarded-to-')) {
      return { label: 'Forwarded', color: 'primary' };
    }
    
    return statusMap[status] || { label: status, color: 'secondary' };
  };

  const statusInfo = getStatusBadge(request.status);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content x-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Request Details</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <div className="request-details">
            <div className="request-header">
              <div className="request-title">
                <h3>{request.formName}</h3>
                <span className={`status-badge ${statusInfo.color}`}>
                  {statusInfo.label}
                </span>
              </div>
              <div className="request-meta">
                <span className="request-id">ID: {request._id?.substring(0, 8)}...</span>
                <span className="request-date">
                  Created: {new Date(request.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="request-info-grid">
              <div className="info-section">
                <h4>📝 Form Information</h4>
                <div className="info-item">
                  <label>Form Type:</label>
                  <span>{request.formType || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Priority:</label>
                  <span className={`priority-badge ${request.priority}`}>
                    {request.priority}
                  </span>
                </div>
              </div>

              <div className="info-section">
                <h4>👤 Requester Information</h4>
                <div className="info-item">
                  <label>Name:</label>
                  <span>{request.requesterName}</span>
                </div>
                <div className="info-item">
                  <label>Email:</label>
                  <span>{request.requesterEmail}</span>
                </div>
                <div className="info-item">
                  <label>Department:</label>
                  <span>{request.requesterDepartment} / {request.requesterSubdepartment}</span>
                </div>
              </div>

              <div className="info-section">
                <h4>📊 Current Status</h4>
                <div className="info-item">
                  <label>Current Department:</label>
                  <span>{request.currentDepartment || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Current Sub-department:</label>
                  <span>{request.currentSubdepartment || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Assigned To:</label>
                  <span>{request.assignedToSubdepartment || 'Not assigned'}</span>
                </div>
              </div>
            </div>

            {request.formData && Object.keys(request.formData).length > 0 && (
              <div className="info-section">
                <h4>📄 Form Data</h4>
                <div className="form-data-display">
                  {Object.entries(request.formData).map(([key, value]) => (
                    <div key={key} className="form-data-item">
                      <label>{key}:</label>
                      <span>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {request.approvalHistory && request.approvalHistory.length > 0 && (
              <div className="info-section">
                <h4>📜 Approval History</h4>
                <div className="timeline">
                  {request.approvalHistory.map((entry, index) => (
                    <div key={index} className="timeline-item">
                      <div className="timeline-marker">
                        {entry.action === 'submitted' && '📥'}
                        {entry.action === 'approved' && '✅'}
                        {entry.action === 'rejected' && '❌'}
                        {entry.action === 'returned' && '↩️'}
                        {entry.action === 'forwarded' && '➡️'}
                        {entry.action === 'completed' && '🏁'}
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <strong>{entry.action.toUpperCase()}</strong>
                          <span className="timeline-time">
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="timeline-details">
                          <div>
                            <strong>By:</strong> {entry.decidedBy?.name} ({entry.decidedBy?.role})
                          </div>
                          <div>
                            <strong>Department:</strong> {entry.department} / {entry.subdepartment}
                          </div>
                          {entry.comment && (
                            <div>
                              <strong>Comment:</strong> {entry.comment}
                            </div>
                          )}
                          {entry.targetSubdepartment && (
                            <div>
                              <strong>Forwarded to:</strong> {entry.targetSubdepartment}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="info-section">
              <h4>⚡ Admin Actions</h4>
              <div className="admin-actions">
                <button 
                  className="insa-btn primary"
                  onClick={() => handleRequestAction(request._id, 'force-complete', 'Force complete this request')}
                >
                  ✅ Force Complete
                </button>
                <button 
                  className="insa-btn warning"
                  onClick={() => handleRequestAction(request._id, 'return', 'Return this request to requester')}
                >
                  ↩️ Return to Requester
                </button>
                <button 
                  className="insa-btn danger"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to reject this request?')) {
                      handleRequestAction(request._id, 'reject', 'Request rejected by admin');
                    }
                  }}
                >
                  ❌ Reject Request
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="insa-btn secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
});

// ==================== MAIN ADMIN DASHBOARD COMPONENT ====================

const AdminDashboard = ({ user, activeTab }) => {
  // States for different sections
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [forms, setForms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [systemSettings, setSystemSettings] = useState({
    slaDefaults: {
      urgent: 24,
      high: 48,
      medium: 72,
      low: 120
    },
    notifications: {
      email: true,
      push: false,
      slack: false
    },
    autoArchiveDays: 90,
    maxFileSize: 10,
    systemTimezone: 'UTC'
  });
  
  // Modal states
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showFormBuilder, setShowFormBuilder] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showRequestDetails, setShowRequestDetails] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // New item states
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    employeeId: '',
    department: '',
    subdepartment: '',
    role: 'requester',
    status: 'active',
    isSubDeptHead: false,
    phone: ''
  });
  
  // Validation states
  const [passwordError, setPasswordError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState('');
  
  const [newForm, setNewForm] = useState({
    name: '',
    description: '',
    category: '',
    icon: '📋',
    fields: []
  });
  const [currentField, setCurrentField] = useState({
    label: '',
    type: 'text',
    required: false,
    options: []
  });

  // Request filter states
  const [requestFilters, setRequestFilters] = useState({
    status: 'all',
    department: 'all',
    subdepartment: 'all',
    priority: 'all',
    search: ''
  });

  // Request statistics
  const [requestStats, setRequestStats] = useState({
    total: 0,
    pending: 0,
    'under-review': 0,
    completed: 0,
    rejected: 0,
    returned: 0,
    forwarded: 0
  });

  // Department structure
  const departmentStructure = {
    'IAS': ['HEAD', 'CGP', 'AEAD', 'CACDD', 'CAC', 'GPSEC'],
    'DG': ['HEAD', 'CAD', 'PLDC', 'BDPDC', 'OSC', 'OTSC', 'CEC'],
    'IWIS': ['HEAD', 'CDD', 'CIC'],
    'ISS': ['HEAD', 'CSD'],
    'DPIS': ['HEAD', 'PRD', 'NPD', 'IC', 'AS']
  };

  // Subdepartments based on department selection
  const [availableSubdepartments, setAvailableSubdepartments] = useState([]);

  // Analytics
  const [analyticsData, setAnalyticsData] = useState({
    totalUsers: 0,
    totalRequests: 0,
    totalForms: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    activeForms: 0,
    supervisors: 0,
    heads: 0,
    admins: 0,
    approvers: 0,
    requesters: 0,
    subDeptHeads: 0,
    departmentsWithHeads: 0,
    subdeptsWithHeads: 0,
    totalSubdepts: 0,
    pendingRequests: 0,
    reviewRequests: 0,
    completedRequests: 0,
    rejectedRequests: 0
  });

  // API base URL
  const API_BASE_URL = 'http://localhost:5001/api';

  // Helper functions - FIXED: Return JSX not objects
  const getRoleBadge = (role) => {
    const roles = {
      admin: { emoji: '👑', class: 'role-admin' },
      head: { emoji: '🎖️', class: 'role-head' },
      supervisor: { emoji: '👨‍💼', class: 'role-supervisor' },
      approver: { emoji: '👨‍⚖️', class: 'role-approver' },
      requester: { emoji: '👤', class: 'role-requester' }
    };
    const config = roles[role] || roles.requester;
    return <span className={`role-badge ${config.class}`}>{config.emoji} {role}</span>;
  };

  const getStatusBadge = (status) => {
    const statuses = {
      active: { emoji: '🟢', class: 'status-active' },
      inactive: { emoji: '⚫', class: 'status-inactive' },
      pending: { emoji: '🟡', class: 'status-pending' },
      'on-leave': { emoji: '🏖️', class: 'status-leave' }
    };
    const config = statuses[status] || statuses.inactive;
    return <span className={`status-badge ${config.class}`}>{config.emoji} {status}</span>;
  };

  // FIXED: Return JSX not objects
  const getRequestStatusBadge = (status) => {
    const statusMap = {
      'pending': { label: 'Pending', emoji: '⏳', class: 'request-pending' },
      'completed': { label: 'Completed', emoji: '✅', class: 'request-completed' },
      'rejected': { label: 'Rejected', emoji: '❌', class: 'request-rejected' },
      'returned': { label: 'Returned', emoji: '↩️', class: 'request-returned' },
      'cancelled': { label: 'Cancelled', emoji: '🚫', class: 'request-cancelled' }
    };
    
    let config;
    
    if (status.includes('under-')) {
      config = { label: 'Under Review', emoji: '🔍', class: 'request-review' };
    } else if (status.includes('forwarded-to-')) {
      config = { label: 'Forwarded', emoji: '➡️', class: 'request-forwarded' };
    } else {
      config = statusMap[status] || { label: status, emoji: '❓', class: 'request-unknown' };
    }
    
    return (
      <span className={`request-status-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  // FIXED: Return JSX not objects
  const getPriorityBadge = (priority) => {
    const priorities = {
      urgent: { label: 'Urgent', class: 'priority-urgent' },
      high: { label: 'High', class: 'priority-high' },
      medium: { label: 'Medium', class: 'priority-medium' },
      low: { label: 'Low', class: 'priority-low' }
    };
    const config = priorities[priority] || priorities.medium;
    
    return (
      <span className={`priority-badge ${config.class}`}>
        ⚠️ {config.label}
      </span>
    );
  };

  // Get department head
  const getDepartmentHead = (deptName) => {
    return users.find(u => 
      u.department === deptName && 
      u.subdepartment === 'HEAD' && 
      u.role === 'head' &&
      u.status === 'active'
    );
  };

  // Update subdepartments when department changes
  useEffect(() => {
    if (newUser.department && departmentStructure[newUser.department]) {
      setAvailableSubdepartments(departmentStructure[newUser.department]);
      if (!departmentStructure[newUser.department].includes(newUser.subdepartment)) {
        setNewUser(prev => ({ ...prev, subdepartment: '' }));
      }
    } else {
      setAvailableSubdepartments([]);
      setNewUser(prev => ({ ...prev, subdepartment: '' }));
    }
  }, [newUser.department]);

  // Fetch data functions
  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      const result = await response.json();
      if (result.success) {
        setUsers(result.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }, [API_BASE_URL]);

  const fetchRequests = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/requests`);
      const result = await response.json();
      if (result.success) {
        setRequests(result.data);
        
        // Calculate request statistics
        const stats = {
          total: result.data.length,
          pending: result.data.filter(r => r.status === 'pending').length,
          'under-review': result.data.filter(r => r.status.includes('under-')).length,
          completed: result.data.filter(r => r.status === 'completed').length,
          rejected: result.data.filter(r => r.status === 'rejected').length,
          returned: result.data.filter(r => r.status === 'returned').length,
          forwarded: result.data.filter(r => r.status.includes('forwarded-to-')).length
        };
        setRequestStats(stats);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  }, [API_BASE_URL]);

  const fetchForms = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/forms`);
      const result = await response.json();
      if (result.success) {
        setForms(result.data);
      }
    } catch (error) {
      console.error('Error fetching forms:', error);
    }
  }, [API_BASE_URL]);

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/departments`);
      const result = await response.json();
      if (result.success) {
        setDepartments(result.data);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  }, [API_BASE_URL]);

  // Load data and update analytics
  useEffect(() => {
    if (activeTab === 'users' || activeTab === 'dashboard' || activeTab === 'requests') {
      fetchUsers();
    }
    if (activeTab === 'requests' || activeTab === 'dashboard') {
      fetchRequests();
    }
    if (activeTab === 'forms' || activeTab === 'dashboard') {
      fetchForms();
    }
    if (activeTab === 'department' || activeTab === 'dashboard') {
      fetchDepartments();
    }
    
    // Update analytics
    const totalUsers = users.length;
    const totalRequests = requests.length;
    const totalForms = forms.length;
    const activeUsers = users.filter(u => u.status === 'active').length;
    const inactiveUsers = users.filter(u => u.status === 'inactive').length;
    const activeForms = forms.filter(f => f.active).length;
    const supervisors = users.filter(u => u.role === 'supervisor').length;
    const heads = users.filter(u => u.role === 'head').length;
    const admins = users.filter(u => u.role === 'admin').length;
    const approvers = users.filter(u => u.role === 'approver').length;
    const requesters = users.filter(u => u.role === 'requester').length;
    
    setAnalyticsData(prev => ({
      ...prev,
      totalUsers,
      totalRequests,
      totalForms,
      activeUsers,
      inactiveUsers,
      activeForms,
      supervisors,
      heads,
      admins,
      approvers,
      requesters,
      pendingRequests: requestStats.pending,
      reviewRequests: requestStats['under-review'],
      completedRequests: requestStats.completed,
      rejectedRequests: requestStats.rejected
    }));
  }, [activeTab, fetchUsers, fetchRequests, fetchForms, fetchDepartments, users, forms, requests, requestStats]);

  // User Management Functions
  const handleAddUser = async () => {
    const userToSend = {
      name: newUser.name,
      email: newUser.email,
      employeeId: newUser.employeeId,
      department: newUser.department,
      subdepartment: newUser.subdepartment || null,
      role: newUser.role,
      status: newUser.status,
      isSubDeptHead: newUser.isSubDeptHead || false,
      phone: newUser.phone || ''
    };

    if (!newUser._id || newUser.password) {
      userToSend.password = newUser.password;
    }

    try {
      const method = newUser._id ? 'PUT' : 'POST';
      const url = newUser._id ? `${API_BASE_URL}/users/${newUser._id}` : `${API_BASE_URL}/users`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userToSend)
      });
      
      const result = await response.json();
      if (result.success) {
        setShowAddUserModal(false);
        resetUserForm();
        fetchUsers();
        alert(newUser._id ? 'User updated successfully!' : 'User added successfully!');
      } else {
        alert(result.message || 'Error saving user');
      }
    } catch (error) {
      console.error('Error saving user:', error);
      alert('Failed to save user. Please try again.');
    }
  };

  const resetUserForm = () => {
    setNewUser({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      employeeId: '',
      department: '',
      subdepartment: '',
      role: 'requester',
      status: 'active',
      isSubDeptHead: false,
      phone: ''
    });
    setPasswordError('');
    setPasswordStrength('');
    setAvailableSubdepartments([]);
  };

  const handleDeleteUser = async (userId) => {
    const userToDelete = users.find(u => u._id === userId || u.id === userId);
    if (!userToDelete) return;

    if (window.confirm(`Are you sure you want to delete user "${userToDelete.name}"?`)) {
      try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
          method: 'DELETE'
        });
        
        const result = await response.json();
        if (result.success) {
          fetchUsers();
          alert('User deleted successfully!');
        }
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleEditUser = (user) => {
    setNewUser({
      _id: user._id || user.id,
      name: user.name,
      email: user.email,
      password: '',
      confirmPassword: '',
      employeeId: user.employeeId,
      department: user.department || '',
      subdepartment: user.subdepartment || '',
      role: user.role || 'requester',
      status: user.status || 'active',
      isSubDeptHead: user.isSubDeptHead || false,
      phone: user.phone || ''
    });
    setShowAddUserModal(true);
  };

  // Form Management Functions
  const handleCreateForm = async () => {
    if (!newForm.name || !newForm.category) {
      alert('Form name and category are required');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/forms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newForm)
      });
      
      const result = await response.json();
      if (result.success) {
        setShowFormBuilder(false);
        setNewForm({
          name: '',
          description: '',
          category: '',
          icon: '📋',
          fields: []
        });
        setCurrentField({
          label: '',
          type: 'text',
          required: false,
          options: []
        });
        fetchForms();
        alert('Form created successfully!');
      }
    } catch (error) {
      console.error('Error creating form:', error);
      alert('Failed to create form. Please try again.');
    }
  };

  const handleAddField = () => {
    if (!currentField.label || !currentField.type) {
      alert('Field label and type are required');
      return;
    }

    const fieldToAdd = {
      ...currentField,
      id: `field_${Date.now()}`,
      fieldName: currentField.label.toLowerCase().replace(/\s+/g, '_')
    };

    setNewForm(prev => ({
      ...prev,
      fields: [...prev.fields, fieldToAdd]
    }));

    setCurrentField({
      label: '',
      type: 'text',
      required: false,
      options: []
    });
  };

  const handleRemoveField = (fieldIndex) => {
    setNewForm(prev => ({
      ...prev,
      fields: prev.fields.filter((_, index) => index !== fieldIndex)
    }));
  };

  // Handle request actions
  const handleRequestAction = async (requestId, action, comment = '') => {
    if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: action === 'force-complete' ? 'complete' : action,
          comment: comment || `Action performed by admin ${user?.name}`,
          decidedBy: {
            id: user?._id || 'admin',
            name: user?.name || 'Admin',
            role: 'admin',
            department: 'Admin',
            subdepartment: 'Admin'
          }
        })
      });

      const result = await response.json();
      if (result.success) {
        alert(`Request ${action} successfully!`);
        fetchRequests();
        setShowRequestDetails(false);
      } else {
        alert(result.message || `Failed to ${action} request`);
      }
    } catch (error) {
      console.error(`Error ${action} request:`, error);
      alert(`Failed to ${action} request`);
    }
  };

  // View request details
  const handleViewRequest = (request) => {
    setSelectedRequest(request);
    setShowRequestDetails(true);
  };

  // System Settings Functions
  const handleSaveSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(systemSettings)
      });
      
      const result = await response.json();
      if (result.success) {
        alert('System settings saved successfully');
        setShowSettingsModal(false);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    }
  };

  // Filter requests
  const filteredRequests = useMemo(() => {
    return requests.filter(request => {
      // Status filter
      if (requestFilters.status !== 'all') {
        if (requestFilters.status === 'under-review' && !request.status.includes('under-')) {
          return false;
        }
        if (requestFilters.status === 'forwarded' && !request.status.includes('forwarded-to-')) {
          return false;
        }
        if (requestFilters.status !== 'under-review' && 
            requestFilters.status !== 'forwarded' && 
            request.status !== requestFilters.status) {
          return false;
        }
      }

      // Department filter
      if (requestFilters.department !== 'all' && request.requesterDepartment !== requestFilters.department) {
        return false;
      }

      // Priority filter
      if (requestFilters.priority !== 'all' && request.priority !== requestFilters.priority) {
        return false;
      }

      // Search filter
      if (requestFilters.search) {
        const searchLower = requestFilters.search.toLowerCase();
        return (
          request.formName.toLowerCase().includes(searchLower) ||
          request.requesterName.toLowerCase().includes(searchLower) ||
          request.requesterEmail.toLowerCase().includes(searchLower) ||
          request.requesterSubdepartment.toLowerCase().includes(searchLower)
        );
      }

      return true;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [requests, requestFilters]);

  // Export requests to CSV
  const exportRequestsToCSV = () => {
    const csvHeaders = [
      'ID', 'Form Name', 'Requester', 'Email', 'Department', 
      'Sub-department', 'Status', 'Priority', 'Created Date'
    ];
    
    const csvData = filteredRequests.map(req => [
      req._id,
      req.formName,
      req.requesterName,
      req.requesterEmail,
      req.requesterDepartment,
      req.requesterSubdepartment,
      req.status,
      req.priority,
      new Date(req.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      csvHeaders.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `requests_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Render content based on active tab
  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <h2>📊 Admin Dashboard</h2>
            
            <div className="stats-grid">
              <div className="insa-card stat-card">
                <h3>Total Users</h3>
                <p className="stat-number">{analyticsData.totalUsers}</p>
                <div className="stat-detail">
                  <span className="active-count">{analyticsData.activeUsers} active</span>
                  <span className="inactive-count">{analyticsData.inactiveUsers} inactive</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Total Requests</h3>
                <p className="stat-number">{analyticsData.totalRequests}</p>
                <div className="stat-detail">
                  <span className="pending-count">{analyticsData.pendingRequests} pending</span>
                  <span className="completed-count">{analyticsData.completedRequests} completed</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Total Forms</h3>
                <p className="stat-number">{analyticsData.totalForms}</p>
                <div className="stat-detail">
                  <span className="active-count">{analyticsData.activeForms} active</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Management Roles</h3>
                <div className="role-stats">
                  <div className="role-stat">
                    <span className="role-icon">👑</span>
                    <span className="role-count">{analyticsData.admins}</span>
                    <span className="role-label">Admins</span>
                  </div>
                  <div className="role-stat">
                    <span className="role-icon">🎖️</span>
                    <span className="role-count">{analyticsData.heads}</span>
                    <span className="role-label">Heads</span>
                  </div>
                  <div className="role-stat">
                    <span className="role-icon">👨‍💼</span>
                    <span className="role-count">{analyticsData.supervisors}</span>
                    <span className="role-label">Supervisors</span>
                  </div>
                  <div className="role-stat">
                    <span className="role-icon">👨‍⚖️</span>
                    <span className="role-count">{analyticsData.approvers}</span>
                    <span className="role-label">Approvers</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="insa-card">
              <h3>Quick Actions</h3>
              <div className="quick-actions-grid">
                <button 
                  className="insa-btn primary"
                  onClick={() => {
                    resetUserForm();
                    setShowAddUserModal(true);
                  }}
                >
                  👥 Add User
                </button>
                <button 
                  className="insa-btn secondary"
                  onClick={() => setShowFormBuilder(true)}
                >
                  📋 Create Form
                </button>
                <button 
                  className="insa-btn admin"
                  onClick={() => setShowSettingsModal(true)}
                >
                  ⚙️ System Settings
                </button>
              </div>
            </div>
            
            <div className="insa-card">
              <h3>📋 Recent Requests ({requests.length} total)</h3>
              {requests.length === 0 ? (
                <div className="empty-state">
                  <p>No requests found</p>
                </div>
              ) : (
                <div className="recent-requests">
                  <table>
                    <thead>
                      <tr>
                        <th>Form</th>
                        <th>Requester</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.slice(0, 5).map(request => (
                        <tr key={request._id}>
                          <td>{request.formName}</td>
                          <td>{request.requesterName}</td>
                          <td>{request.requesterDepartment}/{request.requesterSubdepartment}</td>
                          <td>{getRequestStatusBadge(request.status)}</td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                          <td>
                            <button 
                              className="btn-sm"
                              onClick={() => handleViewRequest(request)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'requests':
        return (
          <div className="dashboard-content">
            <h2>📋 Request Management ({requests.length} requests)</h2>
            
            <div className="request-stats-grid">
              <div className="stat-card">
                <div className="stat-header pending">
                  <h3>Pending</h3>
                </div>
                <div className="stat-number">{requestStats.pending}</div>
              </div>
              <div className="stat-card">
                <div className="stat-header review">
                  <h3>In Review</h3>
                </div>
                <div className="stat-number">{requestStats['under-review']}</div>
              </div>
              <div className="stat-card">
                <div className="stat-header completed">
                  <h3>Completed</h3>
                </div>
                <div className="stat-number">{requestStats.completed}</div>
              </div>
              <div className="stat-card">
                <div className="stat-header forwarded">
                  <h3>Forwarded</h3>
                </div>
                <div className="stat-number">{requestStats.forwarded}</div>
              </div>
              <div className="stat-card">
                <div className="stat-header returned">
                  <h3>Returned</h3>
                </div>
                <div className="stat-number">{requestStats.returned}</div>
              </div>
              <div className="stat-card">
                <div className="stat-header total">
                  <h3>Total</h3>
                </div>
                <div className="stat-number">{requestStats.total}</div>
              </div>
            </div>
            
            <div className="insa-card">
              <div className="section-header">
                <div className="filter-controls">
                  <select
                    value={requestFilters.status}
                    onChange={(e) => setRequestFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="under-review">Under Review</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                    <option value="returned">Returned</option>
                    <option value="forwarded">Forwarded</option>
                  </select>
                  
                  <select
                    value={requestFilters.department}
                    onChange={(e) => setRequestFilters(prev => ({ ...prev, department: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Departments</option>
                    {Object.keys(departmentStructure).map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  
                  <select
                    value={requestFilters.priority}
                    onChange={(e) => setRequestFilters(prev => ({ ...prev, priority: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                  
                  <input
                    type="text"
                    placeholder="Search requests..."
                    value={requestFilters.search}
                    onChange={(e) => setRequestFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="search-input"
                  />
                </div>
                
                <div className="action-buttons">
                  <button 
                    className="insa-btn secondary"
                    onClick={fetchRequests}
                  >
                    🔄 Refresh
                  </button>
                  <button 
                    className="insa-btn primary"
                    onClick={exportRequestsToCSV}
                  >
                    📊 Export CSV
                  </button>
                </div>
              </div>
              
              {filteredRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <h3>No requests found</h3>
                  <p>Try changing your filters or check back later</p>
                </div>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Form Name</th>
                        <th>Requester</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Created</th>
                        <th>Last Updated</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRequests.map(request => (
                        <tr key={request._id}>
                          <td className="request-id">{request._id?.substring(0, 8)}...</td>
                          <td>
                            <div className="request-title-cell">
                              <div className="request-icon">📋</div>
                              <div className="request-title">
                                <strong>{request.formName}</strong>
                                <small>{request.formType || 'N/A'}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="requester-cell">
                              <strong>{request.requesterName}</strong>
                              <small>{request.requesterEmail}</small>
                            </div>
                          </td>
                          <td>
                            {request.requesterDepartment}<br/>
                            <small>{request.requesterSubdepartment}</small>
                          </td>
                          <td>{getRequestStatusBadge(request.status)}</td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                          <td>{new Date(request.updatedAt).toLocaleDateString()}</td>
                          <td>
                            <div className="request-actions">
                              <button 
                                className="btn-sm"
                                onClick={() => handleViewRequest(request)}
                              >
                                View
                              </button>
                              {request.status === 'pending' && (
                                <button 
                                  className="btn-sm primary"
                                  onClick={() => handleRequestAction(request._id, 'force-complete', 'Completed by admin')}
                                >
                                  Complete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'users':
        return (
          <div className="dashboard-content">
            <h2>👥 User Management ({users.length} users)</h2>
            
            <div className="insa-card">
              <div className="section-header">
                <button 
                  className="insa-btn primary"
                  onClick={() => {
                    resetUserForm();
                    setShowAddUserModal(true);
                  }}
                >
                  👥 Add New User
                </button>
                <div className="search-filter">
                  <input
                    type="text"
                    placeholder="Search users..."
                    className="search-input"
                  />
                </div>
              </div>
              
              {users.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">👥</div>
                  <h3>No users found</h3>
                  <p>Add your first user to get started</p>
                </div>
              ) : (
                <div className="users-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Subdepartment</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user._id || user.id}>
                          <td>{user.employeeId}</td>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>{user.department || 'Not assigned'}</td>
                          <td>
                            {user.subdepartment || '-'}
                            {user.subdepartment === 'HEAD' && (
                              <span className="head-indicator" title="Department Head">👑</span>
                            )}
                            {user.isSubDeptHead && (
                              <span className="subdept-head-indicator" title="Sub-department Head">⭐</span>
                            )}
                          </td>
                          <td>{getRoleBadge(user.role)}</td>
                          <td>{getStatusBadge(user.status)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn-edit"
                                onClick={() => handleEditUser(user)}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn-danger"
                                onClick={() => handleDeleteUser(user._id || user.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'forms':
        return (
          <div className="dashboard-content">
            <h2>📄 Form Management ({forms.length} forms)</h2>
            
            <div className="insa-card">
              <div className="section-header">
                <button 
                  className="insa-btn primary"
                  onClick={() => setShowFormBuilder(true)}
                >
                  📋 Create New Form
                </button>
                <div className="search-filter">
                  <input
                    type="text"
                    placeholder="Search forms..."
                    className="search-input"
                  />
                </div>
              </div>
              
              {forms.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <h3>No forms found</h3>
                  <p>Create your first form to get started</p>
                </div>
              ) : (
                <div className="forms-grid">
                  {forms.map(form => (
                    <div key={form._id || form.id} className="form-card">
                      <div className="form-header">
                        <div className="form-icon">{form.icon || '📋'}</div>
                        <div className="form-status">
                          <span className={`status-label ${form.active ? 'active' : 'inactive'}`}>
                            {form.active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                      <div className="form-content">
                        <h3>{form.name}</h3>
                        <p className="form-description">{form.description}</p>
                        <div className="form-meta">
                          <span className="form-category">{form.category}</span>
                          <span className="form-fields">{form.fields?.length || 0} fields</span>
                        </div>
                      </div>
                      <div className="form-actions">
                        <button className="insa-btn secondary">Edit</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      
      case 'department':
        return (
          <div className="dashboard-content">
            <h2>🏢 Department Management ({Object.keys(departmentStructure).length} departments)</h2>
            
            <div className="insa-card">
              <div className="section-header">
                <button 
                  className="insa-btn primary"
                  onClick={() => {
                    resetUserForm();
                    setShowAddUserModal(true);
                  }}
                >
                  👥 Add User
                </button>
              </div>
              
              {Object.keys(departmentStructure).length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🏢</div>
                  <h3>No departments found</h3>
                  <p>Add your first department to get started</p>
                </div>
              ) : (
                <div className="departments-grid">
                  {Object.keys(departmentStructure).map(dept => {
                    const deptHead = getDepartmentHead(dept);
                    
                    return (
                      <div key={dept} className="department-card">
                        <div className="department-header">
                          <div className="department-icon">🏢</div>
                          <div className="department-name">{dept}</div>
                          <div className="department-head-status">
                            {deptHead ? (
                              <span className="has-head">👑 Has Department Head</span>
                            ) : (
                              <span className="no-head">⚠️ No Department Head</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="department-stats">
                          <div className="stat">
                            <div className="stat-number">{users.filter(u => u.department === dept).length}</div>
                            <div className="stat-label">Users</div>
                          </div>
                          <div className="stat">
                            <div className="stat-number">{departmentStructure[dept].length - 1}</div>
                            <div className="stat-label">Sub-depts</div>
                          </div>
                        </div>
                        
                        <div className="dept-head-section">
                          <h4>👑 Department Head:</h4>
                          {deptHead ? (
                            <div className="dept-head-info">
                              <div className="dept-head-name">{deptHead.name}</div>
                              <div className="dept-head-details">
                                {deptHead.email} • {deptHead.employeeId}
                              </div>
                            </div>
                          ) : (
                            <div className="no-dept-head">
                              <span className="warning">⚠️ No department head assigned</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="department-actions">
                          <button 
                            className="insa-btn secondary"
                            onClick={() => {
                              const deptUsers = users.filter(u => u.department === dept);
                              alert(`${dept} has ${deptUsers.length} users`);
                            }}
                          >
                            View Users ({users.filter(u => u.department === dept).length})
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      
      case 'settings':
        return (
          <div className="dashboard-content">
            <h2>⚙️ System Settings</h2>
            
            <div className="insa-card">
              <div className="settings-grid">
                <div className="settings-section">
                  <h3>SLA Configuration</h3>
                  <div className="sla-settings">
                    {Object.entries(systemSettings.slaDefaults).map(([priority, hours]) => (
                      <div key={priority} className="sla-setting">
                        <label>{priority.charAt(0).toUpperCase() + priority.slice(1)}:</label>
                        <span>{hours} hours</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="settings-section">
                  <h3>System Preferences</h3>
                  <div className="system-settings">
                    <div className="setting">
                      <label>Auto Archive:</label>
                      <span>{systemSettings.autoArchiveDays} days</span>
                    </div>
                    <div className="setting">
                      <label>Max File Size:</label>
                      <span>{systemSettings.maxFileSize} MB</span>
                    </div>
                    <div className="setting">
                      <label>Timezone:</label>
                      <span>{systemSettings.systemTimezone}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="settings-actions">
                <button 
                  className="insa-btn primary"
                  onClick={() => setShowSettingsModal(true)}
                >
                  Edit Settings
                </button>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="dashboard-content">
            <h2>Welcome to Admin Portal</h2>
            <div className="insa-card">
              <p>Select an option from the sidebar to manage the system.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="admin-dashboard">
      <AddUserModal
        show={showAddUserModal}
        onClose={() => {
          setShowAddUserModal(false);
          resetUserForm();
        }}
        newUser={newUser}
        setNewUser={setNewUser}
        availableSubdepartments={availableSubdepartments}
        departmentStructure={departmentStructure}
        passwordError={passwordError}
        setPasswordError={setPasswordError}
        passwordStrength={passwordStrength}
        setPasswordStrength={setPasswordStrength}
        handleAddUser={handleAddUser}
        users={users}
      />
      
      <FormBuilderModal
        show={showFormBuilder}
        onClose={() => setShowFormBuilder(false)}
        newForm={newForm}
        setNewForm={setNewForm}
        currentField={currentField}
        setCurrentField={setCurrentField}
        handleCreateForm={handleCreateForm}
        handleAddField={handleAddField}
        handleRemoveField={handleRemoveField}
      />
      
      <SystemSettingsModal
        show={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        systemSettings={systemSettings}
        setSystemSettings={setSystemSettings}
        handleSaveSettings={handleSaveSettings}
      />
      
      <RequestDetailsModal
        show={showRequestDetails}
        onClose={() => {
          setShowRequestDetails(false);
          setSelectedRequest(null);
        }}
        request={selectedRequest}
        handleRequestAction={handleRequestAction}
      />
      
      {renderContent()}
    </div>
  );
};

export default AdminDashboard;
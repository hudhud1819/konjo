import React, { useState, useEffect, useCallback, useMemo } from 'react';
import FormViewer from './FormViewer';
import './ApproverDashboard.css';

const ApproverDashboard = ({ user, activeTab }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  
  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('newest');
  const [currentPage, setCurrentPage] = useState(0);
  
  // Forward modal states
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedSubdepartment, setSelectedSubdepartment] = useState('');
  
  const API_BASE_URL = 'http://localhost:5001/api';

  // Department structure for filtering
  const departmentStructure = {
    'IAS': ['HEAD', 'CGP', 'AEAD', 'CACDD', 'CAC', 'GPSEC'],
    'DG': ['HEAD', 'CAD', 'PLDC', 'BDPDC', 'OSC', 'OTSC', 'CEC'],
    'IWIS': ['HEAD', 'CDD', 'CIC'],
    'ISS': ['HEAD', 'CSD'],
    'DPIS': ['HEAD', 'PRD', 'NPD', 'IC', 'AS']
  };

  useEffect(() => {
    return () => {
      document.body.classList.remove('form-full-page-mode');
    };
  }, []);

  // Show notification
  const showTempNotification = useCallback((message, type = 'info') => {
    setNotificationMessage({ text: message, type });
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
      setNotificationMessage('');
    }, 3000);
  }, []);

  // ✅ CRITICAL: Role-based request fetching
  const fetchMyQueue = useCallback(async () => {
    if (!user || !user.department || !user.subdepartment) {
      console.error('User department/subdepartment information missing');
      showTempNotification('You are not assigned to a specific department/sub-department', 'error');
      return;
    }

    setLoading(true);
    
    try {
      console.log(`🚀 APPROVER [${user.subdepartment}]: ${user.name} fetching requests...`);
      
      // DEBUG: Log what we're looking for
      console.log(`Looking for: forwarded-to-${user.subdepartment.toLowerCase()}`);
      
      let endpoint = '';
      let requestBody = {};
      
      if (activeTab === 'pending-approval') {
        endpoint = `${API_BASE_URL}/requests/pending-for-subdepartment`;
        requestBody = {
          approverSubdepartment: user.subdepartment,
          approverDepartment: user.department,
          approverEmail: user.email
        };
      } else if (activeTab === 'all-requests') {
        endpoint = `${API_BASE_URL}/requests/all-for-subdepartment`;
        requestBody = {
          approverSubdepartment: user.subdepartment,
          approverDepartment: user.department,
          approverEmail: user.email
        };
      } else {
        endpoint = `${API_BASE_URL}/requests/dashboard-for-approver`;
        requestBody = {
          approverSubdepartment: user.subdepartment,
          approverDepartment: user.department,
          approverEmail: user.email
        };
      }
      
      console.log('Fetching from endpoint:', endpoint);
      console.log('Request body:', requestBody);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        console.error(`HTTP Error: ${response.status}`);
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error('Failed to fetch requests');
      }
      
      const result = await response.json();
      
      if (result.success) {
        console.log(`✅ APPROVER [${user.subdepartment}]: Loaded ${result.data?.length || 0} requests`);
        
        // Check for forwarded requests
        const forwardedRequests = result.data?.filter(req => 
          req.status && req.status.startsWith('forwarded-to-')
        ) || [];
        
        console.log(`📤 Found ${forwardedRequests.length} forwarded requests:`);
        forwardedRequests.forEach((req, idx) => {
          console.log(`   ${idx + 1}. ${req.formName} - Status: ${req.status}, From: ${req.requesterSubdepartment}, Current: ${req.currentSubdepartment}`);
        });
        
        setRequests(result.data || []);
      } else {
        console.error('API Error:', result.message);
        showTempNotification(result.message || 'Failed to load requests', 'error');
        setRequests([]);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      showTempNotification('Cannot connect to server. Check if backend is running.', 'error');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, activeTab, showTempNotification]);

  // ✅ Check if approver can approve a specific request
  const canApproveRequest = (request) => {
    if (!request || !user) return false;
    
    if (user.role !== 'approver') return false;
    
    const isFromOwnSubdepartment = request.requesterSubdepartment === user.subdepartment;
    const isCurrentlyInSubdepartment = request.currentSubdepartment === user.subdepartment;
    const isForwardedToMe = request.status === `forwarded-to-${user.subdepartment.toLowerCase()}`;
    
    console.log(`Checking canApproveRequest for ${request._id}:`);
    console.log(`  - isFromOwnSubdepartment: ${isFromOwnSubdepartment} (${request.requesterSubdepartment} vs ${user.subdepartment})`);
    console.log(`  - isCurrentlyInSubdepartment: ${isCurrentlyInSubdepartment} (${request.currentSubdepartment} vs ${user.subdepartment})`);
    console.log(`  - isForwardedToMe: ${isForwardedToMe} (status: ${request.status})`);
    
    // Check if approver can take action based on status
    const canTakeAction = 
      request.status === 'pending' || 
      isForwardedToMe ||
      request.status === `under-${user.subdepartment.toLowerCase()}-review`;
    
    // For forwarded requests, they can take action if it's forwarded to them
    if (isForwardedToMe) {
      console.log(`  ✅ Can approve forwarded request`);
      return true;
    }
    
    const result = (isFromOwnSubdepartment || isCurrentlyInSubdepartment) && canTakeAction;
    console.log(`  Result: ${result}`);
    
    return result;
  };

  // ✅ Check if approver can view a request
  const canViewRequest = (request) => {
    if (!request || !user) return false;
    
    const isFromOwnSubdepartment = request.requesterSubdepartment === user.subdepartment;
    const isCurrentlyInSubdepartment = request.currentSubdepartment === user.subdepartment;
    const isForwardedToMe = request.status === `forwarded-to-${user.subdepartment.toLowerCase()}`;
    const isInMyApprovalHistory = request.approvalHistory?.some(entry => 
      entry.decidedBy?.subdepartment === user.subdepartment
    );
    
    console.log(`Checking canViewRequest for ${request._id}:`);
    console.log(`  - isFromOwnSubdepartment: ${isFromOwnSubdepartment}`);
    console.log(`  - isCurrentlyInSubdepartment: ${isCurrentlyInSubdepartment}`);
    console.log(`  - isForwardedToMe: ${isForwardedToMe}`);
    console.log(`  - isInMyApprovalHistory: ${isInMyApprovalHistory}`);
    console.log(`  Result: ${isFromOwnSubdepartment || isCurrentlyInSubdepartment || isForwardedToMe || isInMyApprovalHistory}`);
    
    return isFromOwnSubdepartment || isCurrentlyInSubdepartment || isForwardedToMe || isInMyApprovalHistory;
  };

  // ✅ Handle approve request
  const handleApprove = useCallback(async (requestId) => {
    if (!user || !user.subdepartment) {
      showTempNotification('Error: Approver information missing', 'error');
      return;
    }
    
    setLoading(true);
    try {
      console.log(`✅ APPROVER [${user.subdepartment}]: Attempting to approve request ${requestId}`);
      
      const request = requests.find(r => r._id === requestId);
      if (!request) {
        showTempNotification('Request not found', 'error');
        setLoading(false);
        return;
      }
      
      if (!canApproveRequest(request)) {
        showTempNotification(`You cannot approve this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
        setLoading(false);
        return;
      }
      
      // If it's a forwarded request, we need to activate it first
      if (request.status === `forwarded-to-${user.subdepartment.toLowerCase()}`) {
        console.log('Forwarded request detected, activating first...');
        await handleActivateRequest(requestId);
        setLoading(false);
        return;
      }
      
      // For pending requests, activate first
      if (request.status === 'pending') {
        console.log('Pending request detected, activating first...');
        await handleActivateRequest(requestId);
        setLoading(false);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'complete',
          comment: approvalComment || 'Approved by approver',
          decidedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            department: user.department,
            subdepartment: user.subdepartment
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to submit approval');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message || 'Request approved successfully', 'success');
        await fetchMyQueue();
        setApprovalComment('');
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to approve', 'error');
      }
    } catch (error) {
      console.error('Error approving:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, requests, user, approvalComment, fetchMyQueue, showTempNotification]);

  // ✅ Handle reject
  const handleReject = useCallback(async (requestId) => {
    if (!window.confirm('Are you sure you want to reject this request?')) return;
    
    if (!user || !user.subdepartment) {
      showTempNotification('Error: Approver information missing', 'error');
      return;
    }
    
    setLoading(true);
    try {
      console.log(`❌ APPROVER [${user.subdepartment}]: Attempting to reject request ${requestId}`);
      
      const request = requests.find(r => r._id === requestId);
      if (!request) {
        showTempNotification('Request not found', 'error');
        setLoading(false);
        return;
      }
      
      if (!canApproveRequest(request)) {
        showTempNotification(`You cannot reject this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
        setLoading(false);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject',
          comment: approvalComment || 'Request rejected by approver',
          decidedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            department: user.department,
            subdepartment: user.subdepartment
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to submit decision');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message, 'success');
        await fetchMyQueue();
        setApprovalComment('');
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to reject', 'error');
      }
    } catch (error) {
      console.error('Error rejecting:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, approvalComment, fetchMyQueue, showTempNotification]);

  // ✅ Handle return to requester - ADD THIS FUNCTION
  const handleReturnToRequester = useCallback(async (requestId) => {
    if (!window.confirm('Are you sure you want to return this request to the requester for changes?')) return;
    
    if (!user || !user.subdepartment) {
      showTempNotification('Error: Approver information missing', 'error');
      return;
    }
    
    setLoading(true);
    try {
      console.log(`↩️ APPROVER [${user.subdepartment}]: Returning request ${requestId} to requester`);
      
      const request = requests.find(r => r._id === requestId);
      if (!request) {
        showTempNotification('Request not found', 'error');
        setLoading(false);
        return;
      }
      
      if (!canApproveRequest(request)) {
        showTempNotification(`You cannot return this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
        setLoading(false);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'return',
          comment: approvalComment || 'Returned to requester for changes',
          decidedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            department: user.department,
            subdepartment: user.subdepartment
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to submit decision');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message, 'success');
        await fetchMyQueue();
        setApprovalComment('');
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to return request', 'error');
      }
    } catch (error) {
      console.error('Error returning request:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, approvalComment, fetchMyQueue, showTempNotification]);

  // ✅ Handle activate request - UPDATED FOR FORWARDED REQUESTS
  const handleActivateRequest = useCallback(async (requestId) => {
    setLoading(true);
    try {
      console.log(`🔓 APPROVER [${user.subdepartment}]: Activating request ${requestId}`);
      
      const request = requests.find(r => r._id === requestId);
      if (!request) {
        showTempNotification('Request not found', 'error');
        setLoading(false);
        return;
      }
      
      // Check if it's a forwarded request to this sub-department
      const isForwardedToMe = request.status === `forwarded-to-${user.subdepartment.toLowerCase()}`;
      
      console.log(`Activation check:`);
      console.log(`  - Request from: ${request.requesterSubdepartment}`);
      console.log(`  - Current subdepartment: ${request.currentSubdepartment}`);
      console.log(`  - Status: ${request.status}`);
      console.log(`  - isForwardedToMe: ${isForwardedToMe}`);
      console.log(`  - User subdepartment: ${user.subdepartment}`);
      
      // Check if approver can activate this request
      if (request.requesterSubdepartment !== user.subdepartment && !isForwardedToMe) {
        showTempNotification(`You cannot activate this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
        setLoading(false);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approver: {
            id: String(user.id),
            name: user.name,
            role: user.role,
            department: user.department,
            subdepartment: user.subdepartment
          }
        })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Activation failed: ${errorText}`);
        throw new Error(`Failed to activate request: ${errorText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message, 'success');
        await fetchMyQueue();
        
        // Fetch the updated request and open it in FormViewer
        try {
          const response = await fetch(`${API_BASE_URL}/requests/${requestId}`);
          if (!response.ok) throw new Error('Failed to fetch updated request');
          
          const data = await response.json();
          const updatedRequest = data.data;
          
          console.log('Updated request after activation:', updatedRequest);
          
          // Now open the form viewer with the updated request
          handleViewForm(updatedRequest, false);
        } catch (fetchError) {
          console.error('Error fetching updated request:', fetchError);
          // If we can't fetch the updated request, try to use the one from the activation response
          if (result.data) {
            handleViewForm(result.data, false);
          } else {
            showTempNotification('Request activated but could not load details', 'warning');
            handleBackFromCustomComponent();
          }
        }
      } else {
        showTempNotification(result.message || 'Failed to activate', 'error');
      }
    } catch (error) {
      console.error('Error activating request:', error);
      showTempNotification(`Activation failed: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, fetchMyQueue, showTempNotification]);

  // ✅ Handle forward request
  const handleForwardRequest = useCallback(async (requestId, targetDepartment, targetSubdepartment, comment = '') => {
    if (!user || !user.subdepartment) {
      showTempNotification('Error: Approver information missing', 'error');
      return;
    }
    
    if (!targetSubdepartment) {
      showTempNotification('Please select a sub-department to forward to', 'error');
      return;
    }
    
    if (targetSubdepartment === user.subdepartment) {
      showTempNotification('Cannot forward to your own sub-department', 'error');
      return;
    }
    
    setLoading(true);
    try {
      console.log(`📤 APPROVER [${user.subdepartment}]: Forwarding to ${targetSubdepartment}`);
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'forward',
          comment: comment,
          targetDepartment: targetDepartment,
          targetSubdepartment: targetSubdepartment,
          decidedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            department: user.department,
            subdepartment: user.subdepartment
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to forward request');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(`Request forwarded to ${targetSubdepartment}`, 'success');
        await fetchMyQueue();
        setShowForwardModal(false);
        setSelectedDepartment('');
        setSelectedSubdepartment('');
        setApprovalComment('');
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to forward', 'error');
      }
    } catch (error) {
      console.error('Error forwarding request:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, fetchMyQueue, showTempNotification]);

  // ✅ Get available sub-departments to forward to
  const getAvailableSubdepartments = () => {
    if (!user || !user.department || !departmentStructure[user.department]) {
      return [];
    }
    
    return departmentStructure[user.department].filter(subdept => 
      subdept !== 'HEAD' && subdept !== user.subdepartment
    );
  };

  // ✅ Get status badge
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'status-pending', label: 'Pending', emoji: '⏳' },
      'under-review': { class: 'status-in-review', label: 'Under Review', emoji: '🔍' },
      'under-subdepartment-review': { class: 'status-in-review', label: 'Under Review', emoji: '🔍' },
      completed: { class: 'status-completed', label: 'Completed', emoji: '✅' },
      rejected: { class: 'status-rejected', label: 'Rejected', emoji: '❌' },
      cancelled: { class: 'status-cancelled', label: 'Cancelled', emoji: '🚫' }
    };

    let config = statusConfig[status];
    
    if (status && status.startsWith('forwarded-to-')) {
      const target = status.replace('forwarded-to-', '').toUpperCase();
      config = { 
        class: 'status-forwarded', 
        label: `Forwarded to ${target}`, 
        emoji: '📤'
      };
    }
    
    config = config || { 
      class: 'status-default', 
      label: status || 'Unknown', 
      emoji: '📋'
    };
    
    return (
      <span className={`status-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  // ✅ Get priority badge
  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      urgent: { class: 'priority-urgent', label: 'Urgent', emoji: '🔴' },
      high: { class: 'priority-high', label: 'High', emoji: '🟠' },
      medium: { class: 'priority-medium', label: 'Medium', emoji: '🟡' },
      low: { class: 'priority-low', label: 'Low', emoji: '🟢' }
    };
    const config = priorityConfig[priority] || priorityConfig['medium'];
    return (
      <span className={`priority-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // ✅ Handle request action with permission check
  const handleRequestAction = (request, e) => {
    e.stopPropagation();
    
    // Check if approver can act on this request
    if (!canApproveRequest(request)) {
      showTempNotification(`You cannot act on this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
      return;
    }
    
    setSelectedRequest(request);
    
    // Check if it's a forwarded request
    const isForwardedToMe = request.status === `forwarded-to-${user.subdepartment.toLowerCase()}`;
    
    console.log(`handleRequestAction: ${request._id}, status: ${request.status}, isForwardedToMe: ${isForwardedToMe}`);
    
    // For pending or forwarded requests, activate first
    if (request.status === 'pending' || isForwardedToMe) {
      console.log('Calling handleActivateRequest...');
      handleActivateRequest(request._id);
    } else {
      // For requests already under review, open directly in FormViewer
      console.log('Calling handleViewForm directly...');
      handleViewForm(request, false);
    }
  };

  // ✅ Handle view form - UPDATED FOR FORWARDED REQUESTS
  const handleViewForm = (request, editable = false) => {
    console.log('handleViewForm called with request:', request);
    
    // Check if approver can view this request
    if (!canViewRequest(request)) {
      showTempNotification(`You cannot view this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
      return;
    }
    
    document.body.classList.add('form-full-page-mode');
    setSelectedRequest(request);
    
    const FormViewerWithActions = ({ formId, formData, user, readOnly, onBack }) => {
      const handleComplete = () => {
        if (canApproveRequest(request)) {
          handleApprove(request._id);
        } else {
          showTempNotification(`You cannot approve this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
        }
      };
      
      const handleRejectClick = () => {
        if (canApproveRequest(request)) {
          handleReject(request._id);
        } else {
          showTempNotification(`You cannot reject this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
        }
      };
      
      const handleReturnClick = () => {
        if (canApproveRequest(request)) {
          handleReturnToRequester(request._id);
        } else {
          showTempNotification(`You cannot return this request. It belongs to ${request.requesterSubdepartment} sub-department.`, 'error');
        }
      };
      
      const handleForward = () => {
        setShowForwardModal(true);
      };
      
      return (
        <div style={{ position: 'relative', width: '100%' }}>
          <FormViewer 
            formId={formId}
            formData={formData}
            user={user}
            readOnly={readOnly}
            onBack={onBack}
            editable={editable}
            requestId={request._id}
            requestStatus={request.status}
          />
          
          {/* Action buttons - Only show if approver can act on this request */}
          {!editable && canApproveRequest(request) && (
            <div className="form-action-container">
              <div className="action-buttons-row">
                {/* Show forward button when request is under review by this sub-department */}
                {request.status === `under-${user.subdepartment.toLowerCase()}-review` && (
                  <button
                    onClick={handleForward}
                    className="action-button btn-forward"
                  >
                    <span className="action-button-icon">📤</span>
                    <span>Forward</span>
                  </button>
                )}
                
                <button
                  onClick={handleComplete}
                  className="action-button btn-approve"
                >
                  <span className="action-button-icon">✅</span>
                  <span>Approve</span>
                </button>
                
                <button
                  onClick={handleRejectClick}
                  className="action-button btn-reject"
                >
                  <span className="action-button-icon">❌</span>
                  <span>Reject</span>
                </button>
                
                <button
                  onClick={handleReturnClick}
                  className="action-button btn-return"
                >
                  <span className="action-button-icon">↩️</span>
                  <span>Return</span>
                </button>
              </div>
            </div>
          )}
        </div>
      );
    };
    
    setSelectedComponent({
      component: FormViewerWithActions,
      config: {
        formId: request.formId || request.formType,
        formData: request.formData || {},
        user: user,
        readOnly: !editable,
        onBack: handleBackFromCustomComponent
      },
      user: user
    });
  };

  // ✅ Handle back from custom component
  const handleBackFromCustomComponent = () => {
    setSelectedComponent(null);
    document.body.classList.remove('form-full-page-mode');
    fetchMyQueue();
  };

  // Load requests on component mount and tab change
  useEffect(() => {
    if (user && user.role === 'approver') {
      console.log('useEffect: Fetching requests for user:', user);
      fetchMyQueue();
    }
  }, [activeTab, fetchMyQueue, user]);

  // ✅ Filter requests based on active tab
  const getFilteredRequests = () => {
    if (!requests.length) return [];
    
    return requests.filter(request => {
      if (!canViewRequest(request)) return false;
      
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          request._id?.toLowerCase().includes(term) ||
          request.formName?.toLowerCase().includes(term) ||
          request.requesterName?.toLowerCase().includes(term) ||
          request.formType?.toLowerCase().includes(term)
        );
      }
      
      return true;
    });
  };

  // ✅ Render main content
  const renderContent = () => {
    const filteredRequests = getFilteredRequests();
    
    // Debug: Log all requests and their status
    console.log('All requests:', requests.map(r => ({ 
      id: r._id, 
      name: r.formName, 
      status: r.status, 
      from: r.requesterSubdepartment,
      current: r.currentSubdepartment
    })));
    
    switch(activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <h2>📊 Approver Dashboard - {user.subdepartment}</h2>
            <p className="subtitle">
              Welcome back, {user.name}! You can view/approve requests from {user.subdepartment} sub-department
            </p>
            
            <div className="stats-grid">
              <div className="insa-card stat-card total">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <h3>Total Requests</h3>
                  <p className="stat-number">{requests.length}</p>
                </div>
              </div>
              
              <div className="insa-card stat-card pending">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <h3>Pending/Forwarded</h3>
                  <p className="stat-number">
                    {requests.filter(r => r.status === 'pending' || r.status.startsWith('forwarded-to-')).length}
                  </p>
                </div>
              </div>
              
              <div className="insa-card stat-card in-review">
                <div className="stat-icon">🔍</div>
                <div className="stat-content">
                  <h3>Under Review</h3>
                  <p className="stat-number">
                    {requests.filter(r => r.status.includes('under-')).length}
                  </p>
                </div>
              </div>
              
              <div className="insa-card stat-card completed">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <h3>Completed</h3>
                  <p className="stat-number">
                    {requests.filter(r => r.status === 'completed').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="insa-card">
              <h3>📋 Recent Requests</h3>
              {loading ? (
                <p>Loading...</p>
              ) : filteredRequests.length === 0 ? (
                <p>No requests found.</p>
              ) : (
                <div className="requests-list">
                  {filteredRequests.slice(0, 5).map(request => (
                    <div key={request._id} className="request-card">
                      <div className="request-header">
                        <span className="request-title">{request.formName}</span>
                        <span className="request-id">#{request._id?.substr(-6)}</span>
                      </div>
                      <div className="request-details">
                        <span className="requester">{request.requesterName}</span>
                        <span className="status">{getStatusBadge(request.status)}</span>
                        <span className="priority">{getPriorityBadge(request.priority)}</span>
                        <span className="date">{formatDate(request.createdAt)}</span>
                      </div>
                      {canApproveRequest(request) && (
                        <button 
                          className="btn-action"
                          onClick={(e) => handleRequestAction(request, e)}
                        >
                          {request.status === 'pending' || request.status.startsWith('forwarded-to-') ? 'Take Action' : 'View Details'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'pending-approval':
        // Filter for pending OR forwarded requests
        const pendingRequests = requests.filter(request => 
          (request.status === 'pending' && 
           request.requesterSubdepartment === user.subdepartment) ||
          request.status === `forwarded-to-${user.subdepartment.toLowerCase()}`
        );
        
        console.log(`Pending requests count: ${pendingRequests.length}`);
        console.log('Pending requests:', pendingRequests.map(r => ({ 
          id: r._id, 
          name: r.formName, 
          status: r.status 
        })));
        
        return (
          <div className="dashboard-content">
            <h2>⏳ Pending Approval - {user.subdepartment}</h2>
            <p className="subtitle">
              Requests from {user.subdepartment} sub-department AND forwarded requests awaiting your review
            </p>
            
            <div className="insa-card">
              {loading ? (
                <p>Loading...</p>
              ) : pendingRequests.length === 0 ? (
                <p>No pending or forwarded requests for {user.subdepartment} sub-department.</p>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Request</th>
                        <th>Requester / From</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>Priority</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingRequests.map(request => (
                        <tr key={request._id}>
                          <td>
                            <strong>{request.formName}</strong><br/>
                            <small>ID: #{request._id?.substr(-6)}</small>
                          </td>
                          <td>
                            {request.requesterName}<br/>
                            <small>From: {request.requesterSubdepartment}</small>
                          </td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>{formatDate(request.createdAt)}</td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>
                            <button 
                              className="btn-action"
                              onClick={(e) => handleRequestAction(request, e)}
                            >
                              {request.status === 'pending' ? 'Start Review' : 'Take Over'}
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

      case 'all-requests':
        return (
          <div className="dashboard-content">
            <h2>📋 All Requests - {user.subdepartment}</h2>
            <p className="subtitle">
              All requests from {user.subdepartment} sub-department
            </p>
            
            <div className="insa-card">
              {loading ? (
                <p>Loading...</p>
              ) : filteredRequests.length === 0 ? (
                <p>No requests found.</p>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Request</th>
                        <th>Requester</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Submitted</th>
                        <th>Last Updated</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRequests.map(request => (
                        <tr key={request._id}>
                          <td>
                            <strong>{request.formName}</strong><br/>
                            <small>ID: #{request._id?.substr(-6)}</small>
                          </td>
                          <td>{request.requesterName}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{formatDate(request.createdAt)}</td>
                          <td>{formatDate(request.updatedAt)}</td>
                          <td>
                            {canApproveRequest(request) ? (
                              <button 
                                className="btn-action"
                                onClick={(e) => handleRequestAction(request, e)}
                              >
                                {request.status === 'pending' || request.status.startsWith('forwarded-to-') ? 'Start Review' : 'View'}
                              </button>
                            ) : (
                              <button 
                                className="btn-view"
                                onClick={(e) => handleViewForm(request, false)}
                              >
                                View Only
                              </button>
                            )}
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

      default:
        return (
          <div className="dashboard-content">
            <h2>Approver Dashboard - {user.subdepartment}</h2>
            <p>Welcome, {user.name}!</p>
          </div>
        );
    }
  };

  // If a custom component is selected (FormViewer), render it as FULL PAGE
  if (selectedComponent) {
    document.body.classList.add('form-full-page-mode');
    
    const CustomComponent = selectedComponent.component;
    return (
      <div className="form-full-page-container">
        <CustomComponent 
          {...selectedComponent.config}
          user={selectedComponent.user}
          onBack={() => {
            document.body.classList.remove('form-full-page-mode');
            handleBackFromCustomComponent();
          }}
        />
        
        {/* Forward Modal */}
        {showForwardModal && selectedRequest && (
          <div className="modal-overlay" onClick={() => setShowForwardModal(false)}>
            <div className="modal-content forward-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>📤 Forward Request</h2>
                <button 
                  className="modal-close"
                  onClick={() => setShowForwardModal(false)}
                >
                  ×
                </button>
              </div>
              
              <div className="modal-body">
                <div className="forward-instructions">
                  <p>Select a sub-department to forward this request to:</p>
                  <p className="request-info">
                    Request: <strong>{selectedRequest.formName}</strong><br />
                    From: <strong>{selectedRequest.requesterSubdepartment}</strong>
                  </p>
                </div>
                
                <div className="subdepartment-selection">
                  {getAvailableSubdepartments().map(subdept => (
                    <div 
                      key={subdept}
                      className={`subdepartment-option ${selectedSubdepartment === subdept ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedSubdepartment(subdept);
                        setSelectedDepartment(user.department);
                      }}
                    >
                      <div className="subdepartment-icon">
                        {subdept === 'HEAD' ? '👑' : '🏢'}
                      </div>
                      <div className="subdepartment-info">
                        <h4>{subdept} Sub-department</h4>
                        <p>Within {user.department} Department</p>
                      </div>
                      {selectedSubdepartment === subdept && (
                        <div className="selected-check">✓</div>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="forward-comment-section">
                  <label htmlFor="forwardComment">Add a comment (optional):</label>
                  <textarea
                    id="forwardComment"
                    value={approvalComment}
                    onChange={(e) => setApprovalComment(e.target.value)}
                    placeholder="Add any comments or instructions..."
                    rows="3"
                  />
                </div>
                
                <div className="forward-action-buttons">
                  <button 
                    className="btn-cancel"
                    onClick={() => {
                      setShowForwardModal(false);
                      setSelectedSubdepartment('');
                      setApprovalComment('');
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn-forward"
                    onClick={() => {
                      if (!selectedSubdepartment) {
                        showTempNotification('Please select a sub-department to forward to', 'error');
                        return;
                      }
                      handleForwardRequest(selectedRequest._id, user.department, selectedSubdepartment, approvalComment);
                    }}
                    disabled={loading || !selectedSubdepartment}
                  >
                    {loading ? '🔄 Forwarding...' : '📤 Forward Request'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="approver-dashboard">
      {showNotification && notificationMessage && (
        <div className={`notification ${notificationMessage.type}`}>
          {notificationMessage.text}
        </div>
      )}
      
      {renderContent()}
      
      {showForwardModal && selectedRequest && (
        <div className="modal-overlay" onClick={() => setShowForwardModal(false)}>
          <div className="modal-content forward-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📤 Forward Request</h2>
              <button 
                className="modal-close"
                onClick={() => setShowForwardModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="forward-instructions">
                <p>Select a sub-department to forward this request to:</p>
                <p className="request-info">
                  Request: <strong>{selectedRequest.formName}</strong><br />
                  From: <strong>{selectedRequest.requesterSubdepartment}</strong>
                </p>
              </div>
              
              <div className="subdepartment-selection">
                {getAvailableSubdepartments().map(subdept => (
                  <div 
                    key={subdept}
                    className={`subdepartment-option ${selectedSubdepartment === subdept ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedSubdepartment(subdept);
                      setSelectedDepartment(user.department);
                    }}
                  >
                    <div className="subdepartment-icon">
                      {subdept === 'HEAD' ? '👑' : '🏢'}
                    </div>
                    <div className="subdepartment-info">
                      <h4>{subdept} Sub-department</h4>
                      <p>Within {user.department} Department</p>
                    </div>
                    {selectedSubdepartment === subdept && (
                      <div className="selected-check">✓</div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="forward-comment-section">
                <label htmlFor="forwardComment">Add a comment (optional):</label>
                <textarea
                  id="forwardComment"
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  placeholder="Add any comments or instructions..."
                  rows="3"
                />
              </div>
              
              <div className="forward-action-buttons">
                <button 
                  className="btn-cancel"
                  onClick={() => {
                    setShowForwardModal(false);
                    setSelectedSubdepartment('');
                    setApprovalComment('');
                  }}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  className="btn-forward"
                  onClick={() => {
                    if (!selectedSubdepartment) {
                      showTempNotification('Please select a sub-department to forward to', 'error');
                      return;
                    }
                    handleForwardRequest(selectedRequest._id, user.department, selectedSubdepartment, approvalComment);
                  }}
                  disabled={loading || !selectedSubdepartment}
                >
                  {loading ? '🔄 Forwarding...' : '📤 Forward Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApproverDashboard;
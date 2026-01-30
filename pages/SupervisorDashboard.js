import React, { useState, useEffect } from 'react';
import './SupervisorDashboard.css';

const SupervisorDashboard = ({ user, activeTab, sidebarItems, onLogout, onSwitchUser }) => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamRequests, setTeamRequests] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [teamStats, setTeamStats] = useState({
    totalMembers: 0,
    activeRequests: 0,
    pendingApprovals: 0,
    completedThisWeek: 0,
    performanceScore: 0
  });

  // Mock team members data
  useEffect(() => {
    const mockTeamMembers = [
      { id: 1, name: 'Hannah', role: 'Requester', department: 'IT', status: 'active', performance: 95, currentRequests: 3 },
      { id: 2, name: 'Daniel', role: 'Requester', department: 'IT', status: 'active', performance: 88, currentRequests: 2 },
      { id: 3, name: 'Sophia', role: 'Requester', department: 'IT', status: 'on-leave', performance: 92, currentRequests: 0 },
      { id: 4, name: 'James', role: 'Requester', department: 'IT', status: 'active', performance: 78, currentRequests: 4 },
      { id: 5, name: 'Emma', role: 'Requester', department: 'IT', status: 'active', performance: 96, currentRequests: 1 },
      { id: 6, name: 'Liam', role: 'Approver', department: 'IT', status: 'active', performance: 90, currentRequests: 5 },
      { id: 7, name: 'Olivia', role: 'Requester', department: 'IT', status: 'inactive', performance: 85, currentRequests: 0 },
      { id: 8, name: 'Noah', role: 'Requester', department: 'IT', status: 'active', performance: 91, currentRequests: 2 }
    ];
    
    const mockTeamRequests = [
      { id: 1, title: 'Software License Renewal', requester: 'Hannah', status: 'pending', priority: 'high', date: '2024-01-15' },
      { id: 2, title: 'Hardware Upgrade', requester: 'Daniel', status: 'in-progress', priority: 'medium', date: '2024-01-14' },
      { id: 3, title: 'Training Request', requester: 'James', status: 'approved', priority: 'low', date: '2024-01-13' },
      { id: 4, title: 'Access Permission', requester: 'Emma', status: 'rejected', priority: 'high', date: '2024-01-12' },
      { id: 5, title: 'System Maintenance', requester: 'Noah', status: 'pending', priority: 'urgent', date: '2024-01-11' }
    ];
    
    const mockPendingApprovals = [
      { id: 1, title: 'Annual Budget Approval', requester: 'Hannah', department: 'IT', submitted: '2 hours ago' },
      { id: 2, title: 'Team Building Event', requester: 'Daniel', department: 'IT', submitted: '1 day ago' },
      { id: 3, title: 'New Hire Equipment', requester: 'Emma', department: 'IT', submitted: '3 days ago' }
    ];
    
    setTeamMembers(mockTeamMembers);
    setTeamRequests(mockTeamRequests);
    setPendingApprovals(mockPendingApprovals);
    
    // Calculate team stats
    const stats = {
      totalMembers: mockTeamMembers.length,
      activeRequests: mockTeamRequests.filter(req => req.status === 'pending' || req.status === 'in-progress').length,
      pendingApprovals: mockPendingApprovals.length,
      completedThisWeek: mockTeamRequests.filter(req => req.status === 'approved').length,
      performanceScore: Math.round(mockTeamMembers.reduce((acc, member) => acc + member.performance, 0) / mockTeamMembers.length)
    };
    
    setTeamStats(stats);
  }, []);

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <h2>👨‍💼 Supervisor Dashboard - {user.department}</h2>
            <p className="welcome-message">Welcome back, {user.name}! Here's your team overview.</p>
            
            {/* Team Stats Overview */}
            <div className="stats-grid">
              <div className="insa-card stat-card">
                <h3>Team Size</h3>
                <p className="stat-number">{teamStats.totalMembers}</p>
                <div className="stat-detail">
                  <span className="active-count">{teamMembers.filter(m => m.status === 'active').length} active</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Active Requests</h3>
                <p className="stat-number">{teamStats.activeRequests}</p>
                <div className="stat-detail">
                  <span className="pending-count">{teamRequests.filter(r => r.status === 'pending').length} pending</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Pending Approvals</h3>
                <p className="stat-number">{teamStats.pendingApprovals}</p>
                <div className="stat-detail">
                  <span className="urgent-count">{pendingApprovals.length} waiting</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Team Performance</h3>
                <p className="stat-number">{teamStats.performanceScore}%</p>
                <div className="stat-detail">
                  <span className="score-indicator">
                    {teamStats.performanceScore >= 90 ? 'Excellent' : 
                     teamStats.performanceScore >= 80 ? 'Good' : 
                     teamStats.performanceScore >= 70 ? 'Average' : 'Needs Improvement'}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Team Members Table */}
            <div className="insa-card">
              <h3>👥 My Team Members</h3>
              <div className="team-members-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Performance</th>
                      <th>Current Requests</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamMembers.map(member => (
                      <tr key={member.id}>
                        <td>
                          <div className="member-info">
                            <div className="member-avatar">{member.name.charAt(0)}</div>
                            <div className="member-details">
                              <div className="member-name">{member.name}</div>
                              <div className="member-dept">{member.department}</div>
                            </div>
                          </div>
                        </td>
                        <td>{member.role}</td>
                        <td>
                          <span className={`status-badge ${member.status}`}>
                            {member.status === 'active' ? '🟢 Active' : 
                             member.status === 'on-leave' ? '🏖️ On Leave' : 
                             '⚫ Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="performance-bar">
                            <div 
                              className="performance-fill"
                              style={{ width: `${member.performance}%` }}
                            ></div>
                            <span className="performance-text">{member.performance}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`request-count ${member.currentRequests > 3 ? 'high' : member.currentRequests > 0 ? 'medium' : 'low'}`}>
                            {member.currentRequests} requests
                          </span>
                        </td>
                        <td>
                          <button className="btn-sm primary">View Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Recent Team Requests */}
            <div className="insa-card">
              <h3>📄 Recent Team Requests</h3>
              <div className="team-requests-list">
                {teamRequests.map(request => (
                  <div key={request.id} className="team-request-item">
                    <div className="request-info">
                      <div className="request-title">{request.title}</div>
                      <div className="request-details">
                        <span className="requester">👤 {request.requester}</span>
                        <span className="date">📅 {request.date}</span>
                        <span className={`priority ${request.priority}`}>
                          {request.priority === 'urgent' ? '🚨 Urgent' : 
                           request.priority === 'high' ? '⚠️ High' : 
                           request.priority === 'medium' ? '📌 Medium' : '📋 Low'}
                        </span>
                      </div>
                    </div>
                    <div className="request-status">
                      <span className={`status ${request.status}`}>
                        {request.status === 'pending' ? '⏳ Pending' : 
                         request.status === 'in-progress' ? '🔄 In Progress' : 
                         request.status === 'approved' ? '✅ Approved' : '❌ Rejected'}
                      </span>
                      <button className="btn-sm secondary">Review</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'my-team':
        return (
          <div className="dashboard-content">
            <h2>👥 My Team Management</h2>
            <p>Manage your team members, assign tasks, and track performance.</p>
            
            <div className="insa-card">
              <div className="team-management-actions">
                <button className="insa-btn primary">➕ Add Team Member</button>
                <button className="insa-btn secondary">📊 Performance Report</button>
                <button className="insa-btn secondary">📅 Schedule Review</button>
              </div>
              
              <div className="team-stats-grid">
                <div className="team-stat">
                  <div className="stat-icon">👥</div>
                  <div className="stat-content">
                    <div className="stat-number">{teamStats.totalMembers}</div>
                    <div className="stat-label">Total Team Members</div>
                  </div>
                </div>
                <div className="team-stat">
                  <div className="stat-icon">✅</div>
                  <div className="stat-content">
                    <div className="stat-number">{teamStats.completedThisWeek}</div>
                    <div className="stat-label">Completed This Week</div>
                  </div>
                </div>
                <div className="team-stat">
                  <div className="stat-icon">📈</div>
                  <div className="stat-content">
                    <div className="stat-number">{teamStats.performanceScore}%</div>
                    <div className="stat-label">Average Performance</div>
                  </div>
                </div>
                <div className="team-stat">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-content">
                    <div className="stat-number">92%</div>
                    <div className="stat-label">On-time Completion</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Team Calendar */}
            <div className="insa-card">
              <h3>📅 Team Calendar & Availability</h3>
              <div className="team-calendar">
                <p>Calendar integration would appear here</p>
                <div className="availability-list">
                  {teamMembers.filter(m => m.status === 'on-leave').map(member => (
                    <div key={member.id} className="availability-item">
                      <span className="member-name">{member.name}</span>
                      <span className="availability-status">🏖️ On Leave</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'team-requests':
        return (
          <div className="dashboard-content">
            <h2>📄 Team Requests Overview</h2>
            <p>Monitor all requests from your team members.</p>
            
            <div className="insa-card">
              <div className="request-filters">
                <select className="filter-select">
                  <option>All Status</option>
                  <option>Pending</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                </select>
                <select className="filter-select">
                  <option>All Priority</option>
                  <option>Urgent</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
                <button className="insa-btn primary">Export Report</button>
              </div>
              
              <div className="requests-table">
                <table>
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Title</th>
                      <th>Requester</th>
                      <th>Date</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamRequests.map(request => (
                      <tr key={request.id}>
                        <td>REQ-{request.id.toString().padStart(3, '0')}</td>
                        <td>{request.title}</td>
                        <td>{request.requester}</td>
                        <td>{request.date}</td>
                        <td>
                          <span className={`priority-badge ${request.priority}`}>
                            {request.priority}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${request.status}`}>
                            {request.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn-sm primary">View</button>
                            <button className="btn-sm secondary">Approve</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      
      case 'approvals':
        return (
          <div className="dashboard-content">
            <h2>✅ Pending Approvals</h2>
            <p>Review and approve requests from your team.</p>
            
            {pendingApprovals.length === 0 ? (
              <div className="insa-card empty-state">
                <div className="empty-icon">✅</div>
                <h3>No Pending Approvals</h3>
                <p>All requests have been processed.</p>
              </div>
            ) : (
              <div className="approvals-grid">
                {pendingApprovals.map(approval => (
                  <div key={approval.id} className="insa-card approval-card">
                    <div className="approval-header">
                      <h3>{approval.title}</h3>
                      <span className="submission-time">{approval.submitted}</span>
                    </div>
                    <div className="approval-details">
                      <p><strong>Requester:</strong> {approval.requester}</p>
                      <p><strong>Department:</strong> {approval.department}</p>
                      <p><strong>Type:</strong> Budget Request</p>
                    </div>
                    <div className="approval-actions">
                      <button className="insa-btn success">✅ Approve</button>
                      <button className="insa-btn danger">❌ Reject</button>
                      <button className="insa-btn secondary">📄 View Details</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      
      default:
        return (
          <div className="dashboard-content">
            <h2>Supervisor Portal</h2>
            <div className="insa-card">
              <p>Select an option from the sidebar to manage your team and workflows.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="supervisor-dashboard">
      {renderContent()}
    </div>
  );
};

export default SupervisorDashboard;
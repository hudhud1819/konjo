import React, { useState, useEffect } from 'react';
import './HeadDashboard.css';

const HeadDashboard = ({ user, activeTab, sidebarItems, onLogout, onSwitchUser }) => {
  const [departmentData, setDepartmentData] = useState({
    totalEmployees: 0,
    activeProjects: 0,
    budgetUtilization: 0,
    pendingDecisions: 0
  });
  
  const [departmentRequests, setDepartmentRequests] = useState([]);
  const [teamManagers, setTeamManagers] = useState([]);
  const [departmentStats, setDepartmentStats] = useState({
    monthlyRequests: 0,
    approvalRate: 0,
    averageResponseTime: 0,
    budgetStatus: 'On Track'
  });

  useEffect(() => {
    // Mock department data
    const mockDepartmentRequests = [
      { id: 1, title: 'Annual Budget Approval', department: 'IT', requester: 'Supervisor', status: 'pending', amount: '$250,000', date: '2024-01-15' },
      { id: 2, title: 'New Hiring Request', department: 'IT', requester: 'HR Manager', status: 'approved', amount: '$120,000', date: '2024-01-14' },
      { id: 3, title: 'Infrastructure Upgrade', department: 'IT', requester: 'Tech Lead', status: 'in-review', amount: '$500,000', date: '2024-01-13' },
      { id: 4, title: 'Training Program', department: 'IT', requester: 'Training Manager', status: 'rejected', amount: '$75,000', date: '2024-01-12' },
      { id: 5, title: 'Software Licensing', department: 'IT', requester: 'Procurement', status: 'pending', amount: '$180,000', date: '2024-01-11' }
    ];
    
    const mockTeamManagers = [
      { id: 1, name: 'John', role: 'IT Supervisor', teamSize: 8, performance: 92, status: 'active' },
      { id: 2, name: 'Sarah', role: 'QA Supervisor', teamSize: 6, performance: 88, status: 'active' },
      { id: 3, name: 'David', role: 'Maintenance Supervisor', teamSize: 10, performance: 95, status: 'active' },
      { id: 4, name: 'Lisa', role: 'HR Supervisor', teamSize: 5, performance: 90, status: 'on-leave' }
    ];
    
    const mockDepartmentData = {
      totalEmployees: user.departmentSize || 45,
      activeProjects: 12,
      budgetUtilization: 78,
      pendingDecisions: 8
    };
    
    const mockDepartmentStats = {
      monthlyRequests: 45,
      approvalRate: 85,
      averageResponseTime: 2.5,
      budgetStatus: 'On Track'
    };
    
    setDepartmentData(mockDepartmentData);
    setDepartmentRequests(mockDepartmentRequests);
    setTeamManagers(mockTeamManagers);
    setDepartmentStats(mockDepartmentStats);
  }, [user]);

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <h2>🎖️ Department Head Dashboard - {user.department}</h2>
            <p className="welcome-message">Welcome, {user.name}! Here's your department overview.</p>
            
            {/* Department Stats Overview */}
            <div className="stats-grid">
              <div className="insa-card stat-card">
                <h3>Total Employees</h3>
                <p className="stat-number">{departmentData.totalEmployees}</p>
                <div className="stat-detail">
                  <span className="stat-trend">↑ 5% from last month</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Active Projects</h3>
                <p className="stat-number">{departmentData.activeProjects}</p>
                <div className="stat-detail">
                  <span className="stat-trend">3 in progress</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Budget Utilization</h3>
                <p className="stat-number">{departmentData.budgetUtilization}%</p>
                <div className="stat-detail">
                  <div className="budget-bar">
                    <div 
                      className="budget-fill"
                      style={{ width: `${departmentData.budgetUtilization}%` }}
                    ></div>
                  </div>
                  <span className="budget-status">{departmentData.budgetUtilization < 80 ? 'Under Budget' : 'On Track'}</span>
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Pending Decisions</h3>
                <p className="stat-number">{departmentData.pendingDecisions}</p>
                <div className="stat-detail">
                  <span className="urgent-count">{departmentRequests.filter(r => r.status === 'pending').length} urgent</span>
                </div>
              </div>
            </div>
            
            {/* Department Performance */}
            <div className="insa-card">
              <h3>📊 Department Performance Metrics</h3>
              <div className="performance-metrics">
                <div className="metric">
                  <div className="metric-label">Monthly Requests</div>
                  <div className="metric-value">{departmentStats.monthlyRequests}</div>
                  <div className="metric-trend positive">↑ 12%</div>
                </div>
                <div className="metric">
                  <div className="metric-label">Approval Rate</div>
                  <div className="metric-value">{departmentStats.approvalRate}%</div>
                  <div className="metric-trend positive">↑ 3%</div>
                </div>
                <div className="metric">
                  <div className="metric-label">Avg Response Time</div>
                  <div className="metric-value">{departmentStats.averageResponseTime} days</div>
                  <div className="metric-trend negative">↑ 0.5 days</div>
                </div>
                <div className="metric">
                  <div className="metric-label">Budget Status</div>
                  <div className="metric-value">{departmentStats.budgetStatus}</div>
                  <div className="metric-trend neutral">→ Stable</div>
                </div>
              </div>
            </div>
            
            {/* Team Managers Overview */}
            <div className="insa-card">
              <h3>👥 Team Managers</h3>
              <div className="managers-grid">
                {teamManagers.map(manager => (
                  <div key={manager.id} className="manager-card">
                    <div className="manager-header">
                      <div className="manager-avatar">{manager.name.charAt(0)}</div>
                      <div className="manager-info">
                        <h4>{manager.name}</h4>
                        <p className="manager-role">{manager.role}</p>
                      </div>
                      <span className={`status-badge ${manager.status}`}>
                        {manager.status === 'active' ? '🟢 Active' : '🏖️ On Leave'}
                      </span>
                    </div>
                    <div className="manager-stats">
                      <div className="manager-stat">
                        <div className="stat-label">Team Size</div>
                        <div className="stat-value">{manager.teamSize}</div>
                      </div>
                      <div className="manager-stat">
                        <div className="stat-label">Performance</div>
                        <div className="stat-value">{manager.performance}%</div>
                      </div>
                    </div>
                    <div className="manager-actions">
                      <button className="btn-sm primary">View Team</button>
                      <button className="btn-sm secondary">Message</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'department-requests':
        return (
          <div className="dashboard-content">
            <h2>📄 Department Requests</h2>
            <p>Review and process department-level requests.</p>
            
            <div className="insa-card">
              <div className="request-filters">
                <select className="filter-select">
                  <option>All Status</option>
                  <option>Pending</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                  <option>In Review</option>
                </select>
                <select className="filter-select">
                  <option>All Departments</option>
                  <option>IT</option>
                  <option>QA</option>
                  <option>Maintenance</option>
                  <option>HR</option>
                </select>
                <button className="insa-btn primary">New Strategic Request</button>
              </div>
              
              <div className="department-requests-table">
                <table>
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Title</th>
                      <th>Department</th>
                      <th>Requester</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentRequests.map(request => (
                      <tr key={request.id}>
                        <td>DEPT-{request.id.toString().padStart(3, '0')}</td>
                        <td>{request.title}</td>
                        <td>{request.department}</td>
                        <td>{request.requester}</td>
                        <td>{request.amount}</td>
                        <td>{request.date}</td>
                        <td>
                          <span className={`status-badge ${request.status}`}>
                            {request.status === 'pending' ? '⏳ Pending' : 
                             request.status === 'approved' ? '✅ Approved' : 
                             request.status === 'rejected' ? '❌ Rejected' : 
                             '🔍 In Review'}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn-sm primary">Review</button>
                            <button className="btn-sm secondary">Comment</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Budget Summary */}
            <div className="insa-card">
              <h3>💰 Department Budget Summary</h3>
              <div className="budget-summary">
                <div className="budget-item">
                  <div className="budget-label">Annual Budget</div>
                  <div className="budget-amount">$5,000,000</div>
                  <div className="budget-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: '78%' }}></div>
                    </div>
                    <div className="budget-used">78% used</div>
                  </div>
                </div>
                <div className="budget-item">
                  <div className="budget-label">Q1 Allocation</div>
                  <div className="budget-amount">$1,250,000</div>
                  <div className="budget-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: '85%' }}></div>
                    </div>
                    <div className="budget-used">85% used</div>
                  </div>
                </div>
                <div className="budget-item">
                  <div className="budget-label">Available Funds</div>
                  <div className="budget-amount available">$1,100,000</div>
                  <div className="budget-progress">
                    <div className="budget-remaining">4 months remaining</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'approvals':
        return (
          <div className="dashboard-content">
            <h2>✅ Strategic Approvals</h2>
            <p>Make high-level decisions for department operations.</p>
            
            <div className="insa-card">
              <h3>Pending Strategic Decisions</h3>
              {departmentRequests.filter(req => req.status === 'pending').length === 0 ? (
                <div className="empty-approvals">
                  <div className="empty-icon">✅</div>
                  <h4>No pending strategic decisions</h4>
                  <p>All high-level approvals have been processed.</p>
                </div>
              ) : (
                <div className="strategic-approvals">
                  {departmentRequests.filter(req => req.status === 'pending').map(request => (
                    <div key={request.id} className="strategic-approval-card">
                      <div className="approval-header">
                        <h4>{request.title}</h4>
                        <span className="approval-amount">{request.amount}</span>
                      </div>
                      <div className="approval-details">
                        <p><strong>Department:</strong> {request.department}</p>
                        <p><strong>Requester:</strong> {request.requester}</p>
                        <p><strong>Submitted:</strong> {request.date}</p>
                        <p><strong>Impact:</strong> Affects 45 employees, 3 teams</p>
                      </div>
                      <div className="approval-recommendations">
                        <div className="recommendation">
                          <span className="recommender">Finance Dept:</span>
                          <span className="recommendation-text positive">✅ Recommended for approval</span>
                        </div>
                        <div className="recommendation">
                          <span className="recommender">Legal Dept:</span>
                          <span className="recommendation-text neutral">⚠️ Review compliance</span>
                        </div>
                      </div>
                      <div className="approval-actions">
                        <button className="insa-btn success large">✅ Approve</button>
                        <button className="insa-btn danger large">❌ Reject</button>
                        <button className="insa-btn secondary large">📋 Request More Info</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Approval History */}
            <div className="insa-card">
              <h3>📋 Recent Approval History</h3>
              <div className="approval-history">
                {departmentRequests.filter(req => req.status !== 'pending').slice(0, 5).map(request => (
                  <div key={request.id} className="history-item">
                    <div className="history-title">{request.title}</div>
                    <div className="history-details">
                      <span className={`history-status ${request.status}`}>
                        {request.status === 'approved' ? 'Approved' : request.status === 'rejected' ? 'Rejected' : 'In Review'}
                      </span>
                      <span className="history-date">{request.date}</span>
                      <span className="history-amount">{request.amount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'team-management':
        return (
          <div className="dashboard-content">
            <h2>👥 Team & Department Management</h2>
            <p>Manage department structure, roles, and team assignments.</p>
            
            <div className="insa-card">
              <div className="management-actions">
                <button className="insa-btn primary">➕ Add New Position</button>
                <button className="insa-btn secondary">🔄 Restructure Teams</button>
                <button className="insa-btn secondary">📊 Capacity Planning</button>
              </div>
              
              <div className="department-structure">
                <h3>Department Structure</h3>
                <div className="org-chart">
                  <div className="org-level">
                    <div className="org-node head-node">
                      <div className="node-title">Department Head</div>
                      <div className="node-name">{user.name}</div>
                      <div className="node-role">{user.role}</div>
                    </div>
                  </div>
                  
                  <div className="org-connector"></div>
                  
                  <div className="org-level">
                    <div className="org-row">
                      {teamManagers.map(manager => (
                        <div key={manager.id} className="org-node manager-node">
                          <div className="node-title">{manager.role}</div>
                          <div className="node-name">{manager.name}</div>
                          <div className="node-team">{manager.teamSize} members</div>
                          <div className="node-performance">{manager.performance}% perf</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Department Goals */}
            <div className="insa-card">
              <h3>🎯 Department Goals & OKRs</h3>
              <div className="goals-list">
                <div className="goal-item">
                  <div className="goal-header">
                    <h4>Q1 Revenue Target</h4>
                    <span className="goal-progress">75%</span>
                  </div>
                  <div className="goal-progress-bar">
                    <div className="progress-fill" style={{ width: '75%' }}></div>
                  </div>
                  <div className="goal-details">Target: $2.5M | Current: $1.87M</div>
                </div>
                <div className="goal-item">
                  <div className="goal-header">
                    <h4>Employee Satisfaction</h4>
                    <span className="goal-progress">88%</span>
                  </div>
                  <div className="goal-progress-bar">
                    <div className="progress-fill" style={{ width: '88%' }}></div>
                  </div>
                  <div className="goal-details">Target: 90% | Current: 88%</div>
                </div>
                <div className="goal-item">
                  <div className="goal-header">
                    <h4>Project Completion</h4>
                    <span className="goal-progress">92%</span>
                  </div>
                  <div className="goal-progress-bar">
                    <div className="progress-fill" style={{ width: '92%' }}></div>
                  </div>
                  <div className="goal-details">12/13 projects completed on time</div>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="dashboard-content">
            <h2>🎖️ Department Head Portal</h2>
            <div className="insa-card">
              <p>Select an option from the sidebar to manage your department.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="head-dashboard">
      {renderContent()}
    </div>
  );
};

export default HeadDashboard;
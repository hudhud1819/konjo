const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/insa_system')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err.message));

// ✅ CRITICAL: Clear mongoose model cache to force fresh schema compilation
console.log('🧹 Clearing mongoose model cache...');
delete mongoose.connection.models['Request'];
delete mongoose.connection.models['User'];
delete mongoose.connection.models['Notification'];

if (mongoose.models.Request) delete mongoose.models.Request;
if (mongoose.models.User) delete mongoose.models.User;
if (mongoose.models.Notification) delete mongoose.models.Notification;

// Welcome page
app.get('/', (req, res) => {
  res.send(`
    <html>
      <body style="font-family: Arial; padding: 20px;">
        <h1>INSA Workflow System Backend</h1>
        <p>✅ Server is running!</p>
        
        <h3>🏢 UPDATED DEPARTMENT STRUCTURE:</h3>
        <p>Departments have been updated to:</p>
        <ul>
          <li><strong>IAS Department:</strong> CGP, AEAD, CACDD, CAC, GPSEC</li>
          <li><strong>DG Department:</strong> CAD, PLDC, BDPDC, OSC, OTSC, CEC</li>
          <li><strong>IWIS Department:</strong> CDD, CIC</li>
          <li><strong>ISS Department:</strong> CSD</li>
          <li><strong>DPIS Department:</strong> PRD, NPD, IC, AS</li>
        </ul>
        
        <h3>🎯 ROLE-BASED APPROVER SYSTEM:</h3>
        <ul>
          <li><strong>CGP Approver → Only CGP requests</strong></li>
          <li><strong>CAD Approver → Only CAD requests</strong></li>
          <li><strong>AEAD Approver → Only AEAD requests</strong></li>
          <li><strong>Sub-department specific access control</strong></li>
        </ul>
        
        <h3>🔗 NEW API ENDPOINTS:</h3>
        <ul>
          <li><strong>POST /api/requests/pending-for-subdepartment</strong>: Role-based pending requests</li>
          <li><strong>POST /api/requests/all-for-subdepartment</strong>: All requests for approver's sub-department</li>
          <li><strong>POST /api/requests/dashboard-for-approver</strong>: Dashboard data filtered by sub-department</li>
          <li><strong>GET /api/users/approvers/subdepartment/:dept/:subdept</strong>: Get approvers by sub-department</li>
          <li><strong>POST /api/requests/approver-stats</strong>: Approver statistics by sub-department</li>
        </ul>
      </body>
    </html>
  `);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    time: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// ============ SCHEMAS ============
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  employeeId: String,
  role: { type: String, enum: ['requester', 'approver', 'admin', 'supervisor', 'head'] },
  department: String,
  subdepartment: String,
  isSubDeptHead: { type: Boolean, default: false },
  phone: String,
  notificationSettings: {
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
    desktopNotifications: { type: Boolean, default: true }
  },
  status: { type: String, enum: ['active', 'inactive', 'pending', 'on-leave'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const notificationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userEmail: { type: String, required: true },
  type: { 
    type: String, 
    enum: [
      'request_submitted',
      'request_approved',
      'request_rejected',
      'request_returned',
      'request_completed',
      'request_forwarded',
      'request_activated',
      'system_alert',
      'info'
    ],
    required: true 
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
  requestName: String,
  requesterName: String,
  approverName: String,
  approverSubdepartment: String,
  targetSubdepartment: String,
  status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  actionable: { type: Boolean, default: false },
  actionLink: String,
  metadata: Object,
  createdAt: { type: Date, default: Date.now },
  readAt: Date
});

const requestSchema = new mongoose.Schema({
  formId: String,
  formName: String,
  formType: String,
  
  requesterId: mongoose.Schema.Types.ObjectId,
  requesterName: String,
  requesterEmail: String,
  requesterDepartment: String,
  requesterSubdepartment: String,
  
  formData: Object,
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  
  currentDepartment: String,
  currentSubdepartment: String,
  assignedToSubdepartment: String,
  forwardedToSubdepartment: String,
  
  status: { 
    type: String, 
    default: 'pending'
  },
  
  visibleToRequester: { type: Boolean, default: true },
  visibleToApprover: { type: Boolean, default: false },
  
  dashboardCategory: { 
    type: String, 
    enum: ['recent', 'pending', 'in-review', 'forwarded', 'completed', 'rejected', 'returned'],
    default: 'recent'
  },
  
  approvalHistory: [{
    department: String,   
    subdepartment: String,
    action: String,
    comment: String,
    decidedBy: {
      id: { type: String, required: true },
      name: String,
      role: String,
      department: String,
      subdepartment: String
    },
    targetSubdepartment: String,
    timestamp: { type: Date, default: Date.now }
  }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Request = mongoose.model('Request', requestSchema);
const Notification = mongoose.model('Notification', notificationSchema);

// ============ NOTIFICATION HELPER FUNCTIONS ============
async function createNotification(data) {
  try {
    const notification = await Notification.create(data);
    console.log(`🔔 Notification created: ${notification.title}`);
    return notification;
  } catch (error) {
    console.error('❌ Error creating notification:', error.message);
    return null;
  }
}

async function notifyRequesterOnStatusChange(request, action, decidedBy) {
  try {
    const requester = await User.findById(request.requesterId);
    if (!requester) {
      console.log(`❌ Requester not found for notification: ${request.requesterId}`);
      return;
    }

    let notificationType, title, message;
    
    switch (action) {
      case 'approved':
        notificationType = 'request_approved';
        title = 'Request Approved';
        message = `Your request "${request.formName}" has been approved by ${decidedBy.name} (${decidedBy.subdepartment})`;
        break;
        
      case 'rejected':
        notificationType = 'request_rejected';
        title = 'Request Rejected';
        message = `Your request "${request.formName}" has been rejected by ${decidedBy.name} (${decidedBy.subdepartment})`;
        break;
        
      case 'returned':
        notificationType = 'request_returned';
        title = 'Request Returned for Modification';
        message = `Your request "${request.formName}" has been returned by ${decidedBy.name} (${decidedBy.subdepartment}) for modifications`;
        break;
        
      case 'completed':
        notificationType = 'request_completed';
        title = 'Request Completed';
        message = `Your request "${request.formName}" has been completed by ${decidedBy.name} (${decidedBy.subdepartment})`;
        break;
        
      case 'forwarded':
        notificationType = 'request_forwarded';
        title = 'Request Forwarded';
        message = `Your request "${request.formName}" has been forwarded to ${request.forwardedToSubdepartment} sub-department`;
        break;
        
      case 'activated':
        notificationType = 'request_activated';
        title = 'Request Under Review';
        message = `Your request "${request.formName}" is now being reviewed by ${decidedBy.subdepartment} sub-department`;
        break;
        
      default:
        notificationType = 'info';
        title = 'Request Status Updated';
        message = `Your request "${request.formName}" status has been updated`;
    }
    
    await createNotification({
      userId: requester._id,
      userEmail: requester.email,
      type: notificationType,
      title: title,
      message: message,
      requestId: request._id,
      requestName: request.formName,
      approverName: decidedBy.name,
      approverSubdepartment: decidedBy.subdepartment,
      targetSubdepartment: request.forwardedToSubdepartment,
      priority: request.priority === 'urgent' || request.priority === 'high' ? 'high' : 'medium',
      actionable: true,
      actionLink: `/requests/${request._id}`
    });
    
    console.log(`📧 Notification sent to requester: ${requester.email}`);
  } catch (error) {
    console.error('❌ Error notifying requester:', error.message);
  }
}

async function notifyApproverOnNewRequest(request) {
  try {
    console.log(`🔔 Notifying approvers in ${request.requesterSubdepartment} about new request`);
    
    const approvers = await User.find({
      department: request.requesterDepartment,
      subdepartment: request.requesterSubdepartment,
      role: 'approver',
      status: 'active'
    });
    
    console.log(`   • Found ${approvers.length} approvers in ${request.requesterSubdepartment} sub-department`);
    
    if (!approvers || approvers.length === 0) {
      console.error(`❌ No approvers found in "${request.requesterSubdepartment}" sub-department!`);
      return;
    }
    
    const notificationPromises = approvers.map(async (approver) => {
      const notificationData = {
        userId: approver._id,
        userEmail: approver.email,
        type: 'request_submitted',
        title: 'New Request in Your Sub-department',
        message: `${request.requesterName} from ${request.requesterDepartment}/${request.requesterSubdepartment} submitted a new request: "${request.formName}"`,
        requestId: request._id,
        requestName: request.formName,
        requesterName: request.requesterName,
        priority: request.priority === 'urgent' || request.priority === 'high' ? 'high' : 'medium',
        actionable: true,
        actionLink: `/approver/pending/${request._id}`,
        metadata: {
          department: request.requesterDepartment,
          subdepartment: request.requesterSubdepartment,
          priority: request.priority,
          formType: request.formType
        }
      };
      
      const notification = await createNotification(notificationData);
      return notification;
    });
    
    await Promise.all(notificationPromises);
    console.log(`✅ Created notifications for ${request.requesterSubdepartment} sub-department approvers`);
    
  } catch (error) {
    console.error('❌ Error notifying approvers:', error.message);
  }
}

async function notifyTargetSubdepartmentOnForward(request, targetSubdepartment, forwardedBy) {
  try {
    console.log(`🔔 [NOTIFY-TARGET-SUBDEPT] Forwarding to: "${targetSubdepartment}"`);
    
    const targetApprovers = await User.find({
      department: forwardedBy.department,
      subdepartment: targetSubdepartment,
      role: 'approver',
      status: 'active'
    });
    
    console.log(`   • Found ${targetApprovers.length} approvers in ${targetSubdepartment} sub-department`);
    
    if (!targetApprovers || targetApprovers.length === 0) {
      console.error(`❌ No approvers found in "${targetSubdepartment}" sub-department!`);
      return;
    }
    
    const notificationPromises = targetApprovers.map(async (approver) => {
      const notificationData = {
        userId: approver._id,
        userEmail: approver.email,
        type: 'request_forwarded',
        title: 'Request Forwarded to Your Sub-department',
        message: `A request "${request.formName}" has been forwarded to ${targetSubdepartment} sub-department by ${forwardedBy.name} from ${forwardedBy.subdepartment}`,
        requestId: request._id,
        requestName: request.formName,
        requesterName: request.requesterName,
        targetSubdepartment: targetSubdepartment,
        priority: 'high',
        actionable: true,
        actionLink: `/approver/pending/${request._id}`,
        metadata: {
          fromSubdepartment: request.requesterSubdepartment,
          forwardedBy: forwardedBy.name,
          originalSubdepartment: forwardedBy.subdepartment
        }
      };
      
      const notification = await createNotification(notificationData);
      return notification;
    });
    
    await Promise.all(notificationPromises);
    console.log(`✅ Created notifications for ${targetSubdepartment} sub-department approvers`);
    
  } catch (error) {
    console.error('❌ Error in notifyTargetSubdepartmentOnForward:', error.message);
  }
}

// Department structure for validation
const departmentStructure = {
  'IAS': ['HEAD', 'CGP', 'AEAD', 'CACDD', 'CAC', 'GPSEC'],
  'DG': ['HEAD', 'CAD', 'PLDC', 'BDPDC', 'OSC', 'OTSC', 'CEC'],
  'IWIS': ['HEAD', 'CDD', 'CIC'],
  'ISS': ['HEAD', 'CSD'],
  'DPIS': ['HEAD', 'PRD', 'NPD', 'IC', 'AS']
};

// ============ NOTIFICATION API ENDPOINTS ============
app.get('/api/notifications/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 50, status } = req.query;
    
    let query = { userId: userId };
    if (status && status !== 'all') query.status = status;
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    const unreadCount = await Notification.countDocuments({ userId: userId, status: 'unread' });
    const totalCount = await Notification.countDocuments({ userId: userId });
    
    res.json({
      success: true,
      data: notifications,
      counts: { unread: unreadCount, total: totalCount }
    });
  } catch (error) {
    console.error('❌ Error fetching notifications:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/notifications/unread-count/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const count = await Notification.countDocuments({ userId: userId, status: 'unread' });
    res.json({ success: true, count: count });
  } catch (error) {
    console.error('❌ Error counting notifications:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/notifications/mark-read', async (req, res) => {
  try {
    const { userId, notificationIds } = req.body;
    let query = { userId: userId };
    
    if (notificationIds && notificationIds.length > 0) {
      query._id = { $in: notificationIds.map(id => new mongoose.Types.ObjectId(id)) };
    }
    
    const result = await Notification.updateMany(
      query,
      { $set: { status: 'read', readAt: new Date() } }
    );
    
    res.json({
      success: true,
      message: `Marked ${result.modifiedCount} notifications as read`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('❌ Error marking notifications as read:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/notifications/clear-all', async (req, res) => {
  try {
    const { userId } = req.body;
    const result = await Notification.deleteMany({ userId: userId });
    res.json({
      success: true,
      message: `Cleared ${result.deletedCount} notifications`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('❌ Error clearing notifications:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ SAMPLE DATA INITIALIZATION ============
async function initData() {
  try {
    const count = await User.countDocuments();
    
    if (count === 0) {
      console.log('📝 Creating initial admin user...');
      
      const adminUser = {
        name: 'Admin',
        email: 'admin@insa.gov.et',
        password: 'Admin1234',
        employeeId: 'AD001',
        role: 'admin',
        department: 'IAS',
        subdepartment: null,
        status: 'active',
        notificationSettings: {
          emailNotifications: true,
          pushNotifications: true,
          desktopNotifications: true
        }
      };
      
      await User.create(adminUser);
      console.log('✅ Admin user created');
      
      // Create approver for each sub-department
      const approvers = [
        // IAS Department
        { name: 'CGP Approver', email: 'cgp.approver@insa.gov.et', password: '123', employeeId: 'APP001', role: 'approver', department: 'IAS', subdepartment: 'CGP' },
        { name: 'AEAD Approver', email: 'aead.approver@insa.gov.et', password: '123', employeeId: 'APP002', role: 'approver', department: 'IAS', subdepartment: 'AEAD' },
        { name: 'CAD Approver', email: 'cad.approver@insa.gov.et', password: '123', employeeId: 'APP003', role: 'approver', department: 'DG', subdepartment: 'CAD' },
        { name: 'CACDD Approver', email: 'cacdd.approver@insa.gov.et', password: '123', employeeId: 'APP004', role: 'approver', department: 'IAS', subdepartment: 'CACDD' },
        { name: 'CAC Approver', email: 'cac.approver@insa.gov.et', password: '123', employeeId: 'APP005', role: 'approver', department: 'IAS', subdepartment: 'CAC' },
        { name: 'GPSEC Approver', email: 'gpsec.approver@insa.gov.et', password: '123', employeeId: 'APP006', role: 'approver', department: 'IAS', subdepartment: 'GPSEC' },
        
        // DG Department
        { name: 'PLDC Approver', email: 'pldc.approver@insa.gov.et', password: '123', employeeId: 'APP007', role: 'approver', department: 'DG', subdepartment: 'PLDC' },
        { name: 'BDPDC Approver', email: 'bdpdc.approver@insa.gov.et', password: '123', employeeId: 'APP008', role: 'approver', department: 'DG', subdepartment: 'BDPDC' },
        { name: 'OSC Approver', email: 'osc.approver@insa.gov.et', password: '123', employeeId: 'APP009', role: 'approver', department: 'DG', subdepartment: 'OSC' },
        { name: 'OTSC Approver', email: 'otsc.approver@insa.gov.et', password: '123', employeeId: 'APP010', role: 'approver', department: 'DG', subdepartment: 'OTSC' },
        { name: 'CEC Approver', email: 'cec.approver@insa.gov.et', password: '123', employeeId: 'APP011', role: 'approver', department: 'DG', subdepartment: 'CEC' },
        
        // IWIS Department
        { name: 'CDD Approver', email: 'cdd.approver@insa.gov.et', password: '123', employeeId: 'APP012', role: 'approver', department: 'IWIS', subdepartment: 'CDD' },
        { name: 'CIC Approver', email: 'cic.approver@insa.gov.et', password: '123', employeeId: 'APP013', role: 'approver', department: 'IWIS', subdepartment: 'CIC' },
        
        // ISS Department
        { name: 'CSD Approver', email: 'csd.approver@insa.gov.et', password: '123', employeeId: 'APP014', role: 'approver', department: 'ISS', subdepartment: 'CSD' },
        
        // DPIS Department
        { name: 'PRD Approver', email: 'prd.approver@insa.gov.et', password: '123', employeeId: 'APP015', role: 'approver', department: 'DPIS', subdepartment: 'PRD' },
        { name: 'NPD Approver', email: 'npd.approver@insa.gov.et', password: '123', employeeId: 'APP016', role: 'approver', department: 'DPIS', subdepartment: 'NPD' },
        { name: 'IC Approver', email: 'ic.approver@insa.gov.et', password: '123', employeeId: 'APP017', role: 'approver', department: 'DPIS', subdepartment: 'IC' },
        { name: 'AS Approver', email: 'as.approver@insa.gov.et', password: '123', employeeId: 'APP018', role: 'approver', department: 'DPIS', subdepartment: 'AS' }
      ];
      
      await User.insertMany(approvers);
      console.log(`✅ Created ${approvers.length} approvers for all sub-departments`);
      
      // Create a requester for testing
      const requester = {
        name: 'Test Requester',
        email: 'requester@insa.gov.et',
        password: '123',
        employeeId: 'REQ001',
        role: 'requester',
        department: 'IAS',
        subdepartment: 'CGP',
        status: 'active'
      };
      
      await User.create(requester);
      console.log('✅ Test requester created');
      
    } else {
      console.log(`📊 Found ${count} existing users`);
    }
    
  } catch (error) {
    console.log('Note:', error.message);
  }
}

mongoose.connection.once('open', () => {
  console.log('🔗 MongoDB connection open');
  initData();
});

// ============ TEST ENDPOINT ============
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API is working!',
    timestamp: new Date().toISOString()
  });
});

// ============ USER MANAGEMENT ENDPOINTS ============
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const userData = req.body;
    
    console.log('📝 Creating new user with data:', userData);
    
    const existingUser = await User.findOne({ 
      $or: [{ email: userData.email }, { employeeId: userData.employeeId }]
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or employee ID already exists'
      });
    }
    
    const requiredFields = ['name', 'email', 'employeeId', 'department', 'role', 'status'];
    for (const field of requiredFields) {
      if (!userData[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required`
        });
      }
    }
    
    if (userData.subdepartment === 'HEAD' && userData.role !== 'head') {
      return res.status(400).json({
        success: false,
        message: 'Users in HEAD sub-department must have "Head" role'
      });
    }
    
    if (userData.isSubDeptHead && userData.subdepartment && userData.subdepartment !== 'HEAD') {
      if (!['supervisor', 'head', 'admin'].includes(userData.role)) {
        return res.status(400).json({
          success: false,
          message: 'Only Supervisor, Head, or Admin can be Sub-department Head'
        });
      }
      
      const existingSubDeptHead = await User.findOne({
        department: userData.department,
        subdepartment: userData.subdepartment,
        isSubDeptHead: true,
        status: 'active',
        _id: { $ne: userData._id }
      });
      
      if (existingSubDeptHead) {
        return res.status(400).json({
          success: false,
          message: `Sub-department "${userData.subdepartment}" already has a head: ${existingSubDeptHead.name}`,
          existingHead: existingSubDeptHead
        });
      }
    }
    
    if (userData.subdepartment === 'HEAD') {
      const existingDeptHead = await User.findOne({
        department: userData.department,
        subdepartment: 'HEAD',
        role: 'head',
        status: 'active',
        _id: { $ne: userData._id }
      });
      
      if (existingDeptHead) {
        return res.status(400).json({
          success: false,
          message: `Department "${userData.department}" already has a head: ${existingDeptHead.name}`,
          existingHead: existingDeptHead
        });
      }
    }
    
    if (!userData.notificationSettings) {
      userData.notificationSettings = {
        emailNotifications: true,
        pushNotifications: true,
        desktopNotifications: true
      };
    }
    
    const user = await User.create(userData);
    
    console.log(`✅ User created: ${user.name} (${user.email})`);
    
    await createNotification({
      userId: user._id,
      userEmail: user.email,
      type: 'system_alert',
      title: 'Welcome to INSA Workflow System',
      message: `Welcome ${user.name}! Your account has been created with role: ${user.role}`,
      priority: 'medium',
      actionable: false
    });
    
    res.json({
      success: true,
      message: 'User created successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        employeeId: user.employeeId,
        department: user.department,
        subdepartment: user.subdepartment,
        role: user.role,
        status: user.status,
        isSubDeptHead: user.isSubDeptHead,
        phone: user.phone,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Error creating user:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to create user' 
    });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userData = req.body;
    
    console.log('📝 Updating user:', id);
    
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    if (userData.email !== existingUser.email) {
      const emailExists = await User.findOne({ 
        email: userData.email,
        _id: { $ne: id }
      });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Another user already has this email'
        });
      }
    }
    
    if (userData.employeeId !== existingUser.employeeId) {
      const idExists = await User.findOne({ 
        employeeId: userData.employeeId,
        _id: { $ne: id }
      });
      if (idExists) {
        return res.status(400).json({
          success: false,
          message: 'Another user already has this employee ID'
        });
      }
    }
    
    if (userData.subdepartment === 'HEAD' && userData.role !== 'head') {
      return res.status(400).json({
        success: false,
        message: 'Users in HEAD sub-department must have "Head" role'
      });
    }
    
    if (userData.isSubDeptHead && userData.subdepartment && userData.subdepartment !== 'HEAD') {
      if (!['supervisor', 'head', 'admin'].includes(userData.role)) {
        return res.status(400).json({
          success: false,
          message: 'Only Supervisor, Head, or Admin can be Sub-department Head'
        });
      }
      
      const existingSubDeptHead = await User.findOne({
        department: userData.department,
        subdepartment: userData.subdepartment,
        isSubDeptHead: true,
        status: 'active',
        _id: { $ne: id }
      });
      
      if (existingSubDeptHead) {
        return res.status(400).json({
          success: false,
          message: `Sub-department "${userData.subdepartment}" already has a head: ${existingSubDeptHead.name}`,
          existingHead: existingSubDeptHead
        });
      }
    }
    
    if (userData.subdepartment === 'HEAD') {
      const existingDeptHead = await User.findOne({
        department: userData.department,
        subdepartment: 'HEAD',
        role: 'head',
        status: 'active',
        _id: { $ne: id }
      });
      
      if (existingDeptHead) {
        return res.status(400).json({
          success: false,
          message: `Department "${userData.department}" already has a head: ${existingDeptHead.name}`,
          existingHead: existingDeptHead
        });
      }
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { ...userData, updatedAt: new Date() },
      { new: true }
    ).select('-password');
    
    console.log(`✅ User updated: ${updatedUser.name}`);
    
    await createNotification({
      userId: updatedUser._id,
      userEmail: updatedUser.email,
      type: 'system_alert',
      title: 'Profile Updated',
      message: `Your profile has been updated. Role: ${updatedUser.role}, Status: ${updatedUser.status}`,
      priority: 'low',
      actionable: false
    });
    
    res.json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('❌ Error updating user:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to update user' 
    });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userToDelete = await User.findById(id);
    
    if (!userToDelete) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    const activeRequests = await Request.countDocuments({
      $or: [
        { requesterId: id, status: { $nin: ['completed', 'rejected', 'cancelled'] } },
        { 'approvalHistory.decidedBy.id': String(id) }
      ]
    });
    
    if (activeRequests > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete user with ${activeRequests} active requests or approvals. Please reassign requests first.`
      });
    }
    
    await User.findByIdAndDelete(id);
    await Notification.deleteMany({ userId: id });
    
    console.log(`🗑️ User deleted: ${userToDelete.name} (${userToDelete.email})`);
    
    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting user:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to delete user' 
    });
  }
});

app.get('/api/users/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const user = await User.findOne({ email: email }).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    const unreadCount = await Notification.countDocuments({ 
      userId: user._id, 
      status: 'unread' 
    });
    
    res.json({
      success: true,
      data: {
        ...user.toObject(),
        unreadNotificationCount: unreadCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/role/:role', async (req, res) => {
  try {
    const { role } = req.params;
    const users = await User.find({ role: role }).select('-password');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/department/:department', async (req, res) => {
  try {
    const { department } = req.params;
    const users = await User.find({ department: department }).select('-password');
    
    const deptHead = await User.findOne({
      department: department,
      subdepartment: 'HEAD',
      role: 'head',
      status: 'active'
    }).select('-password');
    
    const subDeptHeads = await User.find({
      department: department,
      isSubDeptHead: true,
      status: 'active',
      subdepartment: { $ne: 'HEAD' }
    }).select('-password');
    
    const usersBySubdept = {};
    const subdepts = [...new Set(users.map(u => u.subdepartment).filter(s => s))];
    
    for (const subdept of subdepts) {
      usersBySubdept[subdept] = users.filter(u => u.subdepartment === subdept);
    }
    
    res.json({
      success: true,
      data: users,
      deptHead: deptHead,
      subDeptHeads: subDeptHeads,
      usersBySubdept: usersBySubdept,
      stats: {
        total: users.length,
        active: users.filter(u => u.status === 'active').length,
        inactive: users.filter(u => u.status === 'inactive').length,
        pending: users.filter(u => u.status === 'pending').length,
        onLeave: users.filter(u => u.status === 'on-leave').length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/department-heads', async (req, res) => {
  try {
    const deptHeads = await User.find({
      subdepartment: 'HEAD',
      role: 'head',
      status: 'active'
    }).select('-password');
    
    res.json({ success: true, data: deptHeads });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/users/filter', async (req, res) => {
  try {
    const { department, role, subdepartment, status } = req.body;
    let query = {};
    
    if (department) query.department = department;
    if (role) query.role = role;
    if (subdepartment) query.subdepartment = subdepartment;
    if (status) query.status = status;
    
    const users = await User.find(query).select('-password');
    res.json({ success: true, data: users, count: users.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/search/advanced', async (req, res) => {
  try {
    const { query, department, role, status, hasSubdeptHead } = req.query;
    let searchQuery = {};
    
    if (query) {
      searchQuery.$or = [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { employeeId: { $regex: query, $options: 'i' } },
        { department: { $regex: query, $options: 'i' } },
        { subdepartment: { $regex: query, $options: 'i' } }
      ];
    }
    
    if (department && department !== 'all') searchQuery.department = department;
    if (role && role !== 'all') searchQuery.role = role;
    if (status && status !== 'all') searchQuery.status = status;
    
    if (hasSubdeptHead === 'true') searchQuery.isSubDeptHead = true;
    else if (hasSubdeptHead === 'false') searchQuery.isSubDeptHead = false;
    
    const users = await User.find(searchQuery)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json({ success: true, data: users, count: users.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/stats/overview', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const inactiveUsers = await User.countDocuments({ status: 'inactive' });
    const pendingUsers = await User.countDocuments({ status: 'pending' });
    const onLeaveUsers = await User.countDocuments({ status: 'on-leave' });
    
    const roleCounts = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
    const deptCounts = await User.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]);
    
    const subDeptHeadsCount = await User.countDocuments({ 
      isSubDeptHead: true,
      status: 'active'
    });
    
    const deptHeadsCount = await User.countDocuments({
      subdepartment: 'HEAD',
      role: 'head',
      status: 'active'
    });
    
    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        pendingUsers,
        onLeaveUsers,
        roleDistribution: roleCounts,
        departmentDistribution: deptCounts,
        subDeptHeadsCount,
        deptHeadsCount,
        statsByStatus: {
          active: activeUsers,
          inactive: inactiveUsers,
          pending: pendingUsers,
          onLeave: onLeaveUsers
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/id/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    const unreadCount = await Notification.countDocuments({ 
      userId: user._id, 
      status: 'unread' 
    });
    
    res.json({
      success: true,
      data: {
        ...user.toObject(),
        unreadNotificationCount: unreadCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/check-head/:department/:subdepartment', async (req, res) => {
  try {
    const { department, subdepartment } = req.params;
    
    let query;
    if (subdepartment === 'HEAD') {
      query = {
        department: department,
        subdepartment: 'HEAD',
        role: 'head',
        status: 'active'
      };
    } else {
      query = {
        department: department,
        subdepartment: subdepartment,
        isSubDeptHead: true,
        status: 'active'
      };
    }
    
    const existingHead = await User.findOne(query).select('name email role employeeId');
    res.json({ success: true, hasHead: !!existingHead, existingHead: existingHead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/subdept-heads/:department', async (req, res) => {
  try {
    const { department } = req.params;
    const subDeptHeads = await User.find({
      department: department,
      isSubDeptHead: true,
      status: 'active',
      subdepartment: { $ne: 'HEAD' }
    }).select('-password');
    
    res.json({ success: true, data: subDeptHeads });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ SIMPLIFIED LOGIN ENDPOINT ============
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, password } = req.body; // identifier can be email or employeeId
    
    console.log(`🔐 Login attempt with: ${identifier}`);
    
    if (!identifier || !password) {
      return res.json({ 
        success: false, 
        message: 'Please provide Employee ID/Email and Password' 
      });
    }
    
    // Check if identifier is email (contains @) or employeeId
    let query = {};
    if (identifier.includes('@')) {
      query.email = identifier.toLowerCase();
    } else {
      query.employeeId = identifier.toUpperCase();
    }
    
    const user = await User.findOne(query);
    
    if (!user) {
      console.log(`❌ User not found: ${identifier}`);
      return res.json({ 
        success: false, 
        message: 'Invalid Employee ID/Email or Password' 
      });
    }
    
    // Check password
    if (user.password !== password) {
      console.log(`❌ Wrong password for: ${identifier}`);
      return res.json({ 
        success: false, 
        message: 'Invalid Employee ID/Email or Password' 
      });
    }
    
    // Check user status
    if (user.status !== 'active') {
      return res.json({
        success: false,
        message: `Account is ${user.status}. Please contact administrator.`
      });
    }
    
    // Get unread notifications count
    const unreadCount = await Notification.countDocuments({ 
      userId: user._id, 
      status: 'unread' 
    });
    
    console.log(`✅ Login successful: ${user.name} (${user.role})`);
    
    // Return user data without password
    const userData = {
      _id: user._id,
      id: user._id,
      name: user.name,
      email: user.email,
      employeeId: user.employeeId,
      role: user.role,
      department: user.department || '',
      subdepartment: user.subdepartment || '',
      isSubDeptHead: user.isSubDeptHead || false,
      phone: user.phone || '',
      status: user.status,
      notificationSettings: user.notificationSettings || {
        emailNotifications: true,
        pushNotifications: true,
        desktopNotifications: true
      },
      unreadNotificationCount: unreadCount,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    
    // Add department size for heads if available
    if (user.role === 'head' && user.department) {
      const deptSize = await User.countDocuments({ 
        department: user.department,
        status: 'active'
      });
      userData.departmentSize = deptSize;
    }
    
    res.json({
      success: true,
      user: userData
    });
    
  } catch (error) {
    console.error('❌ Login error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login. Please try again.' 
    });
  }
});

// ============ ROLE-BASED APPROVER ENDPOINTS ============

// ✅ Get pending requests ONLY for approver's sub-department
app.post('/api/requests/pending-for-subdepartment', async (req, res) => {
  try {
    const { approverSubdepartment, approverDepartment } = req.body;
    
    console.log(`🔍 Approver [${approverSubdepartment}]: Fetching pending requests`);
    
    if (!approverSubdepartment) {
      return res.status(400).json({ 
        success: false, 
        message: 'Approver sub-department is required' 
      });
    }
    
    const pendingRequests = await Request.find({
      requesterSubdepartment: approverSubdepartment,
      status: 'pending',
      visibleToApprover: true
    }).sort({ createdAt: -1, priority: -1 });
    
    console.log(`✅ Found ${pendingRequests.length} pending requests for ${approverSubdepartment}`);
    
    res.json({
      success: true,
      data: pendingRequests,
      count: pendingRequests.length,
      subdepartment: approverSubdepartment
    });
  } catch (error) {
    console.error('❌ Error fetching pending requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get all requests for approver's sub-department (including completed/rejected)
app.post('/api/requests/all-for-subdepartment', async (req, res) => {
  try {
    const { approverSubdepartment, approverDepartment } = req.body;
    
    console.log(`🔍 Approver [${approverSubdepartment}]: Fetching all requests`);
    
    if (!approverSubdepartment) {
      return res.status(400).json({ 
        success: false, 
        message: 'Approver sub-department is required' 
      });
    }
    
    const allRequests = await Request.find({
      requesterSubdepartment: approverSubdepartment,
      visibleToApprover: true
    }).sort({ createdAt: -1, priority: -1 });
    
    console.log(`✅ Found ${allRequests.length} total requests for ${approverSubdepartment}`);
    
    res.json({
      success: true,
      data: allRequests,
      count: allRequests.length,
      subdepartment: approverSubdepartment
    });
  } catch (error) {
    console.error('❌ Error fetching all requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get dashboard data for approver
app.post('/api/requests/dashboard-for-approver', async (req, res) => {
  try {
    const { approverSubdepartment, approverDepartment } = req.body;
    
    console.log(`🔍 Approver [${approverSubdepartment}]: Fetching dashboard data`);
    
    if (!approverSubdepartment) {
      return res.status(400).json({ 
        success: false, 
        message: 'Approver sub-department is required' 
      });
    }
    
    const pendingRequests = await Request.find({
      requesterSubdepartment: approverSubdepartment,
      status: 'pending',
      visibleToApprover: true
    }).sort({ createdAt: -1 }).limit(10);
    
    const underReviewRequests = await Request.find({
      requesterSubdepartment: approverSubdepartment,
      status: { $regex: '^under-' },
      visibleToApprover: true
    }).sort({ updatedAt: -1 }).limit(10);
    
    const completedRequests = await Request.find({
      requesterSubdepartment: approverSubdepartment,
      status: 'completed',
      visibleToApprover: true
    }).sort({ updatedAt: -1 }).limit(10);
    
    const forwardedToMeRequests = await Request.find({
      currentSubdepartment: approverSubdepartment,
      status: { $regex: '^forwarded-to-' },
      visibleToApprover: true
    }).sort({ updatedAt: -1 }).limit(10);
    
    const totalRequests = await Request.countDocuments({ 
      requesterSubdepartment: approverSubdepartment 
    });
    const pendingCount = await Request.countDocuments({ 
      requesterSubdepartment: approverSubdepartment,
      status: 'pending'
    });
    const reviewCount = await Request.countDocuments({ 
      requesterSubdepartment: approverSubdepartment,
      status: { $regex: '^under-' }
    });
    const completedCount = await Request.countDocuments({ 
      requesterSubdepartment: approverSubdepartment,
      status: 'completed'
    });
    const forwardedToMeCount = await Request.countDocuments({
      currentSubdepartment: approverSubdepartment,
      status: { $regex: '^forwarded-to-' }
    });
    
    const dashboardData = {
      pending: pendingRequests,
      underReview: underReviewRequests,
      completed: completedRequests,
      forwardedToMe: forwardedToMeRequests,
      stats: {
        total: totalRequests,
        pending: pendingCount,
        inReview: reviewCount,
        completed: completedCount,
        forwardedToMe: forwardedToMeCount
      }
    };
    
    const combinedData = [...pendingRequests, ...underReviewRequests, ...completedRequests, ...forwardedToMeRequests];
    
    res.json({
      success: true,
      data: combinedData,
      dashboard: dashboardData,
      subdepartment: approverSubdepartment
    });
  } catch (error) {
    console.error('❌ Error fetching dashboard data:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get approvers by sub-department
app.get('/api/users/approvers/subdepartment/:department/:subdepartment', async (req, res) => {
  try {
    const { department, subdepartment } = req.params;
    
    const approvers = await User.find({
      department: department,
      subdepartment: subdepartment,
      role: 'approver',
      status: 'active'
    }).select('-password');
    
    res.json({
      success: true,
      data: approvers,
      count: approvers.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get approver statistics by sub-department
app.post('/api/requests/approver-stats', async (req, res) => {
  try {
    const { approverSubdepartment, approverDepartment } = req.body;
    
    if (!approverSubdepartment) {
      return res.status(400).json({
        success: false,
        message: 'Approver sub-department is required'
      });
    }
    
    const totalRequests = await Request.countDocuments({
      requesterSubdepartment: approverSubdepartment
    });
    
    const pendingRequests = await Request.countDocuments({
      requesterSubdepartment: approverSubdepartment,
      status: 'pending'
    });
    
    const inReviewRequests = await Request.countDocuments({
      requesterSubdepartment: approverSubdepartment,
      status: { $regex: '^under-' }
    });
    
    const completedRequests = await Request.countDocuments({
      requesterSubdepartment: approverSubdepartment,
      status: 'completed'
    });
    
    const rejectedRequests = await Request.countDocuments({
      requesterSubdepartment: approverSubdepartment,
      status: 'rejected'
    });
    
    const forwardedToMe = await Request.countDocuments({
      currentSubdepartment: approverSubdepartment,
      status: { $regex: '^forwarded-to-' }
    });
    
    const forwardedFromMe = await Request.countDocuments({
      requesterSubdepartment: approverSubdepartment,
      status: { $regex: '^forwarded-to-' }
    });
    
    res.json({
      success: true,
      data: {
        subdepartment: approverSubdepartment,
        stats: {
          total: totalRequests,
          pending: pendingRequests,
          inReview: inReviewRequests,
          completed: completedRequests,
          rejected: rejectedRequests,
          forwardedToMe: forwardedToMe,
          forwardedFromMe: forwardedFromMe
        },
        percentages: {
          pending: totalRequests > 0 ? ((pendingRequests / totalRequests) * 100).toFixed(1) : 0,
          inReview: totalRequests > 0 ? ((inReviewRequests / totalRequests) * 100).toFixed(1) : 0,
          completed: totalRequests > 0 ? ((completedRequests / totalRequests) * 100).toFixed(1) : 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching approver stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ REQUEST MANAGEMENT ENDPOINTS ============

// Submit new request
app.post('/api/requests', async (req, res) => {
  try {
    const { formId, formName, formType, formData, priority, user } = req.body;
    
    console.log('📥 Form submission from:', user.email);
    
    const requester = await User.findOne({ email: user.email });
    if (!requester) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    const finalSubdepartment = user.subdepartment || requester.subdepartment || '';
    
    console.log('📝 Final subdepartment to save:', finalSubdepartment);
    
    const request = await Request.create({
      formId,
      formName,
      formType,
      formData,
      priority: priority || 'medium',
      requesterId: requester._id,
      requesterName: requester.name,
      requesterEmail: requester.email,
      requesterDepartment: requester.department,
      requesterSubdepartment: finalSubdepartment,
      currentDepartment: requester.department,
      currentSubdepartment: finalSubdepartment,
      
      status: 'pending',
      dashboardCategory: 'pending',
      
      visibleToRequester: true,
      visibleToApprover: true,
      
      approvalHistory: [{
        department: requester.department,
        subdepartment: finalSubdepartment,
        action: 'submitted',
        comment: 'Request submitted',
        decidedBy: {
          id: String(requester._id),
          name: requester.name,
          role: requester.role,
          department: requester.department,
          subdepartment: finalSubdepartment
        },
        timestamp: new Date()
      }]
    });
    
    console.log(`✅ Request created in DB: ${request._id}`);
    
    // Notify requester
    await createNotification({
      userId: requester._id,
      userEmail: requester.email,
      type: 'request_submitted',
      title: 'Request Submitted Successfully',
      message: `Your request "${request.formName}" has been submitted successfully.`,
      requestId: request._id,
      requestName: request.formName,
      priority: request.priority === 'urgent' || request.priority === 'high' ? 'high' : 'medium',
      actionable: true,
      actionLink: `/requests/${request._id}`
    });
    
    // Notify approvers in the same sub-department
    await notifyApproverOnNewRequest(request);
    
    res.json({ 
      success: true, 
      message: 'Request submitted successfully!',
      data: request
    });
    
  } catch (error) {
    console.error('❌ Error creating request:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get requests for user dashboard (updated for role-based approvers)
app.post('/api/requests/my-queue', async (req, res) => {
  try {
    const { userId, userRole, userDepartment, userSubdepartment, userEmail, tab = 'dashboard' } = req.body;
    
    console.log(`📋 ${userRole} ${userEmail} (${userSubdepartment}) loading ${tab}...`);
    
    let query = {};
    
    if (userRole === 'requester') {
      const user = await User.findOne({ email: userEmail });
      if (!user) {
        return res.json({ success: false, message: 'User not found', data: [] });
      }
      
      query.requesterId = user._id;
      query.visibleToRequester = true;
      
      if (tab === 'pending') query.status = 'pending';
      else if (tab === 'in-review') query.status = { $regex: `^under-` };
      else if (tab === 'forwarded') query.status = { $regex: '^forwarded-' };
      else if (tab === 'completed') query.status = 'completed';
      else if (tab === 'rejected') query.status = 'rejected';
      else if (tab === 'returned') query.status = 'returned';
      
    } else if (userRole === 'approver') {
      if (!userSubdepartment) {
        return res.status(400).json({
          success: false,
          message: 'Approver sub-department is required'
        });
      }
      
      // ✅ ROLE-BASED: Approver can only see requests from their own sub-department
      if (tab === 'pending-approval') {
        query = {
          requesterSubdepartment: userSubdepartment,
          status: 'pending',
          visibleToApprover: true
        };
      } else if (tab === 'dashboard') {
        query = {
          $or: [
            {
              requesterSubdepartment: userSubdepartment,
              status: { $in: ['pending', 'under-review'] },
              visibleToApprover: true
            },
            {
              currentSubdepartment: userSubdepartment,
              status: { $regex: '^forwarded-to-' },
              visibleToApprover: true
            }
          ]
        };
      } else if (tab === 'all-requests') {
        query = {
          requesterSubdepartment: userSubdepartment,
          visibleToApprover: true
        };
      }
    }
    
    const requests = await Request.find(query)
      .sort({ createdAt: -1, priority: -1 })
      .limit(100);
    
    console.log(`✅ Loaded ${requests.length} requests for ${userSubdepartment} approver`);
    
    res.json({
      success: true,
      data: requests,
      count: requests.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching queue:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all requests for a requester
app.get('/api/requests/requester/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const user = await User.findOne({ email: email });
    
    if (!user) {
      return res.json({ success: false, message: 'User not found', data: [] });
    }
    
    const requests = await Request.find({ 
      requesterId: user._id,
      visibleToRequester: true 
    }).sort({ createdAt: -1 }).limit(200);
    
    const categorized = {
      pending: requests.filter(r => r.status === 'pending'),
      inReview: requests.filter(r => r.status.includes('under-')),
      forwarded: requests.filter(r => r.status.includes('forwarded-')),
      completed: requests.filter(r => r.status === 'completed'),
      rejected: requests.filter(r => r.status === 'rejected'),
      returned: requests.filter(r => r.status === 'returned'),
      all: requests
    };
    
    res.json({
      success: true,
      data: requests,
      categorized: categorized,
      count: requests.length,
      stats: {
        pending: categorized.pending.length,
        inReview: categorized.inReview.length,
        forwarded: categorized.forwarded.length,
        completed: categorized.completed.length,
        rejected: categorized.rejected.length,
        returned: categorized.returned.length,
        total: requests.length
      }
    });
  } catch (error) {
    console.error('❌ Error fetching requester requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single request
app.get('/api/requests/:id', async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all requests (admin)
app.get('/api/requests', async (req, res) => {
  try {
    const { status, requesterId, department } = req.query;
    let query = {};
    
    if (status && status !== 'all') query.status = status;
    if (requesterId) query.requesterId = requesterId;
    if (department) query.requesterDepartment = department;
    
    const requests = await Request.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: requests, count: requests.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ ROLE-BASED: Activate request for approver
app.post('/api/requests/:id/activate', async (req, res) => {
  try {
    const { id } = req.params;
    const { approver } = req.body;
    
    console.log(`🔓 Activation attempt by ${approver.name} (${approver.subdepartment})`);
    
    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    
    // ✅ ROLE-BASED: Check if approver can activate based on sub-department
    const canActivate = 
      (request.requesterSubdepartment === approver.subdepartment && request.status === 'pending') ||
      (request.currentSubdepartment === approver.subdepartment && request.status === `forwarded-to-${approver.subdepartment.toLowerCase()}`);
    
    if (!canActivate) {
      console.log(`❌ Cannot activate: ${request.requesterSubdepartment} != ${approver.subdepartment} or status: ${request.status}`);
      return res.status(403).json({ 
        success: false, 
        message: `Cannot activate request. This request is from ${request.requesterSubdepartment} sub-department, currently in ${request.currentSubdepartment}, but you are ${approver.subdepartment} approver.` 
      });
    }
    
    const reviewStatus = `under-${approver.subdepartment.toLowerCase()}-review`;
    
    const approvalEntry = {
      department: approver.department,
      subdepartment: approver.subdepartment,
      action: 'activated',
      comment: 'Request activated for sub-department review',
      decidedBy: {
        id: String(approver.id || 'unknown'),
        name: approver.name,
        role: approver.role,
        department: approver.department,
        subdepartment: approver.subdepartment
      },
      timestamp: new Date()
    };
    
    await notifyRequesterOnStatusChange(request, 'activated', approver);
    
    request.status = reviewStatus;
    request.currentDepartment = approver.department;
    request.currentSubdepartment = approver.subdepartment;
    request.visibleToApprover = true;
    request.dashboardCategory = 'in-review';
    request.approvalHistory.push(approvalEntry);
    request.updatedAt = new Date();
    
    await request.save({ validateBeforeSave: false });
    
    console.log(`✅ Request activated for ${approver.subdepartment} review`);
    
    res.json({
      success: true,
      message: `Request activated for ${approver.subdepartment} review`,
      data: request
    });
    
  } catch (error) {
    console.error('❌ Error activating request:', error.message);
    res.status(500).json({ 
      success: false, 
      message: `Activation failed: ${error.message}`
    });
  }
});

// ✅ ROLE-BASED: Request decision endpoint
app.post('/api/requests/:id/decide', async (req, res) => {
  try {
    const { id } = req.params;
    const { action, comment, decidedBy, targetDepartment, targetSubdepartment } = req.body;
    
    console.log(`🎯 Decision attempt by ${decidedBy.name} (${decidedBy.subdepartment}) - Action: ${action}`);
    
    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    
    // ✅ ROLE-BASED: Check if approver has permission to decide
    const canDecide = 
      request.currentSubdepartment === decidedBy.subdepartment || 
      request.requesterSubdepartment === decidedBy.subdepartment;
    
    if (!canDecide) {
      return res.status(403).json({
        success: false,
        message: `You cannot decide on this request. It belongs to ${request.requesterSubdepartment} sub-department, currently in ${request.currentSubdepartment}.`
      });
    }
    
    const approvalData = {
      department: decidedBy.department,
      subdepartment: decidedBy.subdepartment,
      action: action,
      comment: comment || '',
      decidedBy: {
        id: String(decidedBy.id),
        name: decidedBy.name,
        role: decidedBy.role,
        department: decidedBy.department,
        subdepartment: decidedBy.subdepartment
      },
      targetDepartment: targetDepartment || null,
      targetSubdepartment: targetSubdepartment || null,
      timestamp: new Date()
    };
    
    request.approvalHistory.push(approvalData);
    
    if (action === 'reject' || action === 'cancel') {
      const status = action === 'cancel' ? 'cancelled' : 'rejected';
      request.status = status;
      request.currentSubdepartment = null;
      request.forwardedToSubdepartment = null;
      request.assignedToSubdepartment = null;
      request.visibleToApprover = false;
      request.dashboardCategory = status;
      
      await notifyRequesterOnStatusChange(request, 'rejected', decidedBy);
      
    } else if (action === 'return') {
      request.status = 'returned';
      request.currentSubdepartment = request.requesterSubdepartment;
      request.forwardedToSubdepartment = null;
      request.assignedToSubdepartment = null;
      request.visibleToApprover = false;
      request.dashboardCategory = 'returned';
      
      await notifyRequesterOnStatusChange(request, 'returned', decidedBy);
      
    } else if (action === 'forward') {
      if (targetSubdepartment) {
        // Validate target sub-department exists in the same department
        const validSubdepartments = departmentStructure[decidedBy.department];
        if (!validSubdepartments || !validSubdepartments.includes(targetSubdepartment)) {
          return res.status(400).json({
            success: false,
            message: `Invalid target sub-department. Must be one of: ${validSubdepartments?.join(', ') || 'None'}`
          });
        }
        
        const forwardStatus = `forwarded-to-${targetSubdepartment.toLowerCase()}`;
        
        request.status = forwardStatus;
        request.currentDepartment = decidedBy.department;
        request.currentSubdepartment = targetSubdepartment;
        request.forwardedToSubdepartment = targetSubdepartment;
        request.assignedToSubdepartment = targetSubdepartment;
        request.visibleToApprover = true;
        request.dashboardCategory = 'forwarded';
        
        await notifyRequesterOnStatusChange(request, 'forwarded', decidedBy);
        await notifyTargetSubdepartmentOnForward(request, targetSubdepartment, decidedBy);
        
      } else {
        return res.json({ 
          success: false, 
          message: 'Target sub-department required for forwarding' 
        });
      }
    } else if (action === 'complete' || action === 'approve') {
      request.status = 'completed';
      request.currentSubdepartment = null;
      request.forwardedToSubdepartment = null;
      request.assignedToSubdepartment = null;
      request.visibleToApprover = false;
      request.dashboardCategory = 'completed';
      
      await notifyRequesterOnStatusChange(request, 'completed', decidedBy);
    }
    
    request.updatedAt = new Date();
    await request.save({ validateBeforeSave: false });
    
    let message = '';
    if (action === 'reject') {
      message = `Request rejected successfully by ${decidedBy.subdepartment}`;
    } else if (action === 'cancel') {
      message = `Request cancelled successfully`;
    } else if (action === 'return') {
      message = `Request returned to requester for modifications`;
    } else if (action === 'forward') {
      message = `Request forwarded to ${targetSubdepartment} sub-department`;
    } else if (action === 'complete') {
      message = `Request completed by ${decidedBy.subdepartment} sub-department`;
    } else if (action === 'approve') {
      message = `Request approved by ${decidedBy.subdepartment} sub-department`;
    }
    
    res.json({
      success: true,
      message: message,
      data: request
    });
    
  } catch (error) {
    console.error('Error deciding:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Dashboard statistics
app.post('/api/stats/dashboard', async (req, res) => {
  try {
    const { userEmail } = req.body;
    const user = await User.findOne({ email: userEmail });
    
    if (!user) {
      return res.json({ success: false, message: 'User not found' });
    }
    
    const allRequests = await Request.find({ 
      requesterId: user._id,
      visibleToRequester: true 
    });
    
    const unreadNotificationCount = await Notification.countDocuments({ 
      userId: user._id, 
      status: 'unread' 
    });
    
    const stats = {
      total: allRequests.length,
      pending: allRequests.filter(r => r.status === 'pending').length,
      inReview: allRequests.filter(r => r.status.includes('under-')).length,
      forwarded: allRequests.filter(r => r.status.includes('forwarded-')).length,
      completed: allRequests.filter(r => r.status === 'completed').length,
      rejected: allRequests.filter(r => r.status === 'rejected').length,
      returned: allRequests.filter(r => r.status === 'returned').length,
      recentCount: Math.min(10, allRequests.length),
      unreadNotifications: unreadNotificationCount
    };
    
    const recentRequests = await Request.find({ 
      requesterId: user._id,
      visibleToRequester: true 
    }).sort({ createdAt: -1 }).limit(10);
    
    res.json({
      success: true,
      data: {
        stats,
        recentRequests,
        user: {
          name: user.name,
          department: user.department,
          subdepartment: user.subdepartment,
          role: user.role
        }
      }
    });
    
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ADDITIONAL ENDPOINTS ============

app.get('/api/departments', (req, res) => {
  res.json({
    success: true,
    data: departmentStructure
  });
});

app.get('/api/users/approvers', async (req, res) => {
  try {
    const approvers = await User.find({ role: 'approver' }).select('-password');
    res.json({ success: true, data: approvers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/users/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { employeeId: { $regex: query, $options: 'i' } },
        { department: { $regex: query, $options: 'i' } },
        { subdepartment: { $regex: query, $options: 'i' } }
      ]
    }).select('-password').limit(50);
    
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ START SERVER ============
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`\n🏢 DEPARTMENT STRUCTURE:`);
  console.log('   • IAS: CGP, AEAD, CACDD, CAC, GPSEC');
  console.log('   • DG: CAD, PLDC, BDPDC, OSC, OTSC, CEC');
  console.log('   • IWIS: CDD, CIC');
  console.log('   • ISS: CSD');
  console.log('   • DPIS: PRD, NPD, IC, AS');
  
  console.log(`\n🎯 ROLE-BASED APPROVER SYSTEM:`);
  console.log('   • CGP Approver → Only CGP requests');
  console.log('   • CAD Approver → Only CAD requests');
  console.log('   • AEAD Approver → Only AEAD requests');
  console.log('   • Sub-department specific access control');
  
  console.log(`\n🔔 NOTIFICATION SYSTEM:`);
  console.log('   • Real-time notifications for all status changes');
  console.log('   • Notifications filtered by sub-department');
  
  console.log(`\n🔑 DEFAULT LOGIN CREDENTIALS:`);
  console.log('   • Admin: admin@insa.gov.et / Admin1234');
  console.log('   • CGP Approver: cgp.approver@insa.gov.et / 123');
  console.log('   • CAD Approver: cad.approver@insa.gov.et / 123');
  console.log('   • Test Requester: requester@insa.gov.et / 123');
  
  console.log(`\n📊 ROLE-BASED APPROVER ENDPOINTS:`);
  console.log('   • POST /api/requests/pending-for-subdepartment → Pending requests for approver\'s sub-department');
  console.log('   • POST /api/requests/all-for-subdepartment → All requests for approver\'s sub-department');
  console.log('   • POST /api/requests/dashboard-for-approver → Dashboard data filtered by sub-department');
  console.log('   • GET /api/users/approvers/subdepartment/:dept/:subdept → Get approvers by sub-department');
  console.log('   • POST /api/requests/approver-stats → Approver statistics by sub-department');
  
  console.log(`\n📝 REQUEST MANAGEMENT:`);
  console.log('   • POST /api/requests → Submit new request');
  console.log('   • GET /api/requests → Get all requests (admin)');
  console.log('   • POST /api/requests/my-queue → Get user requests (role-based for approvers)');
  
  console.log(`\n👥 USER MANAGEMENT:`);
  console.log('   • POST /api/users → Create new user with validation');
  console.log('   • GET /api/users → Get all users');
  console.log('   • PUT /api/users/:id → Update user');
  console.log('   • DELETE /api/users/:id → Delete user with validation');
});
import { requireAuth, logout } from "../auth.js";
import { api } from "../auth.js";

// Auth check
if (!localStorage.getItem("authToken")) {
  window.location.href = "/login.html";
  throw new Error("No token");
}

async function loadStaffDashboard() {
  const user = await requireAuth("staff");
  if (!user) return;

  const main = document.querySelector("main");

  // Create sidebar (only once)
  let sidebar = main.querySelector("nav.sidebar");
  if (!sidebar) {
    sidebar = createSidebar(user);
    main.appendChild(sidebar);
  }

  // Create content area
  let content = main.querySelector(".staff-content");
  if (!content) {
    content = document.createElement("div");
    content.className = "staff-content";
    main.appendChild(content);
  }

  await renderDashboard(user, content);
}

function createSidebar(user) {
  const sidebar = document.createElement("nav");
  sidebar.className = "sidebar";
  
  const firstInitial = user.username.charAt(0).toUpperCase();
  
  sidebar.innerHTML = `
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <div class="logo-icon">🎓</div>
        <div class="logo-text">
          <h2>UIU Clearance</h2>
          <p>Portal</p>
        </div>
      </div>
      <div class="sidebar-user">
        <div class="user-avatar">${firstInitial}</div>
        <div class="user-info">
          <h3>${user.username}</h3>
          <p>Staff</p>
        </div>
      </div>
    </div>
    
    <div class="sidebar-nav">
      <a href="#" class="nav-item active">
        <span class="nav-icon">📊</span>
        <span>Dashboard</span>
      </a>
    </div>
    
    <div class="sidebar-footer">
      <button class="btn-logout" id="logoutBtn">
        <span>🚪</span>
        <span>Logout</span>
      </button>
    </div>
  `;

  // Bind logout
  sidebar.querySelector("#logoutBtn").addEventListener("click", async () => {
    await logout();
    window.location.href = "/login.html";
  });

  return sidebar;
}

async function renderDashboard(user, content) {
  content.innerHTML = '<div class="loading">Loading dashboard...</div>';

  try {
    // Load stats
    const statsData = await api.get("/api/staff/dashboard-stats");
    const stats = statsData.data;

    // Load requests
    const requestsData = await api.get("/api/staff/clearance-requests");
    const requests = requestsData.data || [];

    content.innerHTML = `
      <div class="page-header">
        <p class="subtitle">DEPARTMENT STAFF</p>
        <h1>${user.departmentName || 'Department'} Clearance Queue</h1>
        <p class="subtitle">Review pending students, resolve dues, and approve clearances.</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <p class="stat-label">Pending Clearances</p>
          <p class="stat-value">${stats.pending}</p>
        </div>
        <div class="stat-card stat-success">
          <p class="stat-label">Cleared Today</p>
          <p class="stat-value">${stats.clearedToday}</p>
        </div>
        <div class="stat-card stat-danger">
          <p class="stat-label">Rejected</p>
          <p class="stat-value">${stats.rejected}</p>
        </div>
      </div>

      <div class="section-header">
        <h2>Pending Clearances</h2>
      </div>

      <div class="clearance-table">
        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Program</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="requestsContainer"></tbody>
        </table>
      </div>
    `;

    renderRequestsTable(requests);

  } catch (err) {
    console.error("Failed to load dashboard:", err);
    content.innerHTML = `<div class="error">Failed to load: ${err.message}</div>`;
  }
}

function renderRequestsTable(requests) {
  const tbody = document.getElementById('requestsContainer');

  if (requests.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No clearance requests yet</td></tr>';
    return;
  }

  const pending = requests.filter(r => r.status === 'Pending');

  if (pending.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No pending requests</td></tr>';
    return;
  }

  tbody.innerHTML = pending.map(req => `
    <tr>
      <td>STU${String(req.studentId).padStart(3, '0')}</td>
      <td>${req.studentName}</td>
      <td>BSc in CSE</td>
      <td><span class="badge badge-${req.status.toLowerCase().replace(' ', '-')}">${req.status}</span></td>
      <td>
        <button class="btn btn-primary btn-sm" onclick="reviewRequest(${req.id}, '${req.studentName}', ${req.documentUrl ? `'${req.documentUrl}'` : 'null'})">
          Review
        </button>
      </td>
    </tr>
  `).join('');
}

// Review Modal
window.reviewRequest = (id, studentName, documentUrl) => {
  const hasDocument = documentUrl && documentUrl !== 'null';
  
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2>Review Clearance Request</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      
      <div class="modal-body">
        <p><strong>Student:</strong> ${studentName}</p>
        
        ${hasDocument ? `
          <div class="document-preview">
            <p><strong>Uploaded Document:</strong></p>
            ${documentUrl.match(/\.(jpg|jpeg|png)$/i) 
              ? `<img src="http://localhost:3000${documentUrl}" alt="Document" class="preview-image"/>` 
              : `<a href="http://localhost:3000${documentUrl}" target="_blank" class="btn btn-secondary">📄 View PDF</a>`
            }
          </div>
        ` : `<p style="color:#94a3b8; font-style:italic; padding:1rem; background:#f8fafc; border-radius:8px;">No document uploaded</p>`}

        <div class="form-row" style="margin-top:1.5rem;">
          <label>Status</label>
          <select id="reviewStatus" class="form-input">
            <option value="Cleared">✓ Cleared</option>
            <option value="On Hold">⏸ On Hold</option>
            <option value="Pending">⏳ Pending</option>
          </select>
        </div>

        <div class="form-row">
          <label>Due Amount (৳)</label>
          <input type="number" id="reviewDueAmount" class="form-input" value="0" min="0" step="0.01"/>
        </div>

        <div class="form-row">
          <label>Comment / Reason</label>
          <textarea id="reviewComment" class="form-input" rows="3" placeholder="Add notes..."></textarea>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        <button class="btn btn-primary" onclick="submitReview(${id})">Submit Review</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
};

window.submitReview = async (id) => {
  const status = document.getElementById('reviewStatus').value;
  const dueAmount = parseFloat(document.getElementById('reviewDueAmount').value) || 0;
  const comment = document.getElementById('reviewComment').value.trim();

  try {
    await api.patch(`/api/staff/clearance-requests/${id}`, {
      status,
      dueAmount,
      comment
    });

    alert('✓ Review submitted!');
    document.querySelector('.modal-overlay').remove();
    location.reload();
    
  } catch (err) {
    alert('Failed: ' + err.message);
  }
};

loadStaffDashboard();

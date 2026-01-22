import { requireAuth, getMe } from "../auth.js";
import { api } from "../api.js";
import { createSidebar } from "../components/sidebar.js";

if (!localStorage.getItem("authToken")) {
  window.location.href = "/login.html";
  throw new Error("No token");
}

let charts = {};

async function loadAdminDashboard() {
  const user = await requireAuth("admin");
  if (!user) return;

  const main = document.querySelector("main");
  main.innerHTML = "";

  // Sidebar
  const sidebar = createSidebar(user, [
    { id: "dashboard", title: "Dashboard", icon: "📊" },
    { id: "users", title: "Manage Users", icon: "👥" },
    { id: "departments", title: "Departments", icon: "🏢" }
  ], "dashboard");

  // Main content area
  const content = document.createElement("div");
  content.className = "main-content";

  main.appendChild(sidebar);
  main.appendChild(content);

  // Page navigation
  sidebar.addEventListener("pagechange", async (e) => {
    switch (e.detail.page) {
      case "dashboard": await loadDashboardPage(content); break;
      case "users": await loadUsersPage(content); break;
      case "departments": await loadDepartmentsPage(content); break;
    }
  });

  // Load default
  await loadDashboardPage(content);
}

// ========== DASHBOARD PAGE ==========

async function loadDashboardPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Clearance Operations</h1>
        <p class="subtitle">Monitor applications, department performance, and recent activity.</p>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-icon blue">👨‍🎓</div>
        <div class="kpi-content">
          <div class="kpi-value" id="total-students">-</div>
          <div class="kpi-label">Total Students</div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon green">👔</div>
        <div class="kpi-content">
          <div class="kpi-value" id="total-staff">-</div>
          <div class="kpi-label">Staff Members</div>
        </div>
      </div>

      <div class="kpi-card highlight">
        <div class="kpi-icon purple">📋</div>
        <div class="kpi-content">
          <div class="kpi-value" id="total-requests">-</div>
          <div class="kpi-label">Total Requests</div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon orange">⏳</div>
        <div class="kpi-content">
          <div class="kpi-value" id="pending-requests">-</div>
          <div class="kpi-label">Pending</div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon red">🔴</div>
        <div class="kpi-content">
          <div class="kpi-value" id="on-hold-requests">-</div>
          <div class="kpi-label">On Hold</div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon teal">✅</div>
        <div class="kpi-content">
          <div class="kpi-value" id="cleared-requests">-</div>
          <div class="kpi-label">Cleared</div>
        </div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="chart-card">
        <h3>Requests by Status</h3>
        <canvas id="statusChart"></canvas>
      </div>

      <div class="chart-card">
        <h3>Department Performance</h3>
        <canvas id="deptChart"></canvas>
      </div>
    </div>
  `;

  await loadAnalytics();
}

async function loadAnalytics() {
  try {
    const data = await api.get("/api/admin/analytics");
    document.getElementById("total-students").textContent = data.total_students;
    document.getElementById("total-staff").textContent = data.total_staff;
    document.getElementById("total-requests").textContent = data.total_requests;
    document.getElementById("pending-requests").textContent = data.pending_requests;
    document.getElementById("on-hold-requests").textContent = data.on_hold_requests;
    document.getElementById("cleared-requests").textContent = data.cleared_requests;

    await renderCharts(data);
  } catch (err) {
    console.error("Analytics failed:", err);
  }
}

async function renderCharts(data) {
  // Status Pie Chart
  const statusCtx = document.getElementById("statusChart");
  if (charts.statusChart) charts.statusChart.destroy();
  
  charts.statusChart = new Chart(statusCtx, {
    type: 'doughnut',
    data: {
      labels: ['Pending', 'On Hold', 'Cleared'],
      datasets: [{
        data: [data.pending_requests, data.on_hold_requests, data.cleared_requests],
        backgroundColor: ['#f59e0b', '#ef4444', '#10b981'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });

  // Department Bar Chart
  const deptData = await api.get("/api/admin/analytics/status");
  const deptCtx = document.getElementById("deptChart");
  if (charts.deptChart) charts.deptChart.destroy();

  charts.deptChart = new Chart(deptCtx, {
    type: 'bar',
    data: {
      labels: deptData.items.map(d => d.department),
      datasets: [
        {
          label: 'Pending',
          data: deptData.items.map(d => d.pending),
          backgroundColor: '#f59e0b'
        },
        {
          label: 'On Hold',
          data: deptData.items.map(d => d.on_hold),
          backgroundColor: '#ef4444'
        },
        {
          label: 'Cleared',
          data: deptData.items.map(d => d.cleared),
          backgroundColor: '#10b981'
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      },
      scales: {
        x: { stacked: false },
        y: { beginAtZero: true, stacked: false }
      }
    }
  });
}

// ========== USERS PAGE ==========

async function loadUsersPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <h1>Manage Users</h1>
      <p class="subtitle">Create and manage students, staff, and admin accounts.</p>
    </div>

    <div class="card">
      <h3>Add New User</h3>
      <div class="form-grid">
        <input id="new-username" placeholder="Username" required>
        <input id="new-password" type="password" placeholder="Password" required>
        <select id="new-role" required>
          <option value="">Select Role</option>
          <option value="student">Student</option>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
        <select id="new-dept">
          <option value="">No Department</option>
        </select>
        <button class="btn btn-primary" id="createUserBtn">Create User</button>
      </div>
    </div>

    <div class="card">
      <h3>All Users</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Role</th>
              <th>Department</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="users-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  await populateDepartments();
  await loadUsersTable();
  document.getElementById("createUserBtn").onclick = createUser;
}

async function populateDepartments() {
  try {
    const depts = await api.get("/api/admin/departments");
    const select = document.getElementById("new-dept");
    select.innerHTML = '<option value="">No Department</option>';
    depts.items.forEach(dept => {
      select.innerHTML += `<option value="${dept.id}">${dept.name}</option>`;
    });
  } catch (err) {
    console.error("Load depts failed:", err);
  }
}

async function loadUsersTable() {
  try {
    const data = await api.get("/api/admin/users");
    const tbody = document.getElementById("users-tbody");
    
    tbody.innerHTML = data.items
      .filter(u => u.role !== 'admin')
      .map(user => `
        <tr>
          <td>${user.id}</td>
          <td>${user.username}</td>
          <td><span class="badge badge-${user.role}">${user.role}</span></td>
          <td>${user.department_name || '-'}</td>
          <td>${new Date(user.created_at).toLocaleDateString()}</td>
          <td>
            <button class="btn btn-small btn-danger delete-btn" data-id="${user.id}">Delete</button>
          </td>
        </tr>
      `).join('');

    tbody.querySelectorAll(".delete-btn").forEach(btn => {
      btn.onclick = () => deleteUser(Number(btn.dataset.id));
    });
  } catch (err) {
    console.error("Load users failed:", err);
  }
}

async function createUser() {
  const username = document.getElementById("new-username").value.trim();
  const password = document.getElementById("new-password").value;
  const role = document.getElementById("new-role").value;
  const departmentId = document.getElementById("new-dept").value || null;

  if (!username || !password || !role) return alert("Fill all fields");

  try {
    await api.post("/api/admin/users", { username, password, role, departmentId });
    document.getElementById("new-username").value = "";
    document.getElementById("new-password").value = "";
    document.getElementById("new-role").value = "";
    await loadUsersTable();
    alert("✅ User created!");
  } catch (err) {
    alert("Failed: " + err.message);
  }
}

async function deleteUser(userId) {
  if (!confirm("Delete this user?")) return;
  try {
    await api.delete(`/api/admin/users/${userId}`);
    await loadUsersTable();
  } catch (err) {
    alert("Delete failed: " + err.message);
  }
}

// ========== DEPARTMENTS PAGE ==========

async function loadDepartmentsPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <h1>Departments</h1>
      <p class="subtitle">View and manage departments.</p>
    </div>

    <div class="card">
      <h3>All Departments</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr><th>ID</th><th>Name</th><th>Staff Count</th></tr>
          </thead>
          <tbody id="dept-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  const depts = await api.get("/api/admin/departments");
  document.getElementById("dept-tbody").innerHTML = depts.items.map(d => `
    <tr>
      <td>${d.id}</td>
      <td>${d.name}</td>
      <td>-</td>
    </tr>
  `).join('');
}

loadAdminDashboard();

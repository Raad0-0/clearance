import { api } from "../../api.js";
import { createDepartmentInfoCard } from "../../components/departmentCard.js";

export async function loadDashboardPage(container, user) {
  const data = await api.get("/api/student/clearance");
  const items = data.items || [];

  const clearedCount = items.filter(i => i.status === 'Cleared').length;
  const totalDepts = items.length;
  const progressPercent = totalDepts > 0 ? Math.round((clearedCount / totalDepts) * 100) : 0;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Welcome, ${user.username} 👋</h1>
        <p class="subtitle">Track your academic progress, clearance status, and service requests in one place.</p>
      </div>
    </div>

    <!-- Side by side summary cards -->
    <div class="summary-grid">
      <!-- Academic Summary Card -->
      <div class="summary-card academic">
        <h3>Academic Summary</h3>
        <div class="summary-content">
          <div class="program-info">
            <span class="program-name">BSc in Computer Science & Engineering</span>
          </div>
          
          <div class="metric-section">
            <div class="metric-label">
              <span>Credits Completed</span>
              <span class="metric-value">110 / 130</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill academic-fill" style="width: 85%">
                <span class="progress-text">85%</span>
              </div>
            </div>
          </div>

          <div class="gpa-grid">
            <div class="gpa-box">
              <span class="gpa-label">CGPA</span>
              <span class="gpa-value">3.75</span>
            </div>
            <div class="gpa-box">
              <span class="gpa-label">Last Term GPA</span>
              <span class="gpa-value">3.82</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Clearance Status Card -->
      <div class="summary-card clearance">
        <h3>Clearance Status</h3>
        <div class="summary-content">
          <div class="status-header">
            <span class="status-badge-large ${progressPercent === 100 ? 'complete' : 'in-progress'}">
              ${progressPercent === 100 ? '✅ Complete' : '⏳ In Progress'}
            </span>
            <span class="applied-date">Applied: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
          </div>

          <div class="metric-section">
            <div class="metric-label">
              <span>Department Progress</span>
              <span class="metric-value">${clearedCount} / ${totalDepts}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill clearance-fill" style="width: ${progressPercent}%">
                <span class="progress-text">${progressPercent}%</span>
              </div>
            </div>
          </div>

          <button class="btn btn-primary btn-full" id="viewClearanceBtn">
            <span>View clearance details</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Department-wise Status -->
    <div class="section-header">
      <h2>Department-wise Status</h2>
      <p class="section-subtitle">Quick overview of your clearance status across all departments</p>
    </div>

    <div class="dept-grid" id="deptCardsContainer"></div>
  `;

  // Render info-only cards
  const deptContainer = container.querySelector("#deptCardsContainer");
  items.forEach(item => {
    const card = createDepartmentInfoCard(item);
    deptContainer.appendChild(card);
  });

  document.getElementById("viewClearanceBtn").addEventListener("click", () => {
    document.querySelector('[data-page="clearance"]').click();
  });
}

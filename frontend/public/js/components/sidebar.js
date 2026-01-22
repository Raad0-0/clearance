import { logout } from "../auth.js";

export function createSidebar(user, pages, activePage = "dashboard") {
  const sidebar = document.createElement("aside");
  sidebar.className = "sidebar";
  
  sidebar.innerHTML = `
    <div class="sidebar-header">
      <div class="logo">
        <div class="logo-icon">📋</div>
        <span class="logo-text">UIU Clearance</span>
      </div>
    </div>

    <div class="user-profile">
      <div class="user-avatar">${user.username.charAt(0).toUpperCase()}</div>
      <div class="user-info">
        <div class="user-name">${user.username}</div>
        <div class="user-role">${user.departmentName || user.role}</div>
      </div>
    </div>

    <nav class="sidebar-nav">
      ${pages.map(page => `
        <button class="sidebar-btn ${page.id === activePage ? 'active' : ''}" 
                data-page="${page.id}">
          <span class="btn-icon">${page.icon}</span>
          <span class="btn-text">${page.title}</span>
        </button>
      `).join('')}
    </nav>

    <div class="sidebar-footer">
      <button class="sidebar-btn logout-btn" id="sidebarLogout">
        <span class="btn-icon">🚪</span>
        <span class="btn-text">Logout</span>
      </button>
    </div>
  `;

  // Page switching
  sidebar.addEventListener("click", (e) => {
    const btn = e.target.closest(".sidebar-btn");
    if (btn && btn.dataset.page) {
      sidebar.querySelector(".sidebar-btn.active")?.classList.remove("active");
      btn.classList.add("active");
      
      sidebar.dispatchEvent(new CustomEvent("pagechange", {
        detail: { page: btn.dataset.page }
      }));
    }
  });

  // Logout
  sidebar.querySelector("#sidebarLogout").addEventListener("click", async () => {
    await logout();
    window.location.href = "/login.html";
  });

  return sidebar;
}

import { logout } from "../auth.js";

export function createNavbar({ title, user, isStaff = false }) {
  const nav = document.createElement("nav");
  nav.className = isStaff ? "navbar staff" : "navbar";

  nav.innerHTML = `
    <h1>${title}</h1>
    <div class="navbar-right">
      ${user ? `<span class="navbar-user">${user.username} (${user.role})</span>` : ""}
      ${user ? `<button class="btn btn-white" id="logoutBtn">Logout</button>` : ""}
    </div>
  `;

  if (user) {
    nav.querySelector("#logoutBtn").addEventListener("click", async () => {
      await logout();
      window.location.href = "/login.html";
    });
  }

  return nav;
}

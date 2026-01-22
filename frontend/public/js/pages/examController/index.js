import { requireAuth } from "../../auth.js";
import { createSidebar } from "../../components/sidebar.js";
import { loadServiceRequestsPage } from "./serviceRequests.js";

if (!localStorage.getItem("authToken")) {
  window.location.href = "/login.html";
  throw new Error("No token");
}

async function init() {
  const user = await requireAuth("staff");
  if (!user) return;

  // Enforce department restriction
  if (user.departmentId !== 5) {
    alert("Access denied: This page is only for Exam Controller staff");
    window.location.href = "/staff.html";
    return;
  }

  const main = document.querySelector("main");
  main.innerHTML = "";

  const pages = [
    { id: "service-requests", title: "Service Requests", icon: "📋" },
  ];

  const sidebar = createSidebar(user, pages, "service-requests");
  const content = document.createElement("div");
  content.className = "main-content";

  main.appendChild(sidebar);
  main.appendChild(content);

  // Only one page for exam controller
  sidebar.addEventListener("pagechange", async () => {
    await loadServiceRequestsPage(content, user);
  });

  // Load default page
  await loadServiceRequestsPage(content, user);
}

init();

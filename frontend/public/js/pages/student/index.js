import { requireAuth } from "../../auth.js";
import { createSidebar } from "../../components/sidebar.js";
import { loadDashboardPage } from "./dashboard.js";
import { loadClearancePage } from "./clearance.js";
import { loadServicesPage } from "./services.js";
import { loadBookingPage } from "./booking.js";

if (!localStorage.getItem("authToken")) {
  window.location.href = "/login.html";
  throw new Error("No token");
}

async function init() {
  const user = await requireAuth("student");
  if (!user) return;

  const main = document.querySelector("main");
  main.innerHTML = "";

  // Sidebar
  const sidebar = createSidebar(user, [
    { id: "dashboard", title: "Dashboard", icon: "📊" },
    { id: "clearance", title: "Clearance Status", icon: "✅" },
    { id: "services", title: "Services", icon: "🛎️" },
    { id: "booking", title: "Slot Booking", icon: "📅" }
  ], "dashboard");

  // Main content area
  const content = document.createElement("div");
  content.className = "main-content";

  main.appendChild(sidebar);
  main.appendChild(content);

  // Page routing
  sidebar.addEventListener("pagechange", async (e) => {
    switch (e.detail.page) {
      case "dashboard": 
        await loadDashboardPage(content, user); 
        break;
      case "clearance": 
        await loadClearancePage(content, user); 
        break;
      case "services": 
        await loadServicesPage(content); 
        break;
      case "booking": 
        await loadBookingPage(content); 
        break;
    }
  });

  // Load default page
  await loadDashboardPage(content, user);
}

init();

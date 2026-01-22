import { requireAuth } from "../auth.js";
import { api } from "../api.js";
import { createNavbar } from "../components/navbar.js";

// At very top of file, before load*Dashboard()
if (!localStorage.getItem("authToken")) {
  window.location.href = "/login.html";
  throw new Error("No token");
}

async function loadDashboard() {
  const user = await requireAuth("student");
  if (!user) return;

  const app = document.getElementById("app");
  if (!app) {
    console.error("Target container #app not found");
    return;
  }

  // 1. Initialize the layout if it hasn't been done yet
  // This prevents the navbar from being re-added every time you refresh the data
  if (!document.getElementById("dashboard-content")) {
    app.innerHTML = ""; // Clear initial state
    app.prepend(createNavbar({ title: "Student Clearance Dashboard", user }));

    const contentArea = document.createElement("div");
    contentArea.id = "dashboard-content";
    app.appendChild(contentArea);
  }

  try {
    // 2. Load data
    const data = await api.get("/api/student/clearance");
    renderDashboard(data.items);
  } catch (err) {
    console.error("Failed to load dashboard data:", err);
    document.getElementById("dashboard-content").innerHTML =
      `<p class="error">Error loading data.</p>`;
  }
}

function renderDashboard(items) {
  const content = document.getElementById("dashboard-content");
  if (!content) return;

  // We use the content container so the Navbar (which is a sibling) stays untouched
  content.innerHTML = `
    <div class="dashboard">
      <h2>Clearance Status</h2>
      <div class="status-grid">
        ${items
          .map(
            (item) => `
          <div class="status-card ${item.isSubmitted ? "submitted" : "pending"}">
            <h3>${item.departmentName}</h3>
            ${
              item.isSubmitted
                ? `
              <div class="status ${item.status?.toLowerCase()}">
                ${item.status || "Pending"}
              </div>
              ${
                item.dueAmount > 0
                  ? `
                <div class="due">Due: ৳${item.dueAmount}</div>
              `
                  : ""
              }
              <div class="comment">${item.comment || "No comment"}</div>
            `
                : `
              <button class="btn btn-primary submit-btn" data-dept="${item.departmentId}">
                Submit Request
              </button>
            `
            }
          </div>
        `,
          )
          .join("")}
      </div>
    </div>
  `;

  // Attach event listeners to the buttons
  content.querySelectorAll(".submit-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const deptId = Number(btn.dataset.dept);
      try {
        btn.disabled = true;
        btn.innerText = "Submitting...";

        await api.post(`/api/student/submit/${deptId}`);
        loadDashboard(); // Reload the data
      } catch (err) {
        alert("Submit failed: " + err.message);
        btn.disabled = false;
        btn.innerText = "Submit Request";
      }
    });
  });
}

// Initial call
loadDashboard();

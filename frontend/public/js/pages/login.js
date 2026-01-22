import { login, getMe } from "../auth.js";
const app = document.getElementById("app");

function render(message = "", type = "info") {
  app.innerHTML = `
    <div class="login-wrap">
      <div class="login-card">
        <h1>Login</h1>
        <p class="subtitle">Enter your university credentials</p>
        
        <form id="loginForm">
          <div class="form-row">
            <label>Username</label>
            <input id="username" name="username" type="text" required autofocus>
          </div>

          <div class="form-row">
            <label>Password</label>
            <input id="password" name="password" type="password" required>
          </div>

          <button type="submit" class="btn btn-primary" style="width:100%;">Sign In</button>
          
          ${message ? `<div class="msg msg-${type}">${message}</div>` : 
            `<div class="msg msg-info">Demo: student1/1234, accounts_staff/1234, admin/1234</div>`}
        </form>
      </div>
    </div>
  `;

  const form = app.querySelector("#loginForm");
  form.addEventListener("submit", handleLogin);
}

async function handleLogin(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const username = formData.get("username");
  const password = formData.get("password");

  if (!username || !password) {
    render("Please fill all fields", "error");
    return;
  }

  try {
    const data = await login(username, password);
    
    if (data.token) localStorage.setItem("authToken", data.token);
    
    e.target.reset();
    
    // Route based on role AND department
    const user = data.user;
    
    if (user.role === "student") {
      window.location.href = "/student.html";
    } 
    else if (user.role === "admin") {
      window.location.href = "/admin.html";
    } 
    else if (user.role === "staff") {
      // Check if Exam Controller (dept 5)
      if (user.departmentId === 5) {
        window.location.href = "/examController.html";  // ← NEW PAGE
      } else {
        window.location.href = "/staff.html";  // ← Regular staff
      }
    }
    else {
      render(`Unknown role: ${user.role}`, "error");
    }
  } catch (err) {
    render("Login failed: " + err.message, "error");
  }
}

// Auto-redirect if logged in
(async () => {
  try {
    const user = await getMe();
    if (user) {
      if (user.role === "student") {
        window.location.href = "/student.html";
      }
      else if (user.role === "admin") {
        window.location.href = "/admin.html";
      }
      else if (user.role === "staff") {
        if (user.departmentId === 5) {
          window.location.href = "/examController.html";
        } else {
          window.location.href = "/staff.html";
        }
      }
      return;
    }
  } catch (e) {
    localStorage.removeItem("authToken");
  }
  render();
})();

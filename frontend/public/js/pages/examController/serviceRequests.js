import { api } from "../../auth.js";

export async function loadServiceRequestsPage(container, user) {
  container.innerHTML = `
    <div class="page-header">
      <h2>Service Requests</h2>
      <p>Approve or reject student service document requests</p>
    </div>
    <div id="requests-list">Loading...</div>
  `;

  try {
    const response = await api.get("/api/exam-controller/pending-requests");
    renderRequests(response.data || []);
  } catch (err) {
    container.querySelector("#requests-list").innerHTML = 
      `<div class="error">Failed to load requests: ${err.message}</div>`;
  }
}

function renderRequests(requests) {
  const list = document.getElementById("requests-list");
  
  if (requests.length === 0) {
    list.innerHTML = '<p class="empty-state">No service requests yet</p>';
    return;
  }

  // Group by status
  const pending = requests.filter(r => r.status === 'Pending');
  const approved = requests.filter(r => r.status === 'Approved');
  const rejected = requests.filter(r => r.status === 'Rejected');

  list.innerHTML = `
    ${renderSection('Pending Requests', pending, true)}
    ${renderSection('Approved Requests', approved, false)}
    ${renderSection('Rejected Requests', rejected, false)}
  `;
}

function renderSection(title, requests, showActions) {
  if (requests.length === 0) return '';

  return `
    <div class="request-section">
      <h3>${title} (${requests.length})</h3>
      ${requests.map(req => `
        <div class="request-card">
          <div class="request-header">
            <strong>${req.studentName || `Student #${req.studentId}`}</strong>
            <span class="badge badge-${req.status.toLowerCase()}">${req.status}</span>
          </div>
          <div class="request-body">
            <p><strong>Service Type:</strong> ${req.serviceType}</p>
            <p><strong>Requested:</strong> ${new Date(req.createdAt).toLocaleDateString()}</p>
            <p><strong>Expected Date:</strong> ${new Date(req.expectedDate).toLocaleDateString()}</p>
            ${req.comment ? `<p><strong>Comment:</strong> ${req.comment}</p>` : ''}
          </div>
          ${showActions ? `
            <div class="request-actions">
              <button class="btn btn-success" onclick="handleApprove(${req.id})">✓ Approve</button>
              <button class="btn btn-danger" onclick="handleReject(${req.id})">✗ Reject</button>
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

// Global handlers for onclick
window.handleApprove = async (id) => {
  if (!confirm("Approve this service request?")) return;
  
  try {
    await api.post(`/api/exam-controller/review-request/${id}`, { 
      action: 'approve',
      comment: 'Approved by Exam Controller'
    });
    alert("Request approved successfully!");
    location.reload();
  } catch (err) {
    alert("Failed to approve: " + err.message);
  }
};

window.handleReject = async (id) => {
  const comment = prompt("Reason for rejection:");
  if (!comment) return;
  
  try {
    await api.post(`/api/exam-controller/review-request/${id}`, { 
      action: 'reject',
      comment
    });
    alert("Request rejected");
    location.reload();
  } catch (err) {
    alert("Failed to reject: " + err.message);
  }
};

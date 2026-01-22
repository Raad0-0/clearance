export function createServiceCard(service, onRequest) {
  const card = document.createElement("div");
  card.className = "service-card";

  card.innerHTML = `
    <div class="service-header">
      <h4 class="service-title">${service.name}</h4>
      <span class="service-turnaround">${service.turnaround} working day(s)</span>
    </div>

    <div class="service-details">
      <div class="detail-item">
        <span class="detail-label">Fee</span>
        <span class="detail-value">Tk ${service.fee}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Description</span>
        <span class="detail-desc">${service.description || 'Official academic document'}</span>
      </div>
    </div>

    <button class="btn btn-primary btn-block btn-request" data-service="${service.id}">
      <span class="btn-icon">📋</span>
      <span>Request</span>
    </button>
  `;

  const requestBtn = card.querySelector(".btn-request");
  requestBtn.addEventListener("click", async () => {
    requestBtn.disabled = true;
    requestBtn.innerHTML = '<span class="loading-spinner">⏳</span><span>Requesting...</span>';
    try {
      await onRequest(service.id);
    } catch (err) {
      alert("Request failed: " + err.message);
      requestBtn.disabled = false;
      requestBtn.innerHTML = '<span class="btn-icon">📋</span><span>Request</span>';
    }
  });

  return card;
}

export function createServiceRequestRow(request, onDownload, onCancel) {
  const row = document.createElement("tr");
  
  const statusClass = request.status?.toLowerCase() || 'pending';
  const statusIcon = request.status === 'Approved' ? '✅' : 
                     request.status === 'Rejected' ? '❌' : 
                     request.status === 'Pending' ? '⏳' : 
                     request.status === 'Cancelled' ? '🚫' : '📋';

  const statusHTML = `<span class="status-badge ${statusClass}">${statusIcon} ${request.status || 'Pending'}</span>`;

  let actionHTML = '';
  if (request.status === 'Approved') {
    actionHTML = `
      <button class="btn btn-sm btn-success btn-download" data-request="${request.id}">
        <span>📥 Download PDF</span>
      </button>
    `;
  } else if (request.status === 'Pending') {
    actionHTML = `
      <button class="btn btn-sm btn-outline btn-cancel" data-request="${request.id}">
        <span>Cancel</span>
      </button>
    `;
  } else {
    actionHTML = '<span class="text-muted">—</span>';
  }

  row.innerHTML = `
    <td>${request.serviceType}</td>
    <td>${new Date(request.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
    <td>${statusHTML}</td>
    <td>${request.expectedDate ? new Date(request.expectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</td>
    <td class="action-cell">${actionHTML}</td>
  `;

  if (request.status === 'Approved') {
    const downloadBtn = row.querySelector(".btn-download");
    downloadBtn.addEventListener("click", async () => {
      downloadBtn.disabled = true;
      downloadBtn.innerHTML = '<span>🔄 Generating...</span>';
      try {
        await onDownload(request.id);
      } catch (err) {
        alert("Download failed: " + err.message);
      } finally {
        downloadBtn.disabled = false;
        downloadBtn.innerHTML = '<span>📥 Download PDF</span>';
      }
    });
  } else if (request.status === 'Pending') {
    const cancelBtn = row.querySelector(".btn-cancel");
    cancelBtn.addEventListener("click", async () => {
      if (confirm("Are you sure you want to cancel this request?")) {
        cancelBtn.disabled = true;
        try {
          await onCancel(request.id);
        } catch (err) {
          alert("Cancel failed: " + err.message);
        } finally {
          cancelBtn.disabled = false;
        }
      }
    });
  }

  return row;
}

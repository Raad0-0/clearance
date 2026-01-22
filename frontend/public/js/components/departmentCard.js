// Read-only card for dashboard overview
export function createDepartmentInfoCard(item) {
  const card = document.createElement("div");
  card.className = "dept-card info-only";

  const statusClass = item.status?.toLowerCase().replace(' ', '-') || 'not-submitted';
  const statusIcon = item.status === 'Cleared' ? '✅' : 
                     item.status === 'On Hold' ? '🔴' : 
                     item.status === 'Pending' ? '⏳' : '📋';

  card.innerHTML = `
    <div class="dept-card-header">
      <div class="dept-info">
        <h4 class="dept-name">${item.departmentName}</h4>
        <span class="dept-updated">Updated: ${new Date(item.updatedAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
      </div>
      <div class="status-badge ${statusClass}">
        <span class="status-icon">${statusIcon}</span>
        <span class="status-text">${item.status || 'Not Submitted'}</span>
      </div>
    </div>

    <div class="dept-card-body compact">
      ${item.dueAmount > 0 ? `
        <div class="info-row">
          <span class="info-label">💳 Outstanding Dues</span>
          <span class="info-value dues">Tk ${parseFloat(item.dueAmount).toFixed(2)}</span>
        </div>
      ` : `
        <div class="info-row">
          <span class="info-label">💰 Outstanding Dues</span>
          <span class="info-value success">No dues</span>
        </div>
      `}
      
      ${item.comment ? `
        <div class="info-row comment">
          <span class="comment-text">💬 ${item.comment}</span>
        </div>
      ` : ''}
    </div>
  `;

  return card;
}

// Interactive card for clearance page with upload
export function createDepartmentActionCard(item, onSubmit, onUpload) {
  const card = document.createElement("div");
  card.className = "dept-card interactive";

  const statusClass = item.status?.toLowerCase().replace(' ', '-') || 'not-submitted';
  const statusIcon = item.status === 'Cleared' ? '✅' : 
                     item.status === 'On Hold' ? '🔴' : 
                     item.status === 'Pending' ? '⏳' : '📋';

  const isSubmitted = item.isSubmitted || false;
  const canResubmit = isSubmitted && (item.status === 'Pending' || item.status === 'On Hold');

  card.innerHTML = `
    <div class="dept-card-header">
      <div class="dept-info">
        <h4 class="dept-name">${item.departmentName}</h4>
        <span class="dept-updated">Last updated: ${new Date(item.updatedAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
      </div>
      <div class="status-badge ${statusClass}">
        <span class="status-icon">${statusIcon}</span>
        <span class="status-text">${item.status || 'Not Submitted'}</span>
      </div>
    </div>

    <div class="dept-card-body">
      <div class="dept-details">
        <div class="detail-row">
          <span class="detail-label">Department</span>
          <span class="detail-value">${item.departmentName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Outstanding dues</span>
          <span class="detail-value ${item.dueAmount > 0 ? 'dues' : 'success'}">
            ${item.dueAmount > 0 ? `Tk ${parseFloat(item.dueAmount).toFixed(2)}` : 'No dues'}
          </span>
        </div>
        ${item.documentUrl ? `
          <div class="detail-row">
            <span class="detail-label">Uploaded Document</span>
            <span class="detail-value">
              <a href="http://localhost:3000${item.documentUrl}" target="_blank" class="doc-link">
                📄 View Document
              </a>
            </span>
          </div>
        ` : ''}
      </div>

      ${item.comment ? `
        <div class="comment-section">
          <div class="comment-icon">💬</div>
          <div class="comment-content">
            <span class="comment-label">Comment from ${item.departmentName}</span>
            <p class="comment-text">${item.comment}</p>
          </div>
        </div>
      ` : ''}

      <div class="action-section">
        ${!isSubmitted ? `
          <button class="btn btn-primary btn-submit" data-dept="${item.departmentId}">
            <span class="btn-icon">📤</span>
            <span class="btn-text">Submit Request</span>
          </button>
        ` : item.status === 'Cleared' ? `
          <div class="cleared-message">
            <span class="cleared-icon">✓</span>
            <span class="cleared-text">Clearance Approved</span>
          </div>
        ` : `
          <div class="upload-area">
            ${canResubmit ? `
              <button class="btn btn-primary btn-resubmit" data-dept="${item.departmentId}">
                <span class="btn-icon">🔄</span>
                <span class="btn-text">Resubmit with Document</span>
              </button>
            ` : `
              <button class="btn btn-secondary btn-upload" data-dept="${item.departmentId}">
                <span class="btn-icon">📎</span>
                <span class="btn-text">Upload document</span>
              </button>
            `}
          </div>
        `}
      </div>
    </div>
  `;

  // Bind initial submit button
  const submitBtn = card.querySelector(".btn-submit");
  if (submitBtn) {
    submitBtn.addEventListener("click", () => {
      openSubmitModal(item.departmentId, item.departmentName, false, onSubmit, onUpload);
    });
  }

  // Bind resubmit button
  const resubmitBtn = card.querySelector(".btn-resubmit");
  if (resubmitBtn) {
    resubmitBtn.addEventListener("click", () => {
      openSubmitModal(item.departmentId, item.departmentName, true, onSubmit, onUpload);
    });
  }

  // Bind upload-only button
  const uploadBtn = card.querySelector(".btn-upload");
  if (uploadBtn) {
    uploadBtn.addEventListener("click", () => {
      openSubmitModal(item.departmentId, item.departmentName, true, onSubmit, onUpload);
    });
  }

  return card;
}

// Modal for submission with optional file upload
function openSubmitModal(departmentId, departmentName, isResubmit, onSubmit, onUpload) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2>${isResubmit ? '🔄 Resubmit' : '📤 Submit'} Clearance - ${departmentName}</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      
      <div class="modal-body">
        <form id="submitClearanceForm">
          <div class="form-row">
            <label>Upload Supporting Document (Optional)</label>
            <p class="form-help">
              Upload any documents requested by the department (PDF, JPG, PNG - Max 5MB)
            </p>
            <input 
              type="file" 
              id="documentFile" 
              class="form-input" 
              accept=".pdf,.jpg,.jpeg,.png"
            />
            <div id="filePreview" class="file-preview"></div>
          </div>

          <div class="info-box">
            <strong>📌 Note:</strong> 
            ${isResubmit 
              ? 'You can upload a new document or resubmit without changes. The department staff will review your updated request.' 
              : 'Once submitted, the department staff will review your request. You can track the status on this page.'
            }
          </div>
        </form>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">
          Cancel
        </button>
        <button class="btn btn-primary" id="submitBtn">
          ${isResubmit ? 'Resubmit' : 'Submit'}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // File preview
  const fileInput = modal.querySelector('#documentFile');
  const filePreview = modal.querySelector('#filePreview');
  
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit. Please choose a smaller file.');
        fileInput.value = '';
        filePreview.innerHTML = '';
        return;
      }

      filePreview.innerHTML = `
        <div class="file-info">
          <span class="file-icon">📄</span>
          <span class="file-name">${file.name}</span>
          <span class="file-size">(${(file.size / 1024).toFixed(1)} KB)</span>
          <button type="button" class="file-remove" onclick="document.getElementById('documentFile').value=''; this.closest('.file-preview').innerHTML='';">×</button>
        </div>
      `;
    } else {
      filePreview.innerHTML = '';
    }
  });

  // Submit handler
  const submitBtn = modal.querySelector('#submitBtn');
  submitBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading-spinner">⏳</span> Submitting...';

    try {
      if (file) {
        // Upload with file
        await onUpload(departmentId, file);
      } else {
        // Submit without file
        await onSubmit(departmentId);
      }
      
      modal.remove();
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = isResubmit ? 'Resubmit' : 'Submit';
      console.error('Submission error:', err);
      // Don't show alert here - let the calling function handle it
    }
  });
}

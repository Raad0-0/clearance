import { api } from "../../auth.js"; // ← Use auth.js where api is exported
import { createDepartmentActionCard } from "../../components/departmentCard.js";

export async function loadClearancePage(container, user) {
  try {
    const data = await api.get("/api/student/clearance-status");
    const items = data.data || [];

    container.innerHTML = `
      <div class="page-header">
        <div class="header-content">
          <div>
            <span class="breadcrumb">CLEARANCE</span>
            <h1>Department Clearance Status</h1>
            <p class="subtitle">Review department-wise status, dues, and comments required to complete your clearance.</p>
          </div>
        </div>
      </div>

      <div class="dept-grid" id="deptCardsContainer"></div>
    `;

    const deptContainer = container.querySelector("#deptCardsContainer");
    
    if (items.length === 0) {
      deptContainer.innerHTML = '<p style="text-align:center; padding:2rem; color:#64748b;">No clearance requests available</p>';
      return;
    }

    items.forEach(item => {
      const card = createDepartmentActionCard(
        item,
        // Submit handler
        async (deptId) => {
          try {
            await api.post(`/api/student/submit-clearance/${deptId}`, {});
            alert('✓ Clearance submitted successfully!');
            location.reload();
          } catch (err) {
            alert('Submission failed: ' + err.message);
          }
        },
        // Upload handler with file
        async (deptId, file) => {
          if (!file) {
            alert('Please select a file to upload');
            return;
          }

          const formData = new FormData();
          formData.append('document', file);

          try {
            const response = await fetch(`http://localhost:3000/api/student/submit-clearance/${deptId}`, {
              method: 'POST',
              headers: {
                'X-Auth-Token': localStorage.getItem('authToken')
              },
              body: formData
            });

            if (!response.ok) {
              const error = await response.json();
              throw new Error(error.error || 'Upload failed');
            }

            const result = await response.json();
            alert('✓ Document uploaded and clearance submitted!');
            location.reload();

          } catch (err) {
            alert('Upload failed: ' + err.message);
          }
        }
      );
      deptContainer.appendChild(card);
    });

  } catch (err) {
    container.innerHTML = `<div class="error">Failed to load clearance status: ${err.message}</div>`;
  }
}

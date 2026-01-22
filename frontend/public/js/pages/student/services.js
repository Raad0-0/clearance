import { api } from "../../auth.js";  // ← Changed from api.js to auth.js
import { createServiceCard, createServiceRequestRow } from "../../components/serviceCard.js";

export async function loadServicesPage(container, user) {
  try {
    const servicesData = await api.get("/api/services/list");
    const requestsData = await api.get("/api/student/service-requests");
    
    const services = servicesData.data || [];
    const requests = requestsData.data || [];
    const clearanceComplete = requestsData.clearanceComplete || false;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Service Requests</h1>
          <p class="subtitle">Request official academic documents once your clearance is complete.</p>
        </div>
      </div>

      ${!clearanceComplete ? `
        <div class="alert alert-warning">
          <span class="alert-icon">⚠️</span>
          <span class="alert-message">Complete clearance from all departments before requesting documents.</span>
        </div>
      ` : ''}

      <div class="services-grid" id="servicesContainer"></div>

      <div class="section-header" style="margin-top: 3rem;">
        <h2>My Service Requests</h2>
      </div>

      <div class="service-requests-table">
        <table>
          <thead>
            <tr>
              <th>Service Type</th>
              <th>Date</th>
              <th>Status</th>
              <th>Expected</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="requestsContainer">
            ${requests.length === 0 ? `
              <tr>
                <td colspan="5" style="text-align: center; padding: 2rem; color: #64748b;">
                  No service requests yet
                </td>
              </tr>
            ` : ''}
          </tbody>
        </table>
      </div>

      <button class="btn btn-secondary" id="backBtn" style="margin-top: 2rem;">
        ← Back to dashboard
      </button>
    `;

    // Render service cards
    const servicesContainer = container.querySelector("#servicesContainer");
    services.forEach(service => {
      const card = createServiceCard(service, async (serviceId) => {
        if (!clearanceComplete) {
          alert("Complete your clearance first!");
          return;
        }
        try {
          await api.post("/api/student/request-service", { serviceId });
          alert("Service request submitted successfully!");
          location.reload();
        } catch (err) {
          alert("Request failed: " + err.message);
        }
      });
      servicesContainer.appendChild(card);
    });

    // Render request rows
    if (requests.length > 0) {
      const requestsContainer = container.querySelector("#requestsContainer");
      requestsContainer.innerHTML = '';
      requests.forEach(request => {
        const row = createServiceRequestRow(
          request,
          // Download handler - Fixed for PDF blob
          async (requestId) => {
            try {
              const response = await fetch(`http://localhost:3000/api/student/download-pdf/${requestId}`, {
                headers: { 'X-Auth-Token': localStorage.getItem('authToken') }
              });

              if (!response.ok) {
                const error = await response.json();
                alert('Download failed: ' + error.error);
                return;
              }

              // Handle PDF blob
              const blob = await response.blob();
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `Certificate_${request.serviceType}_${new Date().getTime()}.pdf`;
              document.body.appendChild(a);
              a.click();
              window.URL.revokeObjectURL(url);
              a.remove();
            } catch (err) {
              alert('Download error: ' + err.message);
            }
          },
          // Cancel handler
          async (requestId) => {
            if (!confirm("Cancel this service request?")) return;
            try {
              await api.post(`/api/student/cancel-request/${requestId}`);
              alert("Request cancelled");
              location.reload();
            } catch (err) {
              alert("Cancel failed: " + err.message);
            }
          }
        );
        requestsContainer.appendChild(row);
      });
    }

    document.getElementById("backBtn").addEventListener("click", () => {
      document.querySelector('[data-page="dashboard"]').click();
    });

  } catch (err) {
    container.innerHTML = `<div class="error-message">Error loading services: ${err.message}</div>`;
  }
}

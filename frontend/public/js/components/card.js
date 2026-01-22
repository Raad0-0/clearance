export function createDepartmentCard(item, onSubmit) {
  const card = document.createElement("div");
  card.className = "card";

  const badgeClass = item.isSubmitted 
    ? (item.status === "Cleared" ? "badge-cleared" : item.status === "On Hold" ? "badge-onhold" : "badge-pending")
    : "badge-pending";

  const badgeText = item.isSubmitted ? item.status : "Not Submitted";

  card.innerHTML = `
    <div class="card-header">
      <div>
        <h3>${item.departmentName}</h3>
        <p>Department clearance status</p>
      </div>
      <span class="badge ${badgeClass}">${badgeText}</span>
    </div>

    <div class="meta">
      <strong>Due Amount:</strong> ${Number(item.dueAmount || 0).toFixed(2)} BDT
    </div>

    <div class="comment">
      ${item.comment || "No comment from department yet."}
    </div>

    ${!item.isSubmitted ? `<button class="btn btn-primary" data-dept="${item.departmentId}">Submit Request</button>` : ""}
  `;

  if (!item.isSubmitted) {
    const btn = card.querySelector("[data-dept]");
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.textContent = "Submitting...";
      try {
        await onSubmit(item.departmentId);
      } catch (err) {
        alert("Submit failed: " + err.message);
        btn.disabled = false;
        btn.textContent = "Submit Request";
      }
    });
  }

  return card;
}

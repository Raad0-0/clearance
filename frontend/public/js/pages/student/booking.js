import { api } from "../../auth.js";

let availableSlots = [];
let selectedSlot = null;
let currentMonth = new Date();

export async function loadBookingPage(container) {
  container.innerHTML = `
    <div class="page-header">
      <p class="breadcrumb">APPOINTMENTS</p>
      <h1>Book appointment slot</h1>
      <p class="subtitle">Reserve a date and time to visit the Exam/Controller office or other departments.</p>
    </div>

    <div class="booking-container">
      <div class="booking-left">
        <div class="card">
          <h3>Select slot</h3>
          <div class="form-row">
            <label>Department</label>
            <select id="deptSelect" class="form-input">
              <option value="">Select department...</option>
            </select>
          </div>
          
          <div id="availableTimesContainer"></div>
          
          <button id="confirmBtn" class="btn btn-primary btn-block" onclick="window.confirmBooking()" disabled>
            Confirm booking
          </button>
        </div>
      </div>
      
      <div class="booking-right">
        <div class="card">
          <h3>Calendar</h3>
          <div id="calendarContainer"></div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:2rem;">
      <h3>My bookings</h3>
      <div id="myBookingsContainer">
        <div class="loading">Loading...</div>
      </div>
    </div>
  `;

  renderCalendar(container);
  await loadDepartments(container);
  await loadMyBookings(container);
}

function renderCalendar(container) {
  const calendarContainer = container.querySelector('#calendarContainer');
  
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();
  
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];
  
  let calendarHTML = `
    <div class="calendar">
      <div class="calendar-header">
        <button class="calendar-nav" onclick="window.prevMonth()">&lt;</button>
        <div class="calendar-title">${monthNames[month]} ${year}</div>
        <button class="calendar-nav" onclick="window.nextMonth()">&gt;</button>
      </div>
      
      <div class="calendar-grid">
        <div class="calendar-day-name">Sun</div>
        <div class="calendar-day-name">Mon</div>
        <div class="calendar-day-name">Tue</div>
        <div class="calendar-day-name">Wed</div>
        <div class="calendar-day-name">Thu</div>
        <div class="calendar-day-name">Fri</div>
        <div class="calendar-day-name">Sat</div>
  `;
  
  // Empty cells before first day
  for (let i = 0; i < startDayOfWeek; i++) {
    calendarHTML += '<div class="calendar-day empty"></div>';
  }
  
  // Days of month
  const today = new Date();
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const isToday = date.toDateString() === today.toDateString();
    const isPast = date < today && !isToday;
    
    calendarHTML += `
      <div class="calendar-day ${isToday ? 'today' : ''} ${isPast ? 'past' : ''}">
        ${day}
      </div>
    `;
  }
  
  calendarHTML += `
      </div>
    </div>
  `;
  
  calendarContainer.innerHTML = calendarHTML;
}

window.prevMonth = () => {
  currentMonth.setMonth(currentMonth.getMonth() - 1);
  const container = document.querySelector('main');
  renderCalendar(container);
};

window.nextMonth = () => {
  currentMonth.setMonth(currentMonth.getMonth() + 1);
  const container = document.querySelector('main');
  renderCalendar(container);
};

async function loadDepartments(container) {
  const deptSelect = container.querySelector('#deptSelect');
  
  try {
    const response = await api.get('/api/appointments/available');
    availableSlots = Array.isArray(response) ? response : response.data;

    // Group by department
    const deptMap = {};
    availableSlots.forEach(slot => {
      if (!deptMap[slot.department_id]) {
        deptMap[slot.department_id] = slot.department_name;
      }
    });

    // Populate dropdown
    Object.entries(deptMap).forEach(([id, name]) => {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = name;
      deptSelect.appendChild(option);
    });

    // On change
    deptSelect.addEventListener('change', (e) => {
      const deptId = parseInt(e.target.value);
      if (deptId) {
        renderSlots(deptId, container);
      } else {
        container.querySelector('#availableTimesContainer').innerHTML = '';
      }
    });

  } catch (err) {
    console.error('Error loading departments:', err);
  }
}

function renderSlots(deptId, container) {
  const timesContainer = container.querySelector('#availableTimesContainer');
  const slots = availableSlots.filter(s => s.department_id === deptId);

  if (slots.length === 0) {
    timesContainer.innerHTML = '<p style="color:#94a3b8;padding:1rem;">No slots available</p>';
    return;
  }

  timesContainer.innerHTML = `
    <div style="margin-top:1.5rem;">
      <label style="display:block;margin-bottom:1rem;font-weight:600;font-size:0.875rem;">Available times</label>
      <div class="slot-list">
        ${slots.slice(0, 5).map(slot => `
          <label class="slot-option">
            <input 
              type="radio" 
              name="timeSlot" 
              value="${slot.id}"
              onchange="window.selectTimeSlot(${JSON.stringify(slot).replace(/"/g, '&quot;')})"
            />
            <div class="slot-info">
              <div class="slot-datetime">${formatSlotDate(slot.slot_date)} at ${formatTime(slot.slot_time)}</div>
              <div class="slot-availability">Limited seats</div>
            </div>
          </label>
        `).join('')}
      </div>
    </div>
  `;
}

window.selectTimeSlot = (slot) => {
  selectedSlot = slot;
  document.getElementById('confirmBtn').disabled = false;
  
  // Visual feedback
  document.querySelectorAll('.slot-option').forEach(opt => opt.classList.remove('selected'));
  event.target.closest('.slot-option').classList.add('selected');
};

window.confirmBooking = async () => {
  if (!selectedSlot) {
    alert('⚠️ Please select a time slot');
    return;
  }

  const btn = document.getElementById('confirmBtn');
  btn.disabled = true;
  btn.textContent = 'Booking...';

  try {
    await api.post('/api/appointments/book', {
      slotId: selectedSlot.id,
      purpose: ''
    });

    alert('✅ Appointment booked!');
    location.reload();

  } catch (err) {
    alert('❌ ' + err.message);
    btn.disabled = false;
    btn.textContent = 'Confirm booking';
  }
};

async function loadMyBookings(container) {
  const bookingsContainer = container.querySelector('#myBookingsContainer');

  try {
    const response = await api.get('/api/appointments/my-appointments');
    const appointments = Array.isArray(response) ? response : response.data;

    if (!appointments || appointments.length === 0) {
      bookingsContainer.innerHTML = `<p style="color:#94a3b8;padding:2rem;text-align:center;">No bookings yet</p>`;
      return;
    }

    bookingsContainer.innerHTML = `
      <table class="simple-table">
        <thead>
          <tr>
            <th>Department</th>
            <th>Date & Time</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${appointments.map(appt => `
            <tr>
              <td>${appt.department_name}</td>
              <td>${formatSlotDate(appt.appointment_date)} at ${formatTime(appt.appointment_time)}</td>
              <td><span class="badge badge-${appt.status.toLowerCase()}">${appt.status}</span></td>
              <td>
                ${appt.status === 'Confirmed' ? `
                  <button class="btn btn-sm btn-secondary" onclick="window.cancelBooking(${appt.id})">Cancel</button>
                ` : '-'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

  } catch (err) {
    bookingsContainer.innerHTML = `<p class="error">${err.message}</p>`;
  }
}

window.cancelBooking = async (id) => {
  if (!confirm('Cancel this appointment?')) return;

  try {
    await api.delete(`/api/appointments/${id}`);
    alert('✅ Cancelled');
    location.reload();
  } catch (err) {
    alert('❌ ' + err.message);
  }
};

function formatSlotDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function formatTime(timeStr) {
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayHour = h > 12 ? h - 12 : (h === 0 ? 12 : h);
  return `${displayHour}:${minutes}`;
}

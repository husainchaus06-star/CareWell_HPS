/* ==========================================================================
   1. HELPER UTILITIES
   ========================================================================== */
function getElement(selector) {
  return document.querySelector(selector);
}

function escapeHTML(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text ?? '').replace(/[&<>"']/g, char => map[char]);
}

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

function getDateOffset(daysToAdd) {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().slice(0, 10);
}

function formatDisplayDate(dateStr) {
  const date = new Date(dateStr + 'T00:00');
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

const CLINIC_SLOTS = [];
for (let hour = 9; hour < 17; hour++) {
  if (hour === 13) continue;
  const hh = String(hour).padStart(2, '0');
  CLINIC_SLOTS.push(`${hh}:00`);
  CLINIC_SLOTS.push(`${hh}:30`);
}

/* ==========================================================================
   2. DATABASE STATE (SYNCED WITH SPRING BOOT JDBC API) & SESSION
   ========================================================================== */
let db = {
  doctors: [],
  patients: [],
  appointments: []
};

async function loadDatabaseFromServer() {
  try {
    const response = await fetch('/api/data');
    if (!response.ok) throw new Error('Failed to load database');
    db = await response.json();
    renderApp();
  } catch (err) {
    console.error(err);
    showToast('Could not connect to Spring Boot backend.');
  }
}

let session = {
  view: 'landing',
  role: null,
  userId: null,
  activeTab: null,
  loginTab: 'patient',
  errorMessage: ''
};

function findDoctor(id) {
  return db.doctors.find(doc => doc.id === id) || { name: '(Removed Doctor)', spec: '' };
}

function findPatient(id) {
  return db.patients.find(pat => pat.id === id) || { name: '(Removed Patient)' };
}

function isSlotBooked(doctorId, date, time) {
  return db.appointments.some(
    appt => appt.doctorId === doctorId &&
            appt.date === date &&
            appt.time === time &&
            appt.status !== 'Cancelled'
  );
}

/* ==========================================================================
   3. UI FEEDBACK (TOASTS & POPUP MODALS)
   ========================================================================== */
let toastTimer;
function showToast(message) {
  const toastEl = getElement('#toast');
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

function openModal(htmlContent) {
  const dialog = getElement('#modalDialog');
  dialog.innerHTML = htmlContent;
  if (!dialog.open) dialog.showModal();
}

function closeModal() {
  const dialog = getElement('#modalDialog');
  if (dialog.open) dialog.close();
}

function confirmAction(questionText, confirmBtnText, onConfirmCallback) {
  openModal(`
    <h3>${escapeHTML(questionText)}</h3>
    <div class="modal-actions">
      <button class="btn ghost" data-action="closeModal">Keep it</button>
      <button class="btn danger" id="confirmYesBtn">${escapeHTML(confirmBtnText)}</button>
    </div>
  `);
  getElement('#confirmYesBtn').onclick = function () {
    closeModal();
    onConfirmCallback();
  };
}

/* ==========================================================================
   4. LANDING PAGE VIEW
   ========================================================================== */
function renderLandingView() {
  return `
    <div class="landing-container">
      <!-- HERO SECTION -->
      <section id="home" class="hero-section">
        <div class="hero-grid">
          <div class="hero-text">
            <h2>Your Health, Our Priority</h2>
            <p>Welcome to CareWell Hospital Management System. We provide quality healthcare services with modern technology and experienced professionals.</p>
            <button class="btn" data-action="openLogin">Get Started</button>
          </div>
          <div class="hero-banner-box">
            <h3>Healthcare Services</h3>
            <span>24/7 Emergency &bull; Specialist Doctors &bull; Digital Appointments</span>
          </div>
        </div>
      </section>

      <!-- OUR SERVICES SECTION -->
      <section id="services" class="services-section">
        <div class="section-wrapper">
          <div class="section-heading">
            <h2>Our Services</h2>
            <p>We provide quality healthcare services for everyone.</p>
          </div>

          <div class="services-grid">
            <div class="service-card">
              <div class="service-icon">👨‍⚕️</div>
              <h3>Doctor Consultation</h3>
              <p>Consult experienced doctors and get professional medical advice.</p>
              <button class="btn sm" data-action="serviceInfo" data-service="Doctor Consultation">Learn More</button>
            </div>

            <div class="service-card">
              <div class="service-icon">📅</div>
              <h3>Appointment Booking</h3>
              <p>Book your doctor appointments easily and save your valuable time.</p>
              <button class="btn sm" data-action="openLogin">Learn More</button>
            </div>

            <div class="service-card">
              <div class="service-icon">🧪</div>
              <h3>Laboratory Services</h3>
              <p>Get reliable laboratory tests and access your medical reports.</p>
              <button class="btn sm" data-action="serviceInfo" data-service="Laboratory Services">Learn More</button>
            </div>

            <div class="service-card">
              <div class="service-icon">💊</div>
              <h3>Pharmacy</h3>
              <p>Get prescribed medicines and manage your medication needs.</p>
              <button class="btn sm" data-action="serviceInfo" data-service="Pharmacy">Learn More</button>
            </div>
          </div>
        </div>
      </section>

      <!-- ABOUT OUR HOSPITAL SECTION -->
      <section id="about" class="about-section">
        <div class="section-wrapper">
          <div class="section-heading">
            <h2>About Our Hospital</h2>
            <p>Providing better healthcare through technology and care.</p>
          </div>

          <div class="about-grid">
            <div class="about-intro">
              <h3>Welcome to CareWell Hospital</h3>
              <p>CareWell is a modern Hospital Management System designed to make healthcare services easier, faster and more organized.</p>
              <p>Our platform helps patients access hospital services, manage appointments and connect with healthcare professionals.</p>
              <a href="#contact" class="btn">Contact Us</a>
            </div>

            <div class="about-cards">
              <div class="about-card">
                <span class="about-card-icon">🎯</span>
                <h4>Our Mission</h4>
                <p>To simplify healthcare management and improve the patient experience.</p>
              </div>

              <div class="about-card">
                <span class="about-card-icon">👁️</span>
                <h4>Our Vision</h4>
                <p>To make healthcare services more accessible through digital technology.</p>
              </div>

              <div class="about-card wide">
                <span class="about-card-icon">❤️</span>
                <h4>Why Choose Us?</h4>
                <p>Easy appointment management, organized information and patient-focused services.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CONTACT US SECTION -->
      <section id="contact" class="contact-section">
        <div class="section-wrapper">
          <div class="section-heading">
            <h2>Contact Us</h2>
            <p>Have questions? We would love to hear from you.</p>
          </div>

          <div class="contact-grid">
            <div class="contact-box">
              <h3>Get In Touch</h3>
              <ul class="contact-list">
                <li>
                  <span class="contact-badge">📍</span>
                  <span><strong>Address:</strong> Pune, Maharashtra, India</span>
                </li>
                <li>
                  <span class="contact-badge">✉️</span>
                  <span><strong>Email:</strong> info@carewellhospital.com</span>
                </li>
                <li>
                  <span class="contact-badge">📞</span>
                  <span><strong>Phone:</strong> +91 98765 43210</span>
                </li>
                <li>
                  <span class="contact-badge">🕒</span>
                  <span><strong>Working Hours:</strong> Monday - Saturday (9:00 AM - 5:00 PM)</span>
                </li>
              </ul>
            </div>

            <div class="contact-box">
              <h3>Send Us a Message</h3>
              <form id="contactForm" class="contact-form">
                <input type="text" id="contactName" placeholder="Your Name" required />
                <input type="email" id="contactEmail" placeholder="Your Email" required />
                <input type="text" id="contactSubject" placeholder="Subject" required />
                <textarea id="contactMessage" rows="4" placeholder="Your Message" required></textarea>
                <button type="submit" class="btn" style="width:100%;">Send Message</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

/* ==========================================================================
   5. LOGIN VIEW
   ========================================================================== */
function renderLoginView() {
  const selectedRole = session.loginTab;
  let roleFieldsHTML = '';

  if (selectedRole === 'admin') {
    roleFieldsHTML = `
      <label for="loginUser">Username</label>
      <input id="loginUser" value="admin" autocomplete="username" />
      <label for="loginPass">Password</label>
      <input id="loginPass" type="password" autocomplete="current-password" />
      <p class="hint-text">Demo login: <b>admin</b> / <b>admin123</b></p>
    `;
  } else if (selectedRole === 'doctor') {
    const doctorOptions = db.doctors
      .map(d => `<option value="${d.id}">${escapeHTML(d.name)} – ${escapeHTML(d.spec)}</option>`)
      .join('');
    roleFieldsHTML = `
      <label for="loginUser">Select Doctor</label>
      <select id="loginUser">${doctorOptions}</select>
      <label for="loginPass">PIN</label>
      <input id="loginPass" type="password" inputmode="numeric" />
      <p class="hint-text">Demo PIN: <b>1234</b></p>
    `;
  } else if (selectedRole === 'patient') {
    const patientOptions = db.patients
      .map(p => `<option value="${p.id}">${escapeHTML(p.name)}</option>`)
      .join('');
    roleFieldsHTML = `
      <label for="loginUser">Select Patient</label>
      <select id="loginUser">${patientOptions}</select>
      <p class="hint-text">Not registered yet? <a href="#" data-action="openRegisterPatient">Create a patient profile</a>.</p>
    `;
  }

  const roleButtonsHTML = ['patient', 'doctor', 'admin'].map(roleName => {
    const label = roleName.charAt(0).toUpperCase() + roleName.slice(1);
    const isPressed = roleName === selectedRole;
    return `<button type="button" data-action="switchLoginRole" data-role="${roleName}" aria-pressed="${isPressed}">${label}</button>`;
  }).join('');

  return `
    <div class="login-screen">
      <form class="login-card" id="loginForm">
        <div class="brand-logo">
          <span class="medical-cross"></span>
          <h1>CareWell Hospital</h1>
        </div>
        <p class="hint-text" style="margin-top:0;">Sign in to manage appointments and records.</p>

        <div class="role-tabs">${roleButtonsHTML}</div>
        ${roleFieldsHTML}

        <div class="error-msg" role="alert">${escapeHTML(session.errorMessage)}</div>
        <button class="btn" style="width:100%; margin-top:8px;">Sign in</button>
        <button type="button" class="btn ghost" style="width:100%; margin-top:8px;" data-action="goHome">← Back to Website</button>
      </form>
    </div>
  `;
}

/* ==========================================================================
   6. DASHBOARD NAVIGATION & SHELL
   ========================================================================== */
const SIDEBAR_MENUS = {
  admin: [
    { key: 'overview', label: 'Overview' },
    { key: 'appts', label: 'Appointments' },
    { key: 'doctors', label: 'Doctors' },
    { key: 'patients', label: 'Patients' }
  ],
  doctor: [
    { key: 'schedule', label: 'My Schedule' },
    { key: 'profile', label: 'My Details' }
  ],
  patient: [
    { key: 'book', label: 'Book Appointment' },
    { key: 'mine', label: 'My Appointments' },
    { key: 'profile', label: 'My Details' }
  ]
};

function renderDashboardShell() {
  let currentUserName = 'Administrator';
  if (session.role === 'doctor') currentUserName = findDoctor(session.userId).name;
  if (session.role === 'patient') currentUserName = findPatient(session.userId).name;

  const navButtonsHTML = SIDEBAR_MENUS[session.role].map(item => {
    const isCurrent = session.activeTab === item.key ? 'aria-current="page"' : '';
    return `<button data-action="changeTab" data-tab="${item.key}" ${isCurrent}>${item.label}</button>`;
  }).join('');

  return `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand-logo">
          <span class="medical-cross"></span>
          <h3>CareWell</h3>
        </div>
        <nav>${navButtonsHTML}</nav>
        <div class="user-info">
          <b>${escapeHTML(currentUserName)}</b>
          <span style="text-transform:capitalize;">${session.role}</span><br />
          <button class="btn ghost sm" style="margin-top:8px;" data-action="logout">Sign out</button>
        </div>
      </aside>
      <main class="content-area">
        ${renderActivePage()}
      </main>
    </div>
  `;
}

function renderActivePage() {
  const route = `${session.role}:${session.activeTab}`;
  switch (route) {
    case 'admin:overview':   return renderAdminOverview();
    case 'admin:appts':      return renderAdminAppointments();
    case 'admin:doctors':    return renderAdminDoctors();
    case 'admin:patients':   return renderAdminPatients();
    case 'doctor:schedule':  return renderDoctorSchedule();
    case 'doctor:profile':   return renderProfilePage();
    case 'patient:book':     return renderPatientBookingPage();
    case 'patient:mine':     return renderPatientAppointments();
    case 'patient:profile':  return renderProfilePage();
    default:                 return '';
  }
}

/* ==========================================================================
   7. SHARED APPOINTMENT TABLE COMPONENT
   ========================================================================== */
function buildAppointmentTable(appointmentsList, viewerRole) {
  if (appointmentsList.length === 0) {
    return `<div class="empty-state">No appointments here yet.</div>`;
  }

  const sortedList = [...appointmentsList].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time)
  );

  const rowsHTML = sortedList.map(appt => {
    const patient = findPatient(appt.patientId);
    const doctor = findDoctor(appt.doctorId);

    let actionButtons = `<button class="btn ghost sm" data-action="viewAppointment" data-id="${appt.id}">Details</button>`;

    if (appt.status === 'Fixed') {
      if (viewerRole !== 'patient') {
        actionButtons += `<button class="btn sm" data-action="completeAppointment" data-id="${appt.id}">Complete</button>`;
      }
      actionButtons += `<button class="btn danger sm" data-action="cancelAppointment" data-id="${appt.id}">Cancel</button>`;
    }

    return `
      <tr>
        <td>${formatDisplayDate(appt.date)}<br><small>${appt.time}</small></td>
        ${viewerRole !== 'patient' ? `<td>${escapeHTML(patient.name)}</td>` : ''}
        ${viewerRole !== 'doctor' ? `<td>${escapeHTML(doctor.name)}</td>` : ''}
        <td>${escapeHTML(appt.reason)}</td>
        <td><span class="status-tag ${appt.status}">${appt.status}</span></td>
        <td>${actionButtons}</td>
      </tr>
    `;
  }).join('');

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>When</th>
            ${viewerRole !== 'patient' ? '<th>Patient</th>' : ''}
            ${viewerRole !== 'doctor' ? '<th>Doctor</th>' : ''}
            <th>Reason</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${rowsHTML}</tbody>
      </table>
    </div>
  `;
}

/* ==========================================================================
   8. ADMIN PAGES
   ========================================================================== */
function renderAdminOverview() {
  const fixedAppointments = db.appointments.filter(a => a.status === 'Fixed');
  const cancelledCount = db.appointments.filter(a => a.status === 'Cancelled').length;
  const upcomingFive = [...fixedAppointments]
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 5);

  return `
    <div class="page-header"><h2>Overview</h2></div>
    <div class="stats-grid">
      <div class="stat-box"><b>${db.doctors.length}</b><span>Doctors</span></div>
      <div class="stat-box"><b>${db.patients.length}</b><span>Patients</span></div>
      <div class="stat-box"><b>${fixedAppointments.length}</b><span>Upcoming (Fixed)</span></div>
      <div class="stat-box"><b>${cancelledCount}</b><span>Cancelled</span></div>
    </div>
    <div class="panel">
      <h3 style="margin-bottom:10px;">Next Appointments</h3>
      ${buildAppointmentTable(upcomingFive, 'admin')}
    </div>
  `;
}

function renderAdminAppointments() {
  return `
    <div class="page-header">
      <h2>All Appointments</h2>
      <button class="btn" data-action="openNewAppointmentModal">Fix an Appointment</button>
    </div>
    <div class="panel">${buildAppointmentTable(db.appointments, 'admin')}</div>
  `;
}

function renderAdminDoctors() {
  const rowsHTML = db.doctors.map(doc => {
    const activeCount = db.appointments.filter(a => a.doctorId === doc.id && a.status === 'Fixed').length;
    return `
      <tr>
        <td>${escapeHTML(doc.name)}</td>
        <td>${escapeHTML(doc.spec)}</td>
        <td>${escapeHTML(doc.phone)}</td>
        <td>${activeCount}</td>
        <td>
          <button class="btn ghost sm" data-action="viewDoctor" data-id="${doc.id}">Details</button>
          <button class="btn danger sm" data-action="deleteDoctor" data-id="${doc.id}">Remove</button>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <div class="page-header">
      <h2>Doctors</h2>
      <button class="btn" data-action="openAddDoctorModal">Add Doctor</button>
    </div>
    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Speciality</th><th>Phone</th><th>Fixed Appts</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${rowsHTML || '<tr><td colspan="5" class="empty-state">No doctors added.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminPatients() {
  const rowsHTML = db.patients.map(pat => `
    <tr>
      <td>${escapeHTML(pat.name)}</td>
      <td>${escapeHTML(pat.age)} / ${escapeHTML(pat.gender)}</td>
      <td>${escapeHTML(pat.phone)}</td>
      <td>${escapeHTML(pat.blood)}</td>
      <td>
        <button class="btn ghost sm" data-action="viewPatient" data-id="${pat.id}">Details</button>
        <button class="btn danger sm" data-action="deletePatient" data-id="${pat.id}">Remove</button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="page-header">
      <h2>Patients</h2>
      <button class="btn" data-action="openAddPatientModal">Add Patient</button>
    </div>
    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Age / Gender</th><th>Phone</th><th>Blood Group</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${rowsHTML || '<tr><td colspan="5" class="empty-state">No patients registered.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ==========================================================================
   9. DOCTOR & PATIENT PAGES
   ========================================================================== */
function renderDoctorSchedule() {
  const myAppts = db.appointments.filter(a => a.doctorId === session.userId);
  return `
    <div class="page-header"><h2>My Schedule</h2></div>
    <div class="panel">${buildAppointmentTable(myAppts, 'doctor')}</div>
  `;
}

function renderPatientAppointments() {
  const myAppts = db.appointments.filter(a => a.patientId === session.userId);
  return `
    <div class="page-header">
      <h2>My Appointments</h2>
      <button class="btn" data-action="changeTab" data-tab="book">Book New</button>
    </div>
    <div class="panel">${buildAppointmentTable(myAppts, 'patient')}</div>
  `;
}

function buildPatientDetailsList(patient) {
  return `
    <dl class="details-list">
      <dt>Name</dt><dd>${escapeHTML(patient.name)}</dd>
      <dt>Age</dt><dd>${escapeHTML(patient.age)} years</dd>
      <dt>Gender</dt><dd>${escapeHTML(patient.gender)}</dd>
      <dt>Phone</dt><dd>${escapeHTML(patient.phone)}</dd>
      <dt>Blood Group</dt><dd>${escapeHTML(patient.blood)}</dd>
      <dt>Medical Notes</dt><dd>${escapeHTML(patient.notes || 'None')}</dd>
    </dl>
  `;
}

function renderProfilePage() {
  if (session.role === 'doctor') {
    const doc = findDoctor(session.userId);
    return `
      <div class="page-header"><h2>My Details</h2></div>
      <div class="panel">
        <dl class="details-list">
          <dt>Name</dt><dd>${escapeHTML(doc.name)}</dd>
          <dt>Speciality</dt><dd>${escapeHTML(doc.spec)}</dd>
          <dt>Phone</dt><dd>${escapeHTML(doc.phone)}</dd>
        </dl>
      </div>
    `;
  }

  const pat = findPatient(session.userId);
  return `
    <div class="page-header"><h2>My Details</h2></div>
    <div class="panel">${buildPatientDetailsList(pat)}</div>
  `;
}

/* ==========================================================================
   10. APPOINTMENT BOOKING & SLOT SELECTION
   ========================================================================== */
function buildBookingFormHTML(isPatientSelfBooking) {
  const patientSelectHTML = isPatientSelfBooking ? '' : `
    <label for="bookPatient">Patient</label>
    <select id="bookPatient" required>
      ${db.patients.map(p => `<option value="${p.id}">${escapeHTML(p.name)}</option>`).join('')}
    </select>
  `;

  const doctorOptionsHTML = db.doctors
    .map(d => `<option value="${d.id}">${escapeHTML(d.name)} – ${escapeHTML(d.spec)}</option>`)
    .join('');

  return `
    <form id="bookForm">
      ${patientSelectHTML}
      <label for="bookDoctor">Doctor</label>
      <select id="bookDoctor" required>${doctorOptionsHTML}</select>

      <label for="bookDate">Date</label>
      <input id="bookDate" type="date" min="${getTodayISO()}" value="${getDateOffset(1)}" required />

      <label>Time Slot</label>
      <div class="time-slots" id="timeSlotsContainer"></div>

      <label for="bookReason">Reason for Visit</label>
      <textarea id="bookReason" rows="2" placeholder="Describe symptoms or checkup reason..." required></textarea>

      <div class="error-msg" id="bookingError" role="alert"></div>

      <div class="modal-actions">
        ${isPatientSelfBooking ? '' : '<button type="button" class="btn ghost" data-action="closeModal">Close</button>'}
        <button class="btn">Fix Appointment</button>
      </div>
    </form>
  `;
}

function updateAvailableSlots() {
  const doctorSelect = getElement('#bookDoctor');
  const dateInput = getElement('#bookDate');
  const slotsBox = getElement('#timeSlotsContainer');
  if (!doctorSelect || !dateInput || !slotsBox) return;

  const doctorId = doctorSelect.value;
  const selectedDate = dateInput.value;
  const now = new Date();

  slotsBox.innerHTML = CLINIC_SLOTS.map(timeStr => {
    const slotDateTime = new Date(`${selectedDate}T${timeStr}`);
    const isPast = selectedDate === getTodayISO() && slotDateTime < now;
    const disabledAttr = (isSlotBooked(doctorId, selectedDate, timeStr) || isPast) ? 'disabled' : '';

    return `
      <label>
        <input type="radio" name="selectedSlot" value="${timeStr}" ${disabledAttr} />
        <span>${timeStr}</span>
      </label>
    `;
  }).join('');
}

function renderPatientBookingPage() {
  return `
    <div class="page-header"><h2>Book an Appointment</h2></div>
    <div class="panel" style="max-width:560px;">
      ${buildBookingFormHTML(true)}
    </div>
  `;
}

/* ==========================================================================
   11. MAIN RENDER & EVENT LISTENERS (CONNECTED TO SPRING BOOT REST API)
   ========================================================================== */
function renderApp() {
  const appEl = getElement('#app');
  const headerBtn = getElement('#headerAuthBtn');

  if (session.view === 'dashboard' && session.role) {
    appEl.innerHTML = renderDashboardShell();
    headerBtn.textContent = 'Dashboard';
  } else if (session.view === 'login') {
    appEl.innerHTML = renderLoginView();
    headerBtn.textContent = 'Login';
  } else {
    appEl.innerHTML = renderLandingView();
    headerBtn.textContent = session.role ? 'Dashboard' : 'Login';
  }

  updateAvailableSlots();
}

document.addEventListener('change', function (event) {
  if (event.target.matches('#bookDoctor, #bookDate')) {
    updateAvailableSlots();
  }
});

document.addEventListener('submit', async function (event) {
  event.preventDefault();
  const formId = event.target.id;

  // 1. Contact Us Form -> POST /api/contact
  if (formId === 'contactForm') {
    const payload = {
      name: getElement('#contactName').value.trim(),
      email: getElement('#contactEmail').value.trim(),
      subject: getElement('#contactSubject').value.trim(),
      message: getElement('#contactMessage').value.trim()
    };

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      event.target.reset();
      showToast(data.message);
    } else {
      showToast('Failed to send message.');
    }
    return;
  }

  // 2. Login Form -> POST /api/login
  if (formId === 'loginForm') {
    const role = session.loginTab;
    const userVal = getElement('#loginUser')?.value;
    const passVal = getElement('#loginPass')?.value || '';

    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, userId: userVal, password: passVal })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      session.errorMessage = data.message || 'Login failed.';
      return renderApp();
    }

    session = {
      view: 'dashboard',
      role: role,
      userId: data.userId,
      activeTab: SIDEBAR_MENUS[role][0].key,
      loginTab: role,
      errorMessage: ''
    };
    renderApp();
    return;
  }

  // 3. Book Appointment Form -> POST /api/appointments
  if (formId === 'bookForm') {
    const patientId = session.role === 'patient' ? session.userId : getElement('#bookPatient').value;
    const doctorId = getElement('#bookDoctor').value;
    const date = getElement('#bookDate').value;
    const chosenSlot = event.target.querySelector('[name="selectedSlot"]:checked');

    if (!chosenSlot) {
      getElement('#bookingError').textContent = 'Please choose an available time slot.';
      return;
    }

    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: patientId,
        doctorId: doctorId,
        date: date,
        time: chosenSlot.value,
        reason: getElement('#bookReason').value.trim(),
        status: 'Fixed'
      })
    });

    if (!res.ok) {
      const err = await res.json();
      getElement('#bookingError').textContent = err.message || 'Could not book slot.';
      await loadDatabaseFromServer();
      return;
    }

    closeModal();
    if (session.role === 'patient') session.activeTab = 'mine';
    await loadDatabaseFromServer();
    showToast(`Appointment fixed for ${formatDisplayDate(date)} at ${chosenSlot.value}`);
    return;
  }

  // 4. Add Doctor Form -> POST /api/doctors
  if (formId === 'doctorForm') {
    const res = await fetch('/api/doctors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: getElement('#docName').value.trim(),
        spec: getElement('#docSpec').value.trim(),
        phone: getElement('#docPhone').value.trim(),
        pin: getElement('#docPin').value.trim() || '1234'
      })
    });

    if (res.ok) {
      closeModal();
      await loadDatabaseFromServer();
      showToast('Doctor added successfully');
    }
    return;
  }

  // 5. Register / Add Patient Form -> POST /api/patients
  if (formId === 'patientForm') {
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: getElement('#patName').value.trim(),
        age: parseInt(getElement('#patAge').value, 10),
        gender: getElement('#patGender').value,
        phone: getElement('#patPhone').value.trim(),
        blood: getElement('#patBlood').value.trim() || '–',
        notes: getElement('#patNotes').value.trim()
      })
    });

    if (res.ok) {
      const newPatient = await res.json();
      closeModal();

      if (!session.role) {
        session = {
          view: 'dashboard',
          role: 'patient',
          userId: newPatient.id,
          activeTab: 'book',
          loginTab: 'patient',
          errorMessage: ''
        };
      }
      await loadDatabaseFromServer();
      showToast('Patient profile saved');
    }
  }
});

document.addEventListener('click', function (event) {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const itemId = btn.dataset.id;

  if (action === 'goHome') {
    session.view = 'landing';
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (action === 'goSection') {
    event.preventDefault();
    const targetId = btn.dataset.target;
    session.view = 'landing';
    renderApp();
    setTimeout(() => {
      const targetEl = document.getElementById(targetId);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  }

  if (action === 'openLogin') {
    event.preventDefault();
    session.view = session.role ? 'dashboard' : 'login';
    session.errorMessage = '';
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (action === 'serviceInfo') {
    event.preventDefault();
    const serviceName = btn.dataset.service;
    const details = {
      'Doctor Consultation': 'Our specialists in Cardiology, Orthopaedics, and Paediatrics are available Monday through Saturday from 09:00 AM to 05:00 PM.',
      'Laboratory Services': 'Full diagnostic blood panels, pathology, and digital imaging with fast digital report access for registered patients.',
      'Pharmacy': '24/7 in-house hospital pharmacy stocked with prescribed medications and emergency medical supplies.'
    };
    openModal(`
      <h3>${escapeHTML(serviceName)}</h3>
      <p style="margin:12px 0; color:var(--text-muted);">${escapeHTML(details[serviceName] || 'Available at CareWell Hospital.')}</p>
      <div class="modal-actions">
        <button class="btn ghost" data-action="closeModal">Close</button>
        <button class="btn" data-action="closeModalAndLogin">Book Appointment</button>
      </div>
    `);
  }

  if (action === 'closeModalAndLogin') {
    closeModal();
    session.view = session.role ? 'dashboard' : 'login';
    renderApp();
  }

  if (action === 'closeModal') closeModal();

  if (action === 'switchLoginRole') {
    session.loginTab = btn.dataset.role;
    session.errorMessage = '';
    renderApp();
  }

  if (action === 'logout') {
    session = { view: 'landing', role: null, userId: null, activeTab: null, loginTab: 'patient', errorMessage: '' };
    renderApp();
    showToast('Signed out');
  }

  if (action === 'changeTab') {
    session.activeTab = btn.dataset.tab;
    renderApp();
  }

  if (action === 'openNewAppointmentModal') {
    openModal(`<h3>Fix an Appointment</h3>${buildBookingFormHTML(false)}`);
    updateAvailableSlots();
  }

  if (action === 'openAddDoctorModal') {
    openModal(`
      <h3>Add Doctor</h3>
      <form id="doctorForm">
        <label for="docName">Full Name</label><input id="docName" required />
        <label for="docSpec">Speciality</label><input id="docSpec" required />
        <div class="form-row">
          <div><label for="docPhone">Phone</label><input id="docPhone" required /></div>
          <div><label for="docPin">Login PIN</label><input id="docPin" placeholder="1234" /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn ghost" data-action="closeModal">Close</button>
          <button class="btn">Save Doctor</button>
        </div>
      </form>
    `);
  }

  if (action === 'openRegisterPatient' || action === 'openAddPatientModal') {
    event.preventDefault();
    const modalTitle = action === 'openRegisterPatient' ? 'Create Patient Profile' : 'Add Patient';
    openModal(`
      <h3>${modalTitle}</h3>
      <form id="patientForm">
        <label for="patName">Full Name</label><input id="patName" required />
        <div class="form-row">
          <div><label for="patAge">Age</label><input id="patAge" type="number" min="0" max="120" required /></div>
          <div>
            <label for="patGender">Gender</label>
            <select id="patGender"><option>Female</option><option>Male</option><option>Other</option></select>
          </div>
        </div>
        <div class="form-row">
          <div><label for="patPhone">Phone</label><input id="patPhone" required /></div>
          <div><label for="patBlood">Blood Group</label><input id="patBlood" placeholder="e.g. A+" /></div>
        </div>
        <label for="patNotes">Medical Notes</label>
        <textarea id="patNotes" rows="2"></textarea>
        <div class="modal-actions">
          <button type="button" class="btn ghost" data-action="closeModal">Close</button>
          <button class="btn">Save Patient</button>
        </div>
      </form>
    `);
  }

  if (action === 'viewAppointment') {
    const appt = db.appointments.find(a => a.id === itemId);
    const doc = findDoctor(appt.doctorId);
    const pat = findPatient(appt.patientId);
    openModal(`
      <h3>Appointment Details</h3>
      <dl class="details-list">
        <dt>Status</dt><dd><span class="status-tag ${appt.status}">${appt.status}</span></dd>
        <dt>Date & Time</dt><dd>${formatDisplayDate(appt.date)}, ${appt.time}</dd>
        <dt>Doctor</dt><dd>${escapeHTML(doc.name)} (${escapeHTML(doc.spec)})</dd>
        <dt>Patient</dt><dd>${escapeHTML(pat.name)}, ${escapeHTML(pat.age)} yrs</dd>
        <dt>Patient Phone</dt><dd>${escapeHTML(pat.phone)}</dd>
        <dt>Reason</dt><dd>${escapeHTML(appt.reason)}</dd>
        <dt>Medical Notes</dt><dd>${escapeHTML(pat.notes || 'None')}</dd>
      </dl>
      <div class="modal-actions"><button class="btn" data-action="closeModal">Close</button></div>
    `);
  }

  if (action === 'viewDoctor') {
    const doc = findDoctor(itemId);
    const totalAppts = db.appointments.filter(a => a.doctorId === itemId).length;
    const fixedAppts = db.appointments.filter(a => a.doctorId === itemId && a.status === 'Fixed').length;
    openModal(`
      <h3>${escapeHTML(doc.name)}</h3>
      <dl class="details-list">
        <dt>Speciality</dt><dd>${escapeHTML(doc.spec)}</dd>
        <dt>Phone</dt><dd>${escapeHTML(doc.phone)}</dd>
        <dt>Login PIN</dt><dd>${escapeHTML(doc.pin)}</dd>
        <dt>Appointments</dt><dd>${totalAppts} total, ${fixedAppts} upcoming</dd>
      </dl>
      <div class="modal-actions"><button class="btn" data-action="closeModal">Close</button></div>
    `);
  }

  if (action === 'viewPatient') {
    const pat = findPatient(itemId);
    const visitHistoryHTML = db.appointments
      .filter(a => a.patientId === itemId)
      .map(a => `<div>${formatDisplayDate(a.date)} – ${escapeHTML(findDoctor(a.doctorId).name)} <span class="status-tag ${a.status}">${a.status}</span></div>`)
      .join('');

    openModal(`
      <h3>${escapeHTML(pat.name)}</h3>
      ${buildPatientDetailsList(pat)}
      <p style="margin-bottom:6px;"><b>Visit History</b></p>
      ${visitHistoryHTML || '<div class="hint-text">No visits yet.</div>'}
      <div class="modal-actions"><button class="btn" data-action="closeModal">Close</button></div>
    `);
  }

  if (action === 'cancelAppointment') {
    confirmAction('Cancel this appointment?', 'Cancel Appointment', async function () {
      await fetch(`/api/appointments/${itemId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' })
      });
      await loadDatabaseFromServer();
      showToast('Appointment cancelled');
    });
  }

  if (action === 'completeAppointment') {
    (async function () {
      await fetch(`/api/appointments/${itemId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completed' })
      });
      await loadDatabaseFromServer();
      showToast('Marked as completed');
    })();
  }

  if (action === 'deleteDoctor') {
    confirmAction('Remove this doctor? Their fixed appointments will be cancelled.', 'Remove Doctor', async function () {
      await fetch(`/api/doctors/${itemId}`, { method: 'DELETE' });
      await loadDatabaseFromServer();
      showToast('Doctor removed');
    });
  }

  if (action === 'deletePatient') {
    confirmAction('Remove this patient? Their fixed appointments will be cancelled.', 'Remove Patient', async function () {
      await fetch(`/api/patients/${itemId}`, { method: 'DELETE' });
      await loadDatabaseFromServer();
      showToast('Patient removed');
    });
  }
});

// Start on Landing Page & load initial data from MySQL via Spring Boot
renderApp();
loadDatabaseFromServer();
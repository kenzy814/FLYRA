(() => {
  'use strict';

  const THEME_KEY = 'flyra_admin_theme';
  const api = window.flyraApi;
  let session = null;

  const state = {
    profile: { name: 'Admin User', initials: 'AU', email: '', role: 'Admin', title: 'Admin', department: 'Management', phone: '—', lastLogin: 'Active session' },
    flights: [],
    airports: [],
    aircraft: [],
    bookings: [],
    customers: [],
    employees: [],
    roles: [],
    payments: [],
    refunds: [],
    notifications: [],
    activities: [],
    charts: { bookingTrends: [], revenueTrends: [], dailyRevenue: [] }
  };

  const ICONS = {
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    edit: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    checkCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    xCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    ban: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>',
    refund: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    user: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    plane: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    ticket: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>',
    users: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    userPlus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>',
    dollar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    alert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>',
    calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
    trendUp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    wallet: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
    doc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>',
    clock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    power: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" x2="12" y1="2" y2="12"/></svg>'
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function statusBadge(status) {
    const slug = String(status || '').toLowerCase().replace(/\s+/g, '-');
    return `<span class="status-badge status-${escapeHtml(slug)}">${escapeHtml(status)}</span>`;
  }

  function formatMoney(num) {
    return '$' + Number(num || 0).toLocaleString('en-US');
  }

  function getInitials(name) {
    const parts = String(name || 'AU').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function toDatetimeLocalValue(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 16);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function buildCharts() {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayCounts = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    state.bookings.forEach((b) => {
      const d = new Date(b.createdAt);
      if (!isNaN(d.getTime())) {
        dayCounts[dayNames[d.getDay()]] += 1;
      }
    });
    state.charts.bookingTrends = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label) => ({
      label,
      value: dayCounts[label]
    }));

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthTotals = new Map();
    state.payments.filter((p) => p.status === 'Paid').forEach((p) => {
      const d = new Date(p.rawDate);
      const label = isNaN(d.getTime()) ? 'Current' : monthNames[d.getMonth()];
      monthTotals.set(label, (monthTotals.get(label) || 0) + Number(p.amount || 0));
    });
    state.charts.revenueTrends = monthTotals.size
      ? [...monthTotals.entries()].map(([label, value]) => ({ label, value }))
      : monthNames.slice(0, 6).map((label) => ({ label, value: 0 }));

    const dailyMap = new Map();
    state.payments.filter((p) => p.status === 'Paid').forEach((p) => {
      const label = String(p.date || '').slice(5, 10) || 'Today';
      dailyMap.set(label, (dailyMap.get(label) || 0) + Number(p.amount || 0));
    });
    state.charts.dailyRevenue = dailyMap.size
      ? [...dailyMap.entries()].slice(-7).map(([label, value]) => ({ label, value }))
      : [{ label: 'Today', value: 0 }];
  }

  async function loadState() {
    state.profile = {
      name: session.fullName || 'Admin User',
      initials: getInitials(session.fullName || 'Admin User'),
      email: session.email || '',
      role: session.role || 'Admin',
      title: session.role || 'Admin',
      department: session.role === 'Customer Service' ? 'Customer Service' : 'Management',
      phone: '—',
      lastLogin: 'Active JWT session'
    };

    const page = document.body.getAttribute('data-page');
    const isAdmin = session.role === 'Admin';

    const safe = (p) => p.catch(() => []);
    const [flightsRaw, airportsRaw, aircraftRaw, bookingsRaw, bookingPassengersRaw, customersRaw, employeesRaw, rolesRaw, paymentsRaw, notifRaw, logsRaw] = await Promise.all([
      isAdmin ? safe(api.flights.getAll()) : safe(api.flights.search()),
      isAdmin ? safe(api.airports.getAll()) : Promise.resolve([]),
      isAdmin ? safe(api.aircraft.getAll()) : Promise.resolve([]),
      safe(api.bookings.getAll()),
      safe(api.bookingPassengers.getAll()),
      safe(api.customers.getAll()),
      isAdmin ? safe(api.employees.getAll()) : Promise.resolve([]),
      isAdmin ? safe(api.roles.getAll()) : Promise.resolve([]),
      isAdmin ? safe(api.payments.getAll()) : Promise.resolve([]),
      safe(api.notifications.getMine()),
      isAdmin && page === 'dashboard' ? safe(api.activityLogs.getAll()) : Promise.resolve([])
    ]);

    state.airports = Array.isArray(airportsRaw) ? airportsRaw : [];
    state.aircraft = Array.isArray(aircraftRaw) ? aircraftRaw : [];
    state.roles = Array.isArray(rolesRaw) ? rolesRaw : [];

    const aircraftSeatsMap = new Map(state.aircraft.map((a) => [a.aircraftID, a.totalSeats]));
    const todayStr = new Date().toISOString().slice(0, 10);

    state.flights = (Array.isArray(flightsRaw) ? flightsRaw : []).map((f) => {
      const depStr = api.formatDateTime(f.departureTime);
      const arrStr = api.formatDateTime(f.arrivalTime);
      const totalSeats = aircraftSeatsMap.get(f.aircraftID) || Math.max(Number(f.availableSeats || 0), 1);
      return {
        flightID: f.flightID,
        id: f.flightNumber,
        airline: f.airlineName || 'Flyra',
        originAirportID: f.originAirportID,
        destinationAirportID: f.destinationAirportID,
        aircraftID: f.aircraftID,
        from: api.extractCity(f.originAirportName, f.originAirportCode),
        fromCode: f.originAirportCode || '',
        to: api.extractCity(f.destinationAirportName, f.destinationAirportCode),
        toCode: f.destinationAirportCode || '',
        departure: depStr,
        arrival: arrStr,
        departureIso: f.departureTime,
        arrivalIso: f.arrivalTime,
        duration: api.formatDuration(f.departureTime, f.arrivalTime),
        aircraft: f.aircraftRegistrationNo || 'Flyra Fleet',
        gate: f.gate || 'A01',
        baggageAllowance: f.baggageAllowance ?? 23,
        refundPolicy: f.refundPolicy || '',
        availableSeats: Number(f.availableSeats ?? 0),
        totalSeats,
        price: Number(f.price || 0),
        status: f.status || 'Scheduled',
        scheduleGroup: String(f.departureTime || '').slice(0, 10) === todayStr ? 'today' : 'upcoming'
      };
    });

    const flightById = new Map(state.flights.map((f) => [f.flightID, f]));
    const customerById = new Map((Array.isArray(customersRaw) ? customersRaw : []).map((c) => [c.customerID, c]));

    const rawPayments = Array.isArray(paymentsRaw) ? paymentsRaw : [];
    const paymentByBookingId = new Map();
    rawPayments.forEach((p) => {
      if (!paymentByBookingId.has(p.bookingID)) {
        paymentByBookingId.set(p.bookingID, p);
      }
    });

    const bookingCountByCustomer = new Map();
    const rawBookings = Array.isArray(bookingsRaw) ? bookingsRaw : [];
    rawBookings.forEach((b) => {
      bookingCountByCustomer.set(b.customerID, (bookingCountByCustomer.get(b.customerID) || 0) + 1);
    });

    const passengerCountByBooking = new Map();
    (Array.isArray(bookingPassengersRaw) ? bookingPassengersRaw : []).forEach((item) => {
      passengerCountByBooking.set(item.bookingID, (passengerCountByBooking.get(item.bookingID) || 0) + 1);
    });

    state.bookings = rawBookings.map((b) => {
      const f = flightById.get(b.flightID);
      const c = customerById.get(b.customerID);
      const pay = paymentByBookingId.get(b.bookingID);
      return {
        bookingID: b.bookingID,
        ref: b.bookingReference,
        customerID: b.customerID,
        customer: b.customerName || c?.fullName || `Customer #${b.customerID}`,
        email: c?.email || '—',
        flightID: b.flightID,
        flight: b.flightNumber || f?.id || `FL-${b.flightID}`,
        route: f ? `${f.from} → ${f.to}` : '—',
        date: api.formatDateTime(b.createdAt),
        createdAt: b.createdAt,
        passengers: passengerCountByBooking.get(b.bookingID) || 0,
        totalPrice: Number(b.totalPrice || 0),
        paymentStatus: pay ? pay.paymentStatus : 'Pending',
        paymentID: pay ? pay.paymentID : null,
        bookingStatus: b.status || 'Pending'
      };
    });

    const bookingById = new Map(state.bookings.map((b) => [b.bookingID, b]));

    state.customers = (Array.isArray(customersRaw) ? customersRaw : []).map((c) => ({
      customerID: c.customerID,
      id: `CUS-${String(c.customerID).padStart(2, '0')}`,
      initials: getInitials(c.fullName),
      name: c.fullName,
      email: c.email,
      phone: c.phoneNumber || '—',
      bookings: bookingCountByCustomer.get(c.customerID) || 0,
      country: c.isEmailVerified ? 'Verified' : 'Standard',
      status: c.accountStatus || 'Active',
      isEmailVerified: Boolean(c.isEmailVerified)
    }));

    const avatarColors = ['#2563EB', '#0D9488', '#16A34A', '#EA580C', '#DC2626', '#0891B2'];
    state.employees = (Array.isArray(employeesRaw) ? employeesRaw : []).map((emp, idx) => {
      if (emp.employeeID === session.userId) {
        state.profile.phone = emp.phoneNumber || '—';
        state.profile.lastLogin = api.formatDateTime(emp.createdAt);
      }
      return {
        employeeID: emp.employeeID,
        id: `EMP-${String(emp.employeeID).padStart(2, '0')}`,
        initials: getInitials(emp.fullName),
        color: avatarColors[idx % avatarColors.length],
        name: emp.fullName,
        email: emp.email,
        phone: emp.phoneNumber || '—',
        roleID: emp.roleID,
        role: emp.roleName || 'Staff',
        department: emp.roleName || 'Operations',
        status: emp.accountStatus || 'Active'
      };
    });

    state.payments = rawPayments.map((p) => {
      const b = bookingById.get(p.bookingID);
      return {
        paymentID: p.paymentID,
        id: `TXN-${String(p.paymentID).padStart(3, '0')}`,
        bookingID: p.bookingID,
        booking: p.bookingReference || b?.ref || `BK-${p.bookingID}`,
        customer: b?.customer || 'Customer',
        amount: Number(p.amount || 0),
        method: p.paymentMethod || 'Card',
        status: p.paymentStatus || 'Pending',
        date: String(p.paidAt || p.createdAt || '').slice(0, 10),
        rawDate: p.paidAt || p.createdAt
      };
    });

    state.refunds = state.payments
      .filter((p) => p.status === 'Refunded' || p.status === 'Paid' || p.status === 'Failed')
      .map((p) => ({
        paymentID: p.paymentID,
        id: `REF-${String(p.paymentID).padStart(3, '0')}`,
        booking: p.booking,
        customer: p.customer,
        amount: p.amount,
        reason: p.status === 'Refunded' ? 'Refunded transaction' : (p.status === 'Failed' ? 'Failed transaction' : 'Paid transaction (eligible for refund)'),
        status: p.status === 'Refunded' ? 'Processed' : (p.status === 'Failed' ? 'Rejected' : 'Approved'),
        paymentStatus: p.status,
        date: p.date
      }));

    state.notifications = (Array.isArray(notifRaw) ? notifRaw : []).map((n) => {
      const titleLower = (n.title || '').toLowerCase();
      const category = titleLower.includes('flight') ? 'Flight' : (titleLower.includes('payment') ? 'Payment' : (titleLower.includes('refund') ? 'Refund' : 'Booking'));
      return {
        notificationID: n.notificationID,
        id: `NOT-${n.notificationID}`,
        category,
        title: n.title,
        message: n.message,
        time: api.formatDateTime(n.createdAt),
        unread: !n.isRead
      };
    });

    state.activities = (Array.isArray(logsRaw) ? logsRaw : []).map((a, idx) => {
      const actor = a.employeeName || a.customerName || 'System';
      return {
        initials: getInitials(actor),
        color: avatarColors[idx % avatarColors.length],
        actor,
        action: a.action,
        target: `${a.entityName} #${a.entityID}`,
        time: api.formatDateTime(a.createdAt)
      };
    });

    buildCharts();
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, 3500);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function openDetailModal(title, rows) {
    const titleEl = document.getElementById('detailModalTitle');
    const bodyEl = document.getElementById('detailModalBody');
    if (!titleEl || !bodyEl) return;
    titleEl.textContent = title;
    bodyEl.innerHTML = `
      <div class="detail-grid">
        ${rows.map(([label, val]) => `
          <div>
            <div class="detail-item-label">${escapeHtml(label)}</div>
            <div class="detail-item-val">${val}</div>
          </div>
        `).join('')}
      </div>
    `;
    openModal('detailModal');
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') document.documentElement.classList.add('dark');
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
      });
    }
  }

  function syncHeaderProfileAndBadge() {
    const p = state.profile;
    document.querySelectorAll('.js-user-name').forEach((el) => { el.textContent = p.name; });
    document.querySelectorAll('.js-user-initials').forEach((el) => { el.textContent = p.initials || getInitials(p.name); });
    document.querySelectorAll('.js-user-title').forEach((el) => { el.textContent = p.title || p.role; });

    const unreadCount = (state.notifications || []).filter((n) => n.unread).length;
    const badge = document.getElementById('topbarNotifBadge');
    if (badge) {
      badge.textContent = String(unreadCount);
      badge.classList.toggle('hidden', unreadCount === 0);
    }
  }

  function initShell() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const menuBtn = document.getElementById('mobileMenuBtn');

    if (menuBtn && sidebar && overlay) {
      menuBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
        overlay.classList.add('open');
      });
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
      });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        api.clearSession();
        window.location.href = '../user/login.html?mode=employee';
      });
    }

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('open');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
      }
    });

    const searchInput = document.getElementById('globalSearchInput');
    const resultsBox = document.getElementById('globalSearchResults');
    if (searchInput && resultsBox) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          resultsBox.classList.remove('open');
          resultsBox.innerHTML = '';
          return;
        }
        const items = [];
        state.flights.forEach((f) => {
          if (`${f.id} ${f.from} ${f.to}`.toLowerCase().includes(q)) {
            items.push({ label: `${f.id} · ${f.from} → ${f.to}`, kind: 'Flight', href: 'flights.html' });
          }
        });
        state.bookings.forEach((b) => {
          if (`${b.ref} ${b.customer} ${b.flight}`.toLowerCase().includes(q)) {
            items.push({ label: `${b.ref} · ${b.customer}`, kind: 'Booking', href: 'bookings.html' });
          }
        });
        state.customers.forEach((c) => {
          if (`${c.name} ${c.email}`.toLowerCase().includes(q)) {
            items.push({ label: `${c.name}`, kind: 'Customer', href: 'customers.html' });
          }
        });
        state.employees.forEach((emp) => {
          if (`${emp.name} ${emp.role}`.toLowerCase().includes(q)) {
            items.push({ label: `${emp.name} · ${emp.role}`, kind: 'Employee', href: 'employees.html' });
          }
        });

        resultsBox.innerHTML = items.length
          ? items.slice(0, 8).map((it) => `
            <a href="${it.href}" class="search-result-item">
              <span>${escapeHtml(it.label)}</span>
              <span class="search-result-kind">${escapeHtml(it.kind)}</span>
            </a>
          `).join('')
          : '<div class="search-result-item"><span>No matching records found</span></div>';
        resultsBox.classList.add('open');
      });

      document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !resultsBox.contains(e.target)) {
          resultsBox.classList.remove('open');
        }
      });
    }
  }

  /* ---------- Interactive SVG Charts ---------- */
  function renderBarChart(containerId, data) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const width = 560;
    const height = 220;
    const pad = { top: 18, right: 16, bottom: 28, left: 16 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(...data.map((d) => d.value), 5) * 1.15;
    const step = plotW / Math.max(data.length, 1);
    const barW = Math.min(44, step * 0.56);

    const gridLines = [0.25, 0.5, 0.75, 1].map((ratio) => {
      const y = pad.top + plotH * (1 - ratio);
      return `<line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="var(--border-color)" stroke-dasharray="3 3" />`;
    }).join('');

    const bars = data.map((d, i) => {
      const bh = (d.value / maxVal) * plotH;
      const x = pad.left + i * step + (step - barW) / 2;
      const y = pad.top + plotH - bh;
      return `
        <g class="chart-bar-group" data-label="${escapeHtml(d.label)}" data-val="${d.value} bookings">
          <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="6" fill="url(#flyraBarGrad)" style="cursor:pointer" />
          <text x="${x + barW / 2}" y="${height - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${escapeHtml(d.label)}</text>
        </g>
      `;
    }).join('');

    el.innerHTML = `
      <div class="chart-tooltip"></div>
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="220" preserveAspectRatio="none">
        <defs>
          <linearGradient id="flyraBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2563eb" />
            <stop offset="100%" stop-color="#93c5fd" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${bars}
      </svg>
    `;
    attachChartTooltips(el, '.chart-bar-group');
  }

  function renderAreaChart(containerId, data, colorHex, gradId, valuePrefix = '$') {
    const el = document.getElementById(containerId);
    if (!el || !data.length) return;
    const width = 560;
    const height = 220;
    const pad = { top: 20, right: 20, bottom: 28, left: 20 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(...data.map((d) => d.value), 10) * 1.15;
    const minVal = Math.min(...data.map((d) => d.value)) * 0.45;
    const span = Math.max(maxVal - minVal, 1);

    const pts = data.map((d, i) => {
      const x = data.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (data.length - 1)) * plotW;
      const y = pad.top + plotH - ((d.value - minVal) / span) * plotH;
      return { x, y, ...d };
    });

    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

    const gridLines = [0.25, 0.5, 0.75].map((ratio) => {
      const y = pad.top + plotH * ratio;
      return `<line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="var(--border-color)" stroke-dasharray="3 3" />`;
    }).join('');

    const dots = pts.map((p) => `
      <g class="chart-pt-group" data-label="${escapeHtml(p.label)}" data-val="${valuePrefix}${p.value.toLocaleString('en-US')}">
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" fill="transparent" style="cursor:pointer" />
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#ffffff" stroke="${colorHex}" stroke-width="2" />
        <text x="${p.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${escapeHtml(p.label)}</text>
      </g>
    `).join('');

    el.innerHTML = `
      <div class="chart-tooltip"></div>
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="220" preserveAspectRatio="none">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${colorHex}" stop-opacity="0.22" />
            <stop offset="100%" stop-color="${colorHex}" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaD}" fill="url(#${gradId})" />
        <path d="${lineD}" fill="none" stroke="${colorHex}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}
      </svg>
    `;
    attachChartTooltips(el, '.chart-pt-group');
  }

  function attachChartTooltips(container, selector) {
    const tooltip = container.querySelector('.chart-tooltip');
    if (!tooltip) return;
    container.querySelectorAll(selector).forEach((node) => {
      node.addEventListener('mouseenter', () => {
        tooltip.textContent = `${node.getAttribute('data-label')}: ${node.getAttribute('data-val')}`;
        const rect = node.getBoundingClientRect();
        const parentRect = container.getBoundingClientRect();
        tooltip.style.left = `${rect.left - parentRect.left + rect.width / 2}px`;
        tooltip.style.top = `${Math.max(24, rect.top - parentRect.top)}px`;
        tooltip.style.opacity = '1';
      });
      node.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });
    });
  }

  function renderDonutChart(containerId, flights) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const statuses = [
      { key: 'Scheduled', color: '#2563EB' },
      { key: 'Delayed', color: '#F59E0B' },
      { key: 'Boarding', color: '#14B8A6' },
      { key: 'Departed', color: '#6366F1' },
      { key: 'Cancelled', color: '#EF4444' },
      { key: 'Completed', color: '#22C55E' }
    ];
    const total = Math.max(flights.length, 1);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const segments = statuses.map((s) => {
      const count = flights.filter((f) => f.status === s.key).length;
      const len = (count / total) * circumference;
      const seg = count > 0
        ? `<circle cx="80" cy="80" r="${radius}" fill="none" stroke="${s.color}" stroke-width="20" stroke-dasharray="${len} ${circumference - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 80 80)" />`
        : '';
      offset += len;
      return { ...s, count, seg };
    });

    el.innerHTML = `
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 160 160" width="160" height="160">
          <circle cx="80" cy="80" r="${radius}" fill="none" stroke="var(--bg-subtle)" stroke-width="20" />
          ${segments.map((s) => s.seg).join('')}
        </svg>
        <div class="donut-center-label">
          <div class="donut-center-val tabular-nums">${flights.length}</div>
          <div class="donut-center-sub">Total</div>
        </div>
      </div>
      <div class="donut-legend">
        ${segments.map((s) => `
          <div class="donut-legend-row">
            <span class="donut-legend-left"><span class="legend-dot" style="background:${s.color}"></span>${escapeHtml(s.key)}</span>
            <span class="donut-legend-val">${s.count}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ---------- Page Renderers ---------- */
  function initDashboard() {
    const kpiContainer = document.getElementById('dashboardKpis');
    const totalRevenue = state.payments.filter((p) => p.status === 'Paid').reduce((acc, p) => acc + Number(p.amount), 0);
    const delayedCount = state.flights.filter((f) => f.status === 'Delayed').length;
    const todayStr = new Date().toISOString().slice(0, 10);

    const kpis = [
      { icon: ICONS.plane, tone: 'blue', trend: 'Live', dir: 'up', value: state.flights.length, label: 'Total Flights' },
      { icon: ICONS.plane, tone: 'teal', trend: 'Today', dir: 'up', value: state.flights.filter((f) => f.scheduleGroup === 'today').length, label: "Today's Flights" },
      { icon: ICONS.ticket, tone: 'green', trend: 'Live', dir: 'up', value: state.bookings.length, label: 'Total Bookings' },
      { icon: ICONS.ticket, tone: 'amber', trend: 'Today', dir: 'up', value: state.bookings.filter((b) => String(b.createdAt).startsWith(todayStr)).length, label: "Today's Bookings" },
      { icon: ICONS.users, tone: 'blue', trend: 'Live', dir: 'up', value: state.customers.length, label: 'Total Customers' },
      { icon: ICONS.userPlus, tone: 'teal', trend: 'Live', dir: 'up', value: state.employees.length, label: 'Total Employees' },
      { icon: ICONS.dollar, tone: 'green', trend: 'Paid', dir: 'up', value: formatMoney(totalRevenue), label: 'Total Revenue' },
      { icon: ICONS.alert, tone: 'red', trend: 'Alert', dir: 'down', value: delayedCount, label: 'Delayed Flights' }
    ];

    if (kpiContainer) {
      kpiContainer.innerHTML = kpis.map((k) => `
        <div class="kpi-card">
          <div class="kpi-top"><div class="kpi-icon-box ${k.tone}">${k.icon}</div><span class="kpi-trend ${k.dir}">${k.trend}</span></div>
          <div><div class="kpi-value tabular-nums">${escapeHtml(k.value)}</div><div class="kpi-label">${escapeHtml(k.label)}</div></div>
        </div>
      `).join('');
    }

    renderBarChart('bookingTrendsChart', state.charts.bookingTrends);
    renderDonutChart('flightStatusDonut', state.flights);
    renderAreaChart('revenueTrendsChart', state.charts.revenueTrends, '#16a34a', 'revGreenGrad');

    const cancelledEl = document.getElementById('cancelledFlightsList');
    if (cancelledEl) {
      const cancelled = state.flights.filter((f) => f.status === 'Cancelled');
      cancelledEl.innerHTML = cancelled.length
        ? cancelled.map((f) => `
          <div class="cancelled-item">
            <div class="cancelled-left"><div class="cancelled-icon">${ICONS.alert}</div><div><div class="cell-primary">${escapeHtml(f.id)}</div><div class="cell-sub">${escapeHtml(f.from)} — ${escapeHtml(f.to)}</div></div></div>
            ${statusBadge('Cancelled')}
          </div>
        `).join('')
        : '<div class="empty-state">No cancelled flights</div>';
    }

    const recentBookingsEl = document.getElementById('recentBookingsList');
    if (recentBookingsEl) {
      recentBookingsEl.innerHTML = state.bookings.length
        ? state.bookings.slice(0, 5).map((b) => `
          <div class="recent-row">
            <div class="recent-row-left"><div class="ticket-icon-box">${ICONS.ticket}</div><div><div class="cell-primary mono-id">${escapeHtml(b.ref)}</div><div class="cell-sub">${escapeHtml(b.customer)} — ${escapeHtml(b.flight)}</div></div></div>
            ${statusBadge(b.bookingStatus)}
          </div>
        `).join('')
        : '<div class="empty-state">No bookings yet</div>';
    }

    const activitiesEl = document.getElementById('recentActivitiesList');
    if (activitiesEl) {
      activitiesEl.innerHTML = state.activities.length
        ? state.activities.slice(0, 6).map((a) => `
          <div class="recent-row">
            <div class="recent-row-left">
              <div class="activity-avatar" style="background:${escapeHtml(a.color)}">${escapeHtml(a.initials)}</div>
              <div>
                <div class="activity-text"><strong>${escapeHtml(a.actor)}</strong> ${escapeHtml(a.action)} <span class="activity-target">${escapeHtml(a.target)}</span></div>
                <div class="cell-sub">${escapeHtml(a.time)}</div>
              </div>
            </div>
          </div>
        `).join('')
        : '<div class="empty-state">No recent activity</div>';
    }
  }

  function initFlights() {
    const tbody = document.getElementById('flightsTableBody');
    const searchInput = document.getElementById('flightsSearchInput');
    const addBtn = document.getElementById('openAddFlightBtn');
    const addAirportBtn = document.getElementById('openAddAirportBtn');
    const addAircraftBtn = document.getElementById('openAddAircraftBtn');
    const form = document.getElementById('flightForm');
    const airportForm = document.getElementById('airportForm');
    const aircraftForm = document.getElementById('aircraftForm');
    const statuses = ['Scheduled', 'Delayed', 'Boarding', 'Departed', 'Cancelled', 'Completed'];

    function populateFlightSelects() {
      const fromSel = document.getElementById('flightFromInput');
      const toSel = document.getElementById('flightToInput');
      const acSel = document.getElementById('flightAircraftInput');
      if (fromSel && toSel) {
        const opts = state.airports.length
          ? state.airports.map((a) => `<option value="${a.airportID}">${escapeHtml(a.city)} (${escapeHtml(a.code)}) - ${escapeHtml(a.name)}</option>`).join('')
          : '<option value="">No airports — click + Add Airport first</option>';
        fromSel.innerHTML = opts;
        toSel.innerHTML = opts;
        if (state.airports.length > 1) toSel.selectedIndex = 1;
      }
      if (acSel) {
        acSel.innerHTML = state.aircraft.length
          ? state.aircraft.map((a) => `<option value="${a.aircraftID}">${escapeHtml(a.registrationNo)} — ${escapeHtml(a.model)} (${a.totalSeats} seats)</option>`).join('')
          : '<option value="">No aircraft — click + Add Aircraft first</option>';
      }
    }

    function render(query = '') {
      const q = query.trim().toLowerCase();
      const rows = state.flights.filter((f) =>
        `${f.id} ${f.airline} ${f.from} ${f.to} ${f.status}`.toLowerCase().includes(q)
      );

      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="10" class="empty-state">No flights found. Add an airport, aircraft, and flight to begin.</td></tr>';
        return;
      }

      tbody.innerHTML = rows.map((f) => `
        <tr>
          <td class="cell-primary mono-id">${escapeHtml(f.id)}</td>
          <td>${escapeHtml(f.airline)}</td>
          <td>${escapeHtml(f.from)} (${escapeHtml(f.fromCode)})</td>
          <td>${escapeHtml(f.to)} (${escapeHtml(f.toCode)})</td>
          <td class="tabular-nums">${escapeHtml(f.departure)}</td>
          <td class="tabular-nums">${escapeHtml(f.arrival)}</td>
          <td class="tabular-nums ${f.availableSeats === 0 ? 'seats-full' : ''}">${f.availableSeats}/${f.totalSeats}</td>
          <td class="cell-primary tabular-nums">${formatMoney(f.price)}</td>
          <td>
            <div class="status-cell-wrap">
              ${statusBadge(f.status)}
              <select class="inline-status-select" data-flight-status="${f.flightID}" aria-label="Update flight status">
                ${statuses.map((s) => `<option value="${s}" ${s === f.status ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
          </td>
          <td>
            <div class="actions-cell">
              <button type="button" class="action-icon-btn" data-view-flight="${f.flightID}" title="View">${ICONS.eye}</button>
              <button type="button" class="action-icon-btn" data-edit-flight="${f.flightID}" title="Edit">${ICONS.edit}</button>
              <button type="button" class="action-icon-btn danger" data-delete-flight="${f.flightID}" title="Delete">${ICONS.trash}</button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    populateFlightSelects();
    render();
    if (searchInput) searchInput.addEventListener('input', () => render(searchInput.value));

    tbody.addEventListener('change', async (e) => {
      const sel = e.target.closest('[data-flight-status]');
      if (!sel) return;
      const flightId = Number(sel.getAttribute('data-flight-status'));
      const flight = state.flights.find((f) => f.flightID === flightId);
      if (!flight) return;
      try {
        await api.flights.update(flightId, {
          flightNumber: flight.id,
          originAirportID: flight.originAirportID,
          destinationAirportID: flight.destinationAirportID,
          aircraftID: flight.aircraftID,
          departureTime: flight.departureIso,
          arrivalTime: flight.arrivalIso,
          airlineName: flight.airline,
          price: flight.price,
          baggageAllowance: flight.baggageAllowance,
          refundPolicy: flight.refundPolicy,
          gate: flight.gate,
          status: sel.value
        });
        await loadState();
        render(searchInput ? searchInput.value : '');
        showToast(`Flight ${flight.id} updated to ${sel.value}`);
      } catch (err) {
        showToast(err.message || 'Could not update flight status', 'error');
        render(searchInput ? searchInput.value : '');
      }
    });

    tbody.addEventListener('click', async (e) => {
      const viewBtn = e.target.closest('[data-view-flight]');
      const editBtn = e.target.closest('[data-edit-flight]');
      const delBtn = e.target.closest('[data-delete-flight]');

      if (viewBtn) {
        const f = state.flights.find((item) => item.flightID === Number(viewBtn.getAttribute('data-view-flight')));
        if (f) {
          openDetailModal(`Flight ${f.id}`, [
            ['Route', `${escapeHtml(f.from)} (${escapeHtml(f.fromCode)}) → ${escapeHtml(f.to)} (${escapeHtml(f.toCode)})`],
            ['Status', statusBadge(f.status)],
            ['Departure', escapeHtml(f.departure)],
            ['Arrival', escapeHtml(f.arrival)],
            ['Aircraft', escapeHtml(f.aircraft)],
            ['Gate', escapeHtml(f.gate)],
            ['Available Seats', `${f.availableSeats} / ${f.totalSeats}`],
            ['Ticket Price', formatMoney(f.price)]
          ]);
        }
      } else if (editBtn) {
        const f = state.flights.find((item) => item.flightID === Number(editBtn.getAttribute('data-edit-flight')));
        if (f) {
          populateFlightSelects();
          document.getElementById('flightModalTitle').textContent = `Edit Flight ${f.id}`;
          document.getElementById('flightSubmitBtn').textContent = 'Save Changes';
          document.getElementById('flightEditOriginalId').value = String(f.flightID);
          document.getElementById('flightNumberInput').value = f.id;
          document.getElementById('flightAirlineInput').value = f.airline;
          document.getElementById('flightFromInput').value = String(f.originAirportID);
          document.getElementById('flightToInput').value = String(f.destinationAirportID);
          document.getElementById('flightDepartureInput').value = toDatetimeLocalValue(f.departureIso);
          document.getElementById('flightArrivalInput').value = toDatetimeLocalValue(f.arrivalIso);
          document.getElementById('flightAircraftInput').value = String(f.aircraftID);
          document.getElementById('flightPriceInput').value = f.price;
          document.getElementById('flightGateInput').value = f.gate || 'A01';
          document.getElementById('flightBaggageInput').value = f.baggageAllowance ?? 23;
          openModal('flightModal');
        }
      } else if (delBtn) {
        const flightId = Number(delBtn.getAttribute('data-delete-flight'));
        try {
          await api.flights.remove(flightId);
          await loadState();
          render(searchInput ? searchInput.value : '');
          showToast('Flight removed');
        } catch (err) {
          showToast(err.message || 'Could not delete flight', 'error');
        }
      }
    });

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        form.reset();
        populateFlightSelects();
        document.getElementById('flightEditOriginalId').value = '';
        document.getElementById('flightAirlineInput').value = 'Flyra';
        document.getElementById('flightGateInput').value = 'A01';
        document.getElementById('flightBaggageInput').value = '23';
        const tomorrow = new Date(Date.now() + 86400000);
        const arr = new Date(Date.now() + 86400000 + 3 * 3600000);
        document.getElementById('flightDepartureInput').value = toDatetimeLocalValue(tomorrow.toISOString());
        document.getElementById('flightArrivalInput').value = toDatetimeLocalValue(arr.toISOString());
        document.getElementById('flightModalTitle').textContent = 'Add New Flight';
        document.getElementById('flightSubmitBtn').textContent = 'Create Flight';
        openModal('flightModal');
      });
    }

    if (addAirportBtn) addAirportBtn.addEventListener('click', () => openModal('airportModal'));
    if (addAircraftBtn) addAircraftBtn.addEventListener('click', () => openModal('aircraftModal'));

    if (airportForm) {
      airportForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api.airports.create({
            code: document.getElementById('airportCodeInput').value.trim().toUpperCase(),
            name: document.getElementById('airportNameInput').value.trim(),
            city: document.getElementById('airportCityInput').value.trim(),
            country: document.getElementById('airportCountryInput').value.trim()
          });
          await loadState();
          populateFlightSelects();
          airportForm.reset();
          closeModal('airportModal');
          showToast('Airport added');
        } catch (err) {
          showToast(err.message || 'Could not add airport', 'error');
        }
      });
    }

    if (aircraftForm) {
      aircraftForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const seatCount = Math.min(300, Math.max(1, Number(document.getElementById('aircraftSeatsInput').value) || 30));
        try {
          const created = await api.aircraft.create({
            registrationNo: document.getElementById('aircraftRegInput').value.trim().toUpperCase(),
            model: document.getElementById('aircraftModelInput').value.trim(),
            totalSeats: seatCount,
            isActive: true
          });
          // Generate seat rows (A-F) required by FlightService when creating flights
          const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
          for (let i = 0; i < seatCount; i++) {
            const row = Math.floor(i / 6) + 1;
            const seatNumber = `${row}${letters[i % 6]}`;
            await api.aircraftSeats.create({
              aircraftID: created.aircraftID,
              seatNumber,
              seatClass: row <= 2 ? 'Business' : 'Economy'
            });
          }
          await loadState();
          populateFlightSelects();
          aircraftForm.reset();
          closeModal('aircraftModal');
          showToast(`Aircraft & ${seatCount} seats created`);
        } catch (err) {
          showToast(err.message || 'Could not add aircraft', 'error');
        }
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('flightEditOriginalId').value;
        const dto = {
          flightNumber: document.getElementById('flightNumberInput').value.trim().toUpperCase(),
          airlineName: document.getElementById('flightAirlineInput').value.trim() || 'Flyra',
          originAirportID: Number(document.getElementById('flightFromInput').value),
          destinationAirportID: Number(document.getElementById('flightToInput').value),
          departureTime: document.getElementById('flightDepartureInput').value,
          arrivalTime: document.getElementById('flightArrivalInput').value,
          aircraftID: Number(document.getElementById('flightAircraftInput').value),
          price: Number(document.getElementById('flightPriceInput').value) || 320,
          gate: document.getElementById('flightGateInput').value.trim() || 'A01',
          baggageAllowance: Number(document.getElementById('flightBaggageInput').value) || 23,
          status: 'Scheduled'
        };

        try {
          if (editId) {
            const existing = state.flights.find((f) => f.flightID === Number(editId));
            if (existing) dto.status = existing.status;
            await api.flights.update(Number(editId), dto);
            showToast(`Flight ${dto.flightNumber} updated`);
          } else {
            await api.flights.create(dto);
            showToast(`Flight ${dto.flightNumber} created`);
          }
          await loadState();
          closeModal('flightModal');
          render(searchInput ? searchInput.value : '');
        } catch (err) {
          showToast(err.message || 'Could not save flight', 'error');
        }
      });
    }
  }

  function initBookings() {
    const tbody = document.getElementById('bookingsTableBody');
    const searchInput = document.getElementById('bookingsSearchInput');

    function render(query = '') {
      const q = query.trim().toLowerCase();
      const rows = state.bookings.filter((b) =>
        `${b.ref} ${b.customer} ${b.email} ${b.flight} ${b.route} ${b.bookingStatus}`.toLowerCase().includes(q)
      );

      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No bookings found.</td></tr>';
        return;
      }

      tbody.innerHTML = rows.map((b) => `
        <tr>
          <td class="cell-primary mono-id">${escapeHtml(b.ref)}</td>
          <td><div class="cell-primary">${escapeHtml(b.customer)}</div><div class="cell-sub">${escapeHtml(b.email)}</div></td>
          <td><div class="cell-primary">${escapeHtml(b.flight)}</div><div class="cell-sub">${escapeHtml(b.route)}</div></td>
          <td class="tabular-nums">${escapeHtml(b.date)}</td>
          <td><span class="passengers-cell tabular-nums">${ICONS.user} ${b.passengers}</span></td>
          <td class="cell-primary tabular-nums">${formatMoney(b.totalPrice)}</td>
          <td>${statusBadge(b.paymentStatus)}</td>
          <td>${statusBadge(b.bookingStatus)}</td>
          <td>
            <div class="actions-cell booking-actions">
              ${b.bookingStatus === 'Pending' && b.paymentID && b.paymentStatus === 'Pending' ? `<button type="button" class="action-icon-btn success" data-confirm-booking="${b.bookingID}" title="Verify payment & confirm booking">${ICONS.checkCircle}</button>` : ''}
              <button type="button" class="action-icon-btn" data-view-booking="${b.bookingID}" title="View">${ICONS.eye}</button>
              ${b.bookingStatus === 'Pending' && b.paymentStatus !== 'Paid' ? `<button type="button" class="action-icon-btn danger" data-cancel-booking="${b.bookingID}" title="Cancel booking">${ICONS.xCircle}</button>` : ''}
            </div>
          </td>
        </tr>
      `).join('');
    }

    render();
    if (searchInput) searchInput.addEventListener('input', () => render(searchInput.value));

    tbody.addEventListener('click', async (e) => {
      const confirmBtn = e.target.closest('[data-confirm-booking]');
      const viewBtn = e.target.closest('[data-view-booking]');
      const cancelBtn = e.target.closest('[data-cancel-booking]');

      if (confirmBtn) {
        const b = state.bookings.find((item) => item.bookingID === Number(confirmBtn.getAttribute('data-confirm-booking')));
        if (b && b.paymentID) {
          try {
            await api.payments.updateStatus(b.paymentID, 'Paid');
            await loadState();
            render(searchInput ? searchInput.value : '');
            showToast(`Booking ${b.ref} confirmed via payment verification`);
          } catch (err) {
            showToast(err.message || 'Could not confirm booking', 'error');
          }
        }
      } else if (viewBtn) {
        const b = state.bookings.find((item) => item.bookingID === Number(viewBtn.getAttribute('data-view-booking')));
        if (b) {
          openDetailModal(`Booking ${b.ref}`, [
            ['Customer', escapeHtml(b.customer)],
            ['Email', escapeHtml(b.email)],
            ['Flight', `${escapeHtml(b.flight)} (${escapeHtml(b.route)})`],
            ['Created', escapeHtml(b.date)],
            ['Passengers', String(b.passengers)],
            ['Total Price', formatMoney(b.totalPrice)],
            ['Payment Status', statusBadge(b.paymentStatus)],
            ['Booking Status', statusBadge(b.bookingStatus)]
          ]);
        }
      } else if (cancelBtn) {
        const b = state.bookings.find((item) => item.bookingID === Number(cancelBtn.getAttribute('data-cancel-booking')));
        if (b) {
          try {
            await api.bookings.update(b.bookingID, { status: 'Cancelled' });
            await loadState();
            render(searchInput ? searchInput.value : '');
            showToast(`Booking ${b.ref} cancelled`);
          } catch (err) {
            showToast(err.message || 'Could not cancel booking', 'error');
          }
        }
      }
    });
  }

  function initCustomers() {
    const tbody = document.getElementById('customersTableBody');

    function render() {
      if (!state.customers.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No customers registered yet.</td></tr>';
        return;
      }
      tbody.innerHTML = state.customers.map((c) => `
        <tr>
          <td><div class="customer-name-cell"><div class="customer-avatar">${escapeHtml(c.initials)}</div><span class="cell-primary">${escapeHtml(c.name)}</span></div></td>
          <td>${escapeHtml(c.email)}</td>
          <td class="tabular-nums">${escapeHtml(c.phone)}</td>
          <td class="cell-primary tabular-nums">${c.bookings}</td>
          <td>${escapeHtml(c.country)}</td>
          <td>${statusBadge(c.status)}</td>
          <td>
            <div class="actions-cell">
              <button type="button" class="action-icon-btn" data-view-customer="${c.customerID}" title="View customer">${ICONS.eye}</button>
              <button type="button" class="action-icon-btn ${c.status === 'Active' ? 'danger' : 'success'}" data-toggle-customer="${c.customerID}" title="${c.status === 'Active' ? 'Block customer' : 'Unblock customer'}">
                ${c.status === 'Active' ? ICONS.ban : ICONS.checkCircle}
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    render();

    tbody.addEventListener('click', async (e) => {
      const viewBtn = e.target.closest('[data-view-customer]');
      const toggleBtn = e.target.closest('[data-toggle-customer]');

      if (viewBtn) {
        const c = state.customers.find((item) => item.customerID === Number(viewBtn.getAttribute('data-view-customer')));
        if (c) {
          openDetailModal(c.name, [
            ['Customer ID', escapeHtml(c.id)],
            ['Status', statusBadge(c.status)],
            ['Email', escapeHtml(c.email)],
            ['Phone', escapeHtml(c.phone)],
            ['Verification', escapeHtml(c.country)],
            ['Total Bookings', String(c.bookings)]
          ]);
        }
      } else if (toggleBtn) {
        const c = state.customers.find((item) => item.customerID === Number(toggleBtn.getAttribute('data-toggle-customer')));
        if (c) {
          const nextStatus = c.status === 'Active' ? 'Blocked' : 'Active';
          try {
            await api.customers.update(c.customerID, {
              email: c.email,
              fullName: c.name,
              phoneNumber: c.phone === '—' ? '0000000000' : c.phone,
              accountStatus: nextStatus,
              isEmailVerified: c.isEmailVerified
            });
            await loadState();
            render();
            showToast(`${c.name} is now ${nextStatus}`);
          } catch (err) {
            showToast(err.message || 'Could not update customer status', 'error');
          }
        }
      }
    });
  }

  function initEmployees() {
    const tbody = document.getElementById('employeesTableBody');
    const addBtn = document.getElementById('openAddEmployeeBtn');
    const form = document.getElementById('employeeForm');
    const roleSelect = document.getElementById('employeeRoleInput');
    const passWrap = document.getElementById('employeePasswordWrap');
    const passInput = document.getElementById('employeePasswordInput');

    function populateRoles() {
      if (roleSelect && state.roles.length) {
        roleSelect.innerHTML = state.roles.map((r) => `<option value="${r.roleID}">${escapeHtml(r.roleName)}</option>`).join('');
      }
    }

    function render() {
      if (!state.employees.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No employees found.</td></tr>';
        return;
      }
      tbody.innerHTML = state.employees.map((emp) => `
        <tr>
          <td><div class="employee-name-cell"><div class="employee-avatar" style="background:${escapeHtml(emp.color)}">${escapeHtml(emp.initials)}</div><span class="cell-primary">${escapeHtml(emp.name)}</span></div></td>
          <td>${escapeHtml(emp.email)}</td>
          <td>${escapeHtml(emp.role)}</td>
          <td>${escapeHtml(emp.department)}</td>
          <td>${statusBadge(emp.status)}</td>
          <td>
            <div class="actions-cell">
              <button type="button" class="action-icon-btn" data-edit-emp="${emp.employeeID}" title="Edit">${ICONS.edit}</button>
              <button type="button" class="action-icon-btn warn" data-toggle-emp="${emp.employeeID}" title="Toggle Active/Inactive">${ICONS.power}</button>
              <button type="button" class="action-icon-btn danger" data-delete-emp="${emp.employeeID}" title="Delete">${ICONS.trash}</button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    populateRoles();
    render();

    tbody.addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-emp]');
      const toggleBtn = e.target.closest('[data-toggle-emp]');
      const delBtn = e.target.closest('[data-delete-emp]');

      if (editBtn) {
        const emp = state.employees.find((item) => item.employeeID === Number(editBtn.getAttribute('data-edit-emp')));
        if (emp) {
          populateRoles();
          document.getElementById('employeeModalTitle').textContent = 'Edit Employee';
          document.getElementById('employeeSubmitBtn').textContent = 'Save Changes';
          document.getElementById('employeeEditId').value = String(emp.employeeID);
          document.getElementById('employeeNameInput').value = emp.name;
          document.getElementById('employeeEmailInput').value = emp.email;
          document.getElementById('employeePhoneInput').value = emp.phone === '—' ? '' : emp.phone;
          if (roleSelect) roleSelect.value = String(emp.roleID);
          document.getElementById('employeeDeptInput').value = emp.department;
          if (passWrap) passWrap.style.display = 'none';
          if (passInput) passInput.required = false;
          openModal('employeeModal');
        }
      } else if (toggleBtn) {
        const emp = state.employees.find((item) => item.employeeID === Number(toggleBtn.getAttribute('data-toggle-emp')));
        if (emp) {
          const nextStatus = emp.status === 'Active' ? 'Inactive' : 'Active';
          try {
            await api.employees.update(emp.employeeID, {
              email: emp.email,
              fullName: emp.name,
              phoneNumber: emp.phone === '—' ? '01000000000' : emp.phone,
              roleID: emp.roleID,
              accountStatus: nextStatus
            });
            await loadState();
            render();
            showToast(`${emp.name} marked ${nextStatus}`);
          } catch (err) {
            showToast(err.message || 'Could not update employee', 'error');
          }
        }
      } else if (delBtn) {
        const empId = Number(delBtn.getAttribute('data-delete-emp'));
        try {
          await api.employees.remove(empId);
          await loadState();
          render();
          showToast('Employee removed');
        } catch (err) {
          showToast(err.message || 'Could not delete employee', 'error');
        }
      }
    });

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        form.reset();
        populateRoles();
        document.getElementById('employeeEditId').value = '';
        document.getElementById('employeeModalTitle').textContent = 'Add Employee';
        document.getElementById('employeeSubmitBtn').textContent = 'Add Employee';
        if (passWrap) passWrap.style.display = '';
        if (passInput) passInput.required = true;
        openModal('employeeModal');
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('employeeEditId').value;
        const fullName = document.getElementById('employeeNameInput').value.trim();
        const email = document.getElementById('employeeEmailInput').value.trim();
        const phoneNumber = document.getElementById('employeePhoneInput').value.trim() || '01000000000';
        const roleVal = roleSelect ? roleSelect.value : '1';
        const matchedRole = state.roles.find((r) => String(r.roleID) === roleVal || r.roleName === roleVal);
        const roleID = matchedRole ? matchedRole.roleID : (Number(roleVal) || 1);

        try {
          if (editId) {
            const existing = state.employees.find((x) => x.employeeID === Number(editId));
            await api.employees.update(Number(editId), {
              email,
              fullName,
              phoneNumber,
              roleID,
              accountStatus: existing?.status || 'Active'
            });
            showToast(`Updated ${fullName}`);
          } else {
            const password = passInput ? passInput.value : '';
            await api.employees.create({ email, fullName, phoneNumber, roleID, password });
            showToast(`Added ${fullName} to staff`);
          }
          await loadState();
          closeModal('employeeModal');
          render();
        } catch (err) {
          showToast(err.message || 'Could not save employee', 'error');
        }
      });
    }
  }

  function initPayments() {
    const tbody = document.getElementById('paymentsTableBody');

    function render() {
      if (!state.payments.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No payments recorded yet.</td></tr>';
        return;
      }
      tbody.innerHTML = state.payments.map((p) => `
        <tr>
          <td class="mono-id">${escapeHtml(p.id)}</td>
          <td><a href="bookings.html" class="link-blue mono-id">${escapeHtml(p.booking)}</a></td>
          <td class="cell-primary">${escapeHtml(p.customer)}</td>
          <td class="cell-primary tabular-nums">${formatMoney(p.amount)}</td>
          <td class="payment-method-cell">${escapeHtml(p.method)}</td>
          <td>${statusBadge(p.status)}</td>
          <td class="tabular-nums">${escapeHtml(p.date)}</td>
          <td>
            <div class="actions-cell">
              <button type="button" class="action-icon-btn" data-view-pay="${p.paymentID}" title="View">${ICONS.eye}</button>
              ${p.status === 'Paid' ? `<button type="button" class="action-icon-btn warn" data-refund-pay="${p.paymentID}" title="Issue refund">${ICONS.refund}</button>` : ''}
              ${p.status === 'Pending' ? `<button type="button" class="action-icon-btn success" data-approve-pay="${p.paymentID}" title="Mark paid">${ICONS.checkCircle}</button>` : ''}
            </div>
          </td>
        </tr>
      `).join('');
    }

    render();

    tbody.addEventListener('click', async (e) => {
      const viewBtn = e.target.closest('[data-view-pay]');
      const refundBtn = e.target.closest('[data-refund-pay]');
      const approveBtn = e.target.closest('[data-approve-pay]');

      if (viewBtn) {
        const p = state.payments.find((item) => item.paymentID === Number(viewBtn.getAttribute('data-view-pay')));
        if (p) {
          openDetailModal(`Payment ${p.id}`, [
            ['Booking Ref', escapeHtml(p.booking)],
            ['Customer', escapeHtml(p.customer)],
            ['Amount', formatMoney(p.amount)],
            ['Method', escapeHtml(p.method)],
            ['Status', statusBadge(p.status)],
            ['Date', escapeHtml(p.date)]
          ]);
        }
      } else if (approveBtn) {
        const paymentId = Number(approveBtn.getAttribute('data-approve-pay'));
        try {
          await api.payments.updateStatus(paymentId, 'Paid');
          await loadState();
          render();
          showToast('Payment marked as Paid & booking confirmed');
        } catch (err) {
          showToast(err.message || 'Could not approve payment', 'error');
        }
      } else if (refundBtn) {
        const paymentId = Number(refundBtn.getAttribute('data-refund-pay'));
        try {
          await api.payments.updateStatus(paymentId, 'Refunded');
          await loadState();
          render();
          showToast('Refund processed & seats released');
        } catch (err) {
          showToast(err.message || 'Could not process refund', 'error');
        }
      }
    });
  }

  function initRevenue() {
    const kpiEl = document.getElementById('revenueKpis');
    const paid = state.payments.filter((p) => p.status === 'Paid');
    const todayStr = new Date().toISOString().slice(0, 10);
    const monthStr = todayStr.slice(0, 7);
    const weekAgo = Date.now() - 7 * 86400000;

    const dailyTotal = paid.filter((p) => p.date === todayStr).reduce((s, p) => s + p.amount, 0);
    const weeklyTotal = paid.filter((p) => new Date(p.rawDate).getTime() >= weekAgo).reduce((s, p) => s + p.amount, 0);
    const monthlyTotal = paid.filter((p) => p.date.startsWith(monthStr)).reduce((s, p) => s + p.amount, 0);
    const grandTotal = paid.reduce((s, p) => s + p.amount, 0);

    if (kpiEl) {
      const cards = [
        { icon: ICONS.dollar, tone: 'green', value: formatMoney(dailyTotal), label: 'Daily Revenue' },
        { icon: ICONS.calendar, tone: 'blue', value: formatMoney(weeklyTotal), label: 'Weekly Revenue' },
        { icon: ICONS.trendUp, tone: 'teal', value: formatMoney(monthlyTotal), label: 'Monthly Revenue' },
        { icon: ICONS.wallet, tone: 'amber', value: formatMoney(grandTotal), label: 'Total Revenue' }
      ];
      kpiEl.innerHTML = cards.map((c) => `
        <div class="revenue-kpi-card">
          <div class="rev-icon-box ${c.tone}">${c.icon}</div>
          <div><div class="rev-value tabular-nums">${c.value}</div><div class="rev-label">${c.label}</div></div>
        </div>
      `).join('');
    }
    renderAreaChart('revMonthlyChart', state.charts.revenueTrends, '#16a34a', 'revMonthlyGrad');
    renderAreaChart('revWeeklyChart', state.charts.dailyRevenue, '#2563eb', 'revWeeklyGrad');
  }

  function initRefunds() {
    const tbody = document.getElementById('refundsTableBody');

    function render() {
      if (!state.refunds.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No paid or refunded transactions yet.</td></tr>';
        return;
      }
      tbody.innerHTML = state.refunds.map((r) => `
        <tr>
          <td class="mono-id">${escapeHtml(r.id)}</td>
          <td><a href="bookings.html" class="link-blue mono-id">${escapeHtml(r.booking)}</a></td>
          <td class="cell-primary">${escapeHtml(r.customer)}</td>
          <td class="cell-primary tabular-nums">${formatMoney(r.amount)}</td>
          <td class="reason-cell">${escapeHtml(r.reason)}</td>
          <td>${statusBadge(r.status)}</td>
          <td class="tabular-nums">${escapeHtml(r.date)}</td>
          <td>
            <div class="actions-cell">
              <button type="button" class="action-icon-btn" data-view-ref="${r.paymentID}" title="View">${ICONS.eye}</button>
              ${r.paymentStatus === 'Paid' ? `<button type="button" class="action-icon-btn success" data-process-ref="${r.paymentID}" title="Mark Refunded">${ICONS.refund}</button>` : ''}
            </div>
          </td>
        </tr>
      `).join('');
    }

    render();

    tbody.addEventListener('click', async (e) => {
      const viewBtn = e.target.closest('[data-view-ref]');
      const processBtn = e.target.closest('[data-process-ref]');

      if (viewBtn) {
        const r = state.refunds.find((item) => item.paymentID === Number(viewBtn.getAttribute('data-view-ref')));
        if (r) {
          openDetailModal(`Refund ${r.id}`, [
            ['Booking Ref', escapeHtml(r.booking)],
            ['Customer', escapeHtml(r.customer)],
            ['Amount', formatMoney(r.amount)],
            ['Status', statusBadge(r.status)],
            ['Date', escapeHtml(r.date)],
            ['Details', escapeHtml(r.reason)]
          ]);
        }
      } else if (processBtn) {
        const paymentId = Number(processBtn.getAttribute('data-process-ref'));
        try {
          await api.payments.updateStatus(paymentId, 'Refunded');
          await loadState();
          render();
          showToast('Payment marked as Refunded');
        } catch (err) {
          showToast(err.message || 'Could not process refund', 'error');
        }
      }
    });
  }

  function initFlightSchedule() {
    const listEl = document.getElementById('scheduleList');
    const tabsEl = document.getElementById('scheduleTabs');
    let activeFilter = 'all';

    function render() {
      const items = state.flights.filter((f) => activeFilter === 'all' || f.scheduleGroup === activeFilter);
      if (!items.length) {
        listEl.innerHTML = '<div class="card empty-state">No scheduled flights for this filter.</div>';
        return;
      }

      listEl.innerHTML = items.map((f) => {
        const depTime = f.departure.split(' ')[1] || '08:00';
        const arrTime = f.arrival.split(' ')[1] || '10:30';
        return `
          <div class="schedule-card" data-schedule-flight="${f.flightID}">
            <div class="schedule-flight-info">
              <div class="schedule-plane-box">${ICONS.plane}</div>
              <div>
                <div class="schedule-flight-code">${escapeHtml(f.id)}</div>
                <div class="schedule-aircraft">${escapeHtml(f.airline)} • ${escapeHtml(f.aircraft)}</div>
              </div>
            </div>
            <div class="schedule-timeline">
              <div class="schedule-time-block"><div class="schedule-time tabular-nums">${escapeHtml(depTime)}</div><div class="schedule-city">${escapeHtml(f.fromCode)} • ${escapeHtml(f.from)}</div></div>
              <div class="schedule-duration-line"><div class="schedule-line-bar"></div><span>${ICONS.clock} ${escapeHtml(f.duration)}</span></div>
              <div class="schedule-time-block end"><div class="schedule-time tabular-nums">${escapeHtml(arrTime)}</div><div class="schedule-city">${escapeHtml(f.toCode)} • ${escapeHtml(f.to)}</div></div>
            </div>
            <div class="schedule-right">
              <div class="schedule-gate-meta"><div><strong>Gate ${escapeHtml(f.gate)}</strong></div><div class="tabular-nums">${f.availableSeats} seats available</div></div>
              ${statusBadge(f.status)}
            </div>
          </div>
        `;
      }).join('');
    }

    render();

    if (tabsEl) {
      tabsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.schedule-tab');
        if (!btn) return;
        tabsEl.querySelectorAll('.schedule-tab').forEach((t) => t.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter');
        render();
      });
    }

    listEl.addEventListener('click', (e) => {
      const card = e.target.closest('[data-schedule-flight]');
      if (!card) return;
      const f = state.flights.find((item) => item.flightID === Number(card.getAttribute('data-schedule-flight')));
      if (f) {
        openDetailModal(`Schedule — ${f.id}`, [
          ['Route', `${escapeHtml(f.from)} (${escapeHtml(f.fromCode)}) → ${escapeHtml(f.to)} (${escapeHtml(f.toCode)})`],
          ['Status', statusBadge(f.status)],
          ['Departure', escapeHtml(f.departure)],
          ['Arrival', escapeHtml(f.arrival)],
          ['Gate', escapeHtml(f.gate)],
          ['Aircraft', escapeHtml(f.aircraft)]
        ]);
      }
    });
  }

  function initReports() {
    const grid = document.getElementById('reportsGrid');
    const exportBtn = document.getElementById('exportReportBtn');
    let currentReportCsv = '';
    let currentReportFilename = 'report.csv';

    const reports = [
      { id: 'booking', title: 'Booking Report', desc: 'Overview of all bookings, statuses, and passenger counts.', icon: ICONS.ticket, tone: 'blue' },
      { id: 'revenue', title: 'Revenue Report', desc: 'Revenue breakdown by payment method and status.', icon: ICONS.dollar, tone: 'green' },
      { id: 'performance', title: 'Flight Performance Report', desc: 'On-time performance, delays, and completions.', icon: ICONS.plane, tone: 'teal' },
      { id: 'cancellation', title: 'Cancellation Report', desc: 'Cancelled bookings and refund impact analysis.', icon: ICONS.xCircle, tone: 'red' }
    ];

    grid.innerHTML = reports.map((r) => `
      <div class="report-card">
        <div class="report-card-top">
          <div class="report-icon-box ${r.tone}">${r.icon}</div>
          <div><h2 class="report-title">${escapeHtml(r.title)}</h2><p class="report-desc">${escapeHtml(r.desc)}</p></div>
        </div>
        <div class="report-card-actions"><button type="button" class="btn btn-outline" data-generate-report="${r.id}">${ICONS.doc} Generate Report</button></div>
      </div>
    `).join('');

    function openReportModal(type) {
      const titleEl = document.getElementById('reportModalTitle');
      const bodyEl = document.getElementById('reportModalBody');
      let headers = [];
      let rows = [];

      if (type === 'booking') {
        titleEl.textContent = 'Booking Report';
        currentReportFilename = 'flyra-booking-report.csv';
        headers = ['REF', 'CUSTOMER', 'FLIGHT', 'PASSENGERS', 'TOTAL', 'STATUS'];
        rows = state.bookings.map((b) => ({
          cells: [`<span class="link-blue mono-id">${escapeHtml(b.ref)}</span>`, escapeHtml(b.customer), escapeHtml(b.flight), `<span class="tabular-nums">${b.passengers}</span>`, `<span class="cell-primary tabular-nums">${formatMoney(b.totalPrice)}</span>`, statusBadge(b.bookingStatus)],
          raw: [b.ref, b.customer, b.flight, b.passengers, `$${b.totalPrice}`, b.bookingStatus]
        }));
      } else if (type === 'revenue') {
        titleEl.textContent = 'Revenue Report';
        currentReportFilename = 'flyra-revenue-report.csv';
        headers = ['PAYMENT ID', 'BOOKING', 'CUSTOMER', 'METHOD', 'AMOUNT', 'STATUS'];
        rows = state.payments.map((p) => ({
          cells: [`<span class="mono-id">${escapeHtml(p.id)}</span>`, `<span class="link-blue mono-id">${escapeHtml(p.booking)}</span>`, escapeHtml(p.customer), escapeHtml(p.method), `<span class="cell-primary tabular-nums">${formatMoney(p.amount)}</span>`, statusBadge(p.status)],
          raw: [p.id, p.booking, p.customer, p.method, `$${p.amount}`, p.status]
        }));
      } else if (type === 'performance') {
        titleEl.textContent = 'Flight Performance Report';
        currentReportFilename = 'flyra-flight-performance.csv';
        headers = ['FLIGHT', 'ROUTE', 'AIRCRAFT', 'SEATS', 'STATUS'];
        rows = state.flights.map((f) => ({
          cells: [`<span class="link-blue mono-id">${escapeHtml(f.id)}</span>`, `${escapeHtml(f.from)} → ${escapeHtml(f.to)}`, escapeHtml(f.aircraft), `<span class="tabular-nums">${f.availableSeats}/${f.totalSeats}</span>`, statusBadge(f.status)],
          raw: [f.id, `${f.from} -> ${f.to}`, f.aircraft, `${f.availableSeats}/${f.totalSeats}`, f.status]
        }));
      } else {
        titleEl.textContent = 'Cancellation Report';
        currentReportFilename = 'flyra-cancellation-report.csv';
        headers = ['REFUND ID', 'BOOKING', 'CUSTOMER', 'AMOUNT', 'REASON', 'STATUS'];
        rows = state.refunds.filter((r) => r.paymentStatus === 'Refunded' || r.paymentStatus === 'Failed').map((r) => ({
          cells: [`<span class="mono-id">${escapeHtml(r.id)}</span>`, `<span class="link-blue mono-id">${escapeHtml(r.booking)}</span>`, escapeHtml(r.customer), `<span class="cell-primary tabular-nums">${formatMoney(r.amount)}</span>`, escapeHtml(r.reason), statusBadge(r.status)],
          raw: [r.id, r.booking, r.customer, `$${r.amount}`, r.reason, r.status]
        }));
      }

      currentReportCsv = [headers.join(','), ...rows.map((r) => r.raw.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
      bodyEl.innerHTML = rows.length
        ? `<div class="table-scroll"><table class="data-table"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
        : '<div class="empty-state">No records for this report yet.</div>';
      openModal('reportModal');
    }

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-generate-report]');
      if (btn) openReportModal(btn.getAttribute('data-generate-report'));
    });

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const blob = new Blob([currentReportCsv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = currentReportFilename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast(`Exported ${currentReportFilename}`);
      });
    }
  }

  function initNotifications() {
    const listEl = document.getElementById('notificationsList');
    const tabsEl = document.getElementById('notifTabs');
    const markAllBtn = document.getElementById('markAllReadBtn');
    const unreadCountEl = document.getElementById('unreadTabCount');
    let activeTab = 'All';

    function iconForCategory(cat) {
      if (cat === 'Flight') return `<div class="notif-icon-box flight">${ICONS.plane}</div>`;
      if (cat === 'Booking') return `<div class="notif-icon-box booking">${ICONS.ticket}</div>`;
      if (cat === 'Payment') return `<div class="notif-icon-box payment">${ICONS.dollar}</div>`;
      return `<div class="notif-icon-box refund">${ICONS.refund}</div>`;
    }

    function render() {
      const unreadTotal = state.notifications.filter((n) => n.unread).length;
      if (unreadCountEl) unreadCountEl.textContent = String(unreadTotal);
      syncHeaderProfileAndBadge();

      const items = state.notifications.filter((n) => {
        if (activeTab === 'All') return true;
        if (activeTab === 'Unread') return n.unread;
        return n.category === activeTab;
      });

      if (!items.length) {
        listEl.innerHTML = '<div class="empty-state">No notifications in this category.</div>';
        return;
      }

      listEl.innerHTML = items.map((n) => `
        <div class="notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${n.notificationID}">
          ${iconForCategory(n.category)}
          <div class="notif-body">
            <div class="notif-title-row"><span class="notif-title">${escapeHtml(n.title)}</span>${n.unread ? '<span class="notif-unread-dot" aria-label="Unread"></span>' : ''}</div>
            <div class="notif-message">${escapeHtml(n.message)}</div>
            <div class="notif-time">${escapeHtml(n.time)}</div>
          </div>
        </div>
      `).join('');
    }

    render();

    if (tabsEl) {
      tabsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.notif-tab');
        if (!btn) return;
        tabsEl.querySelectorAll('.notif-tab').forEach((t) => t.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-tab');
        render();
      });
    }

    listEl.addEventListener('click', async (e) => {
      const row = e.target.closest('[data-notif-id]');
      if (!row) return;
      const nid = Number(row.getAttribute('data-notif-id'));
      const n = state.notifications.find((item) => item.notificationID === nid);
      if (n && n.unread) {
        try {
          await api.notifications.markRead(nid);
          n.unread = false;
          render();
        } catch (err) {
          showToast(err.message || 'Could not mark notification read', 'error');
        }
      }
    });

    if (markAllBtn) {
      markAllBtn.addEventListener('click', async () => {
        const unread = state.notifications.filter((n) => n.unread);
        await Promise.all(unread.map((n) => api.notifications.markRead(n.notificationID).then(() => { n.unread = false; }).catch(() => {})));
        render();
        showToast('All notifications marked as read');
      });
    }
  }

  function initProfile() {
    function renderProfileCard() {
      const p = state.profile;
      document.getElementById('profileAvatarLg').textContent = p.initials || getInitials(p.name);
      document.getElementById('profileDisplayName').textContent = p.name;
      document.getElementById('profileDisplayEmail').textContent = p.email;
      document.getElementById('profileDisplayRole').textContent = p.role;
      document.getElementById('profileDisplayDept').textContent = p.department;
      document.getElementById('profileDisplayPhone').textContent = p.phone;
      document.getElementById('profileDisplayLogin').textContent = p.lastLogin;
    }
    renderProfileCard();

    const openEditBtn = document.getElementById('openEditProfileBtn');
    const editForm = document.getElementById('editProfileForm');
    const passwordForm = document.getElementById('changePasswordForm');

    if (openEditBtn) {
      openEditBtn.addEventListener('click', () => {
        document.getElementById('editProfileName').value = state.profile.name;
        document.getElementById('editProfileEmail').value = state.profile.email;
        document.getElementById('editProfilePhone').value = state.profile.phone === '—' ? '' : state.profile.phone;
        document.getElementById('editProfileDept').value = state.profile.department;
        openModal('editProfileModal');
      });
    }

    if (editForm) {
      editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const me = state.employees.find((emp) => emp.employeeID === session.userId);
        const fullName = document.getElementById('editProfileName').value.trim();
        const email = document.getElementById('editProfileEmail').value.trim();
        const phoneNumber = document.getElementById('editProfilePhone').value.trim() || '01000000000';
        try {
          if (me) {
            await api.employees.update(me.employeeID, {
              email,
              fullName,
              phoneNumber,
              roleID: me.roleID,
              accountStatus: me.status
            });
          }
          state.profile.name = fullName;
          state.profile.initials = getInitials(fullName);
          state.profile.email = email;
          state.profile.phone = phoneNumber;
          syncHeaderProfileAndBadge();
          renderProfileCard();
          closeModal('editProfileModal');
          showToast('Profile updated');
        } catch (err) {
          showToast(err.message || 'Could not update profile', 'error');
        }
      });
    }

    if (passwordForm) {
      passwordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Password change is managed via the Employee API by an Administrator.', 'error');
      });
    }
  }

  async function bootstrap() {
    initTheme();
    session = api.requireEmployee(['Admin', 'Customer Service']);
    if (!session) return;

    await loadState();
    syncHeaderProfileAndBadge();
    initShell();

    const page = document.body.getAttribute('data-page');
    const handlers = {
      dashboard: initDashboard,
      flights: initFlights,
      bookings: initBookings,
      customers: initCustomers,
      employees: initEmployees,
      payments: initPayments,
      revenue: initRevenue,
      refunds: initRefunds,
      'flight-schedule': initFlightSchedule,
      reports: initReports,
      notifications: initNotifications,
      profile: initProfile
    };

    if (handlers[page]) handlers[page]();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();

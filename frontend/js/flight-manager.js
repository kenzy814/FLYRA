(() => {
  'use strict';

  const THEME_KEY = 'flyra_admin_theme';
  const api = window.flyraApi;
  let session = null;

  const state = {
    flights: [],
    airports: [],
    aircraft: [],
    bookings: [],
    notifications: []
  };

  let fmProfile = {
    name: 'Flight Manager',
    initials: 'FM',
    email: '',
    role: 'Flight Manager',
    title: 'Flight Manager',
    department: 'Flight Operations',
    phone: '—',
    lastLogin: 'Active session'
  };

  const ICONS = {
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    edit: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    checkCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    xCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    plane: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
    alert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>',
    ticket: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>',
    user: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    clock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    dollar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    refund: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>'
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
    const parts = String(name || 'FM').trim().split(/\s+/);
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

  async function loadState() {
    fmProfile = {
      name: session.fullName || 'Flight Manager',
      initials: getInitials(session.fullName || 'Flight Manager'),
      email: session.email || '',
      role: session.role || 'Flight Manager',
      title: session.role || 'Flight Manager',
      department: 'Flight Operations',
      phone: '—',
      lastLogin: 'Active JWT session'
    };

    const safe = (p) => p.catch(() => []);
    const [flightsRaw, airportsRaw, aircraftRaw, notifRaw, bookingsRaw] = await Promise.all([
      safe(api.flights.getAll()),
      safe(api.airports.getAll()),
      safe(api.aircraft.getAll()),
      safe(api.notifications.getMine()),
      session.role === 'Admin' ? safe(api.bookings.getAll()) : Promise.resolve([])
    ]);

    state.airports = Array.isArray(airportsRaw) ? airportsRaw : [];
    state.aircraft = Array.isArray(aircraftRaw) ? aircraftRaw : [];
    const aircraftSeatsMap = new Map(state.aircraft.map((a) => [a.aircraftID, a.totalSeats]));
    const todayStr = new Date().toISOString().slice(0, 10);

    state.flights = (Array.isArray(flightsRaw) ? flightsRaw : []).map((f) => ({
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
      departure: api.formatDateTime(f.departureTime),
      arrival: api.formatDateTime(f.arrivalTime),
      departureIso: f.departureTime,
      arrivalIso: f.arrivalTime,
      duration: api.formatDuration(f.departureTime, f.arrivalTime),
      aircraft: f.aircraftRegistrationNo || 'Flyra Fleet',
      gate: f.gate || 'A01',
      baggageAllowance: f.baggageAllowance ?? 23,
      refundPolicy: f.refundPolicy || '',
      availableSeats: Number(f.availableSeats ?? 0),
      totalSeats: aircraftSeatsMap.get(f.aircraftID) || Math.max(Number(f.availableSeats || 0), 1),
      price: Number(f.price || 0),
      status: f.status || 'Scheduled',
      scheduleGroup: String(f.departureTime || '').slice(0, 10) === todayStr ? 'today' : 'upcoming'
    }));

    const flightById = new Map(state.flights.map((f) => [f.flightID, f]));
    state.bookings = (Array.isArray(bookingsRaw) ? bookingsRaw : []).map((b) => {
      const f = flightById.get(b.flightID);
      return {
        bookingID: b.bookingID,
        ref: b.bookingReference,
        customer: b.customerName || `Customer #${b.customerID}`,
        email: '',
        flight: b.flightNumber || f?.id || `FL-${b.flightID}`,
        route: f ? `${f.from} → ${f.to}` : '—',
        date: api.formatDateTime(b.createdAt),
        passengers: f && f.price > 0 ? Math.max(0, Math.round(Number(b.totalPrice) / Number(f.price))) : 1,
        totalPrice: Number(b.totalPrice || 0),
        paymentStatus: b.status === 'Confirmed' ? 'Paid' : 'Pending',
        bookingStatus: b.status || 'Pending'
      };
    });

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
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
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
          <div><div class="detail-item-label">${escapeHtml(label)}</div><div class="detail-item-val">${val}</div></div>
        `).join('')}
      </div>
    `;
    openModal('detailModal');
  }

  function initTheme() {
    if (localStorage.getItem(THEME_KEY) === 'dark') document.documentElement.classList.add('dark');
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
      });
    }
  }

  function syncHeaderProfileAndBadge() {
    document.querySelectorAll('.js-user-name').forEach((el) => { el.textContent = fmProfile.name; });
    document.querySelectorAll('.js-user-initials').forEach((el) => { el.textContent = fmProfile.initials || getInitials(fmProfile.name); });
    document.querySelectorAll('.js-user-title').forEach((el) => { el.textContent = fmProfile.title || fmProfile.role; });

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
          if (`${f.id} ${f.from} ${f.to} ${f.status}`.toLowerCase().includes(q)) {
            items.push({ label: `${f.id} · ${f.from} → ${f.to}`, kind: 'Flight', href: 'flights.html' });
          }
        });
        state.bookings.forEach((b) => {
          if (`${b.ref} ${b.customer} ${b.flight}`.toLowerCase().includes(q)) {
            items.push({ label: `${b.ref} · ${b.customer}`, kind: 'Booking', href: 'bookings.html' });
          }
        });
        resultsBox.innerHTML = items.length
          ? items.slice(0, 8).map((it) => `<a href="${it.href}" class="search-result-item"><span>${escapeHtml(it.label)}</span><span class="search-result-kind">${escapeHtml(it.kind)}</span></a>`).join('')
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
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const segments = statuses.map((s) => {
      const count = flights.filter((f) => f.status === s.key).length;
      const len = (count / total) * circumference;
      const seg = count > 0
        ? `<circle cx="85" cy="85" r="${radius}" fill="none" stroke="${s.color}" stroke-width="20" stroke-dasharray="${len} ${circumference - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 85 85)" />`
        : '';
      offset += len;
      return { ...s, count, seg };
    });

    el.innerHTML = `
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 170 170" width="170" height="170">
          <circle cx="85" cy="85" r="${radius}" fill="none" stroke="var(--bg-subtle)" stroke-width="20" />
          ${segments.map((s) => s.seg).join('')}
        </svg>
        <div class="donut-center-label"><div class="donut-center-val tabular-nums">${flights.length}</div><div class="donut-center-sub">Total</div></div>
      </div>
      <div class="donut-legend">
        ${segments.map((s) => `<div class="donut-legend-row"><span class="donut-legend-left"><span class="legend-dot" style="background:${s.color}"></span>${escapeHtml(s.key)}</span><span class="donut-legend-val">${s.count}</span></div>`).join('')}
      </div>
    `;
  }

  function initDashboard() {
    const todayFlights = state.flights.filter((f) => f.scheduleGroup === 'today');
    const upcomingFlights = state.flights.filter((f) => f.scheduleGroup === 'upcoming');
    const delayedCount = state.flights.filter((f) => f.status === 'Delayed').length;
    const cancelledCount = state.flights.filter((f) => f.status === 'Cancelled').length;
    const availableSeatsTotal = state.flights.reduce((sum, f) => sum + Number(f.availableSeats || 0), 0);

    const kpiEl = document.getElementById('fmKpis');
    if (kpiEl) {
      const kpis = [
        { icon: ICONS.plane, tone: 'blue', value: todayFlights.length, label: "Today's Flights" },
        { icon: ICONS.calendar, tone: 'teal', value: upcomingFlights.length, label: 'Upcoming Flights' },
        { icon: ICONS.alert, tone: 'amber', value: delayedCount, label: 'Delayed Flights' },
        { icon: ICONS.xCircle, tone: 'red', value: cancelledCount, label: 'Cancelled Flights' },
        { icon: ICONS.ticket, tone: 'green', value: availableSeatsTotal, label: 'Available Seats' }
      ];
      kpiEl.innerHTML = kpis.map((k) => `
        <div class="kpi-card">
          <div class="kpi-icon-box ${k.tone}">${k.icon}</div>
          <div><div class="kpi-value tabular-nums">${escapeHtml(k.value)}</div><div class="kpi-label">${escapeHtml(k.label)}</div></div>
        </div>
      `).join('');
    }

    const todayCountEl = document.getElementById('todayScheduleCount');
    if (todayCountEl) todayCountEl.textContent = `${todayFlights.length} flights scheduled`;

    const todayListEl = document.getElementById('todayScheduleList');
    if (todayListEl) {
      todayListEl.innerHTML = todayFlights.length
        ? todayFlights.map((f) => {
          const depTime = f.departure.split(' ')[1] || f.departure;
          return `<div class="compact-flight-row"><div class="compact-flight-left"><div class="compact-icon-box">${ICONS.plane}</div><div><div class="cell-primary mono-id">${escapeHtml(f.id)}</div><div class="cell-sub">${escapeHtml(f.from)} → ${escapeHtml(f.to)}</div></div></div><div class="compact-flight-right"><div class="compact-time-meta"><div class="compact-time tabular-nums">${escapeHtml(depTime)}</div><div class="compact-gate">Gate ${escapeHtml(f.gate)}</div></div>${statusBadge(f.status)}</div></div>`;
        }).join('')
        : '<div class="empty-state">No flights scheduled for today.</div>';
    }

    renderDonutChart('fmStatusDonut', state.flights);

    const upcomingEl = document.getElementById('upcomingDeparturesList');
    if (upcomingEl) {
      upcomingEl.innerHTML = upcomingFlights.length
        ? upcomingFlights.map((f) => `<div class="compact-flight-row"><div class="compact-flight-left"><div class="compact-icon-box teal">${ICONS.calendar}</div><div><div class="cell-primary mono-id">${escapeHtml(f.id)}</div><div class="cell-sub">${escapeHtml(f.from)} → ${escapeHtml(f.to)}</div></div></div><div class="compact-time-meta"><div class="compact-time tabular-nums">${escapeHtml(f.departure)}</div><div class="compact-gate tabular-nums">${f.availableSeats} seats</div></div></div>`).join('')
        : '<div class="empty-state">No upcoming departures.</div>';
    }

    const alertsEl = document.getElementById('delayedAlertsList');
    if (alertsEl) {
      const alertFlights = state.flights.filter((f) => f.status === 'Delayed' || f.status === 'Cancelled');
      alertsEl.innerHTML = alertFlights.length
        ? alertFlights.map((f) => {
          const isDelayed = f.status === 'Delayed';
          return `<div class="alert-flight-card ${isDelayed ? 'delayed' : 'cancelled'}"><div class="compact-flight-left"><div class="alert-icon">${isDelayed ? ICONS.alert : ICONS.xCircle}</div><div><div class="cell-primary">${escapeHtml(f.id)} — ${escapeHtml(f.status)}</div><div class="cell-sub">${escapeHtml(f.from)} → ${escapeHtml(f.to)} · ${escapeHtml(f.departure)}</div></div></div>${statusBadge(f.status)}</div>`;
        }).join('')
        : '<div class="empty-state">All flights operating normally.</div>';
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
      const rows = state.flights.filter((f) => `${f.id} ${f.airline} ${f.from} ${f.to} ${f.status}`.toLowerCase().includes(q));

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
        showToast(err.message || 'Could not update flight', 'error');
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
          const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
          for (let i = 0; i < seatCount; i++) {
            const row = Math.floor(i / 6) + 1;
            await api.aircraftSeats.create({
              aircraftID: created.aircraftID,
              seatNumber: `${row}${letters[i % 6]}`,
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

    if (session.role !== 'Admin') {
      tbody.innerHTML = '<tr><td colspan="9" class="empty-state">Booking management requires Admin or Customer Service permission (Bookings.Read).</td></tr>';
      return;
    }

    function render(query = '') {
      const q = query.trim().toLowerCase();
      const rows = state.bookings.filter((b) => `${b.ref} ${b.customer} ${b.flight} ${b.route} ${b.bookingStatus}`.toLowerCase().includes(q));
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No bookings found.</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map((b) => `
        <tr>
          <td class="cell-primary mono-id">${escapeHtml(b.ref)}</td>
          <td><div class="cell-primary">${escapeHtml(b.customer)}</div></td>
          <td><div class="cell-primary">${escapeHtml(b.flight)}</div><div class="cell-sub">${escapeHtml(b.route)}</div></td>
          <td class="tabular-nums">${escapeHtml(b.date)}</td>
          <td><span class="passengers-cell tabular-nums">${ICONS.user} ${b.passengers}</span></td>
          <td class="cell-primary tabular-nums">${formatMoney(b.totalPrice)}</td>
          <td>${statusBadge(b.paymentStatus)}</td>
          <td>${statusBadge(b.bookingStatus)}</td>
          <td>
            <div class="actions-cell">
              <button type="button" class="action-icon-btn" data-view-booking="${b.bookingID}" title="View">${ICONS.eye}</button>
              ${b.bookingStatus === 'Pending' ? `<button type="button" class="action-icon-btn danger" data-cancel-booking="${b.bookingID}" title="Cancel booking">${ICONS.xCircle}</button>` : ''}
            </div>
          </td>
        </tr>
      `).join('');
    }

    render();
    if (searchInput) searchInput.addEventListener('input', () => render(searchInput.value));

    tbody.addEventListener('click', async (e) => {
      const viewBtn = e.target.closest('[data-view-booking]');
      const cancelBtn = e.target.closest('[data-cancel-booking]');
      if (viewBtn) {
        const b = state.bookings.find((item) => item.bookingID === Number(viewBtn.getAttribute('data-view-booking')));
        if (b) {
          openDetailModal(`Booking ${b.ref}`, [
            ['Customer', escapeHtml(b.customer)],
            ['Flight', `${escapeHtml(b.flight)} (${escapeHtml(b.route)})`],
            ['Created', escapeHtml(b.date)],
            ['Passengers', String(b.passengers)],
            ['Total Price', formatMoney(b.totalPrice)],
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
            <div class="schedule-flight-info"><div class="schedule-plane-box">${ICONS.plane}</div><div><div class="schedule-flight-code">${escapeHtml(f.id)}</div><div class="schedule-aircraft">${escapeHtml(f.airline)} • ${escapeHtml(f.aircraft)}</div></div></div>
            <div class="schedule-timeline">
              <div class="schedule-time-block"><div class="schedule-time tabular-nums">${escapeHtml(depTime)}</div><div class="schedule-city">${escapeHtml(f.fromCode)} • ${escapeHtml(f.from)}</div></div>
              <div class="schedule-duration-line"><div class="schedule-line-bar"></div><span>${ICONS.clock} ${escapeHtml(f.duration)}</span></div>
              <div class="schedule-time-block end"><div class="schedule-time tabular-nums">${escapeHtml(arrTime)}</div><div class="schedule-city">${escapeHtml(f.toCode)} • ${escapeHtml(f.to)}</div></div>
            </div>
            <div class="schedule-right"><div class="schedule-gate-meta"><div><strong>Gate ${escapeHtml(f.gate)}</strong></div><div class="tabular-nums">${f.availableSeats} seats available</div></div>${statusBadge(f.status)}</div>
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

      listEl.innerHTML = items.length
        ? items.map((n) => `<div class="notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${n.notificationID}">${iconForCategory(n.category)}<div class="notif-body"><div class="notif-title-row"><span class="notif-title">${escapeHtml(n.title)}</span>${n.unread ? '<span class="notif-unread-dot" aria-label="Unread"></span>' : ''}</div><div class="notif-message">${escapeHtml(n.message)}</div><div class="notif-time">${escapeHtml(n.time)}</div></div></div>`).join('')
        : '<div class="empty-state">No notifications in this category.</div>';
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
          showToast(err.message || 'Could not mark read', 'error');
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
      document.getElementById('profileAvatarLg').textContent = fmProfile.initials;
      document.getElementById('profileDisplayName').textContent = fmProfile.name;
      document.getElementById('profileDisplayEmail').textContent = fmProfile.email;
      document.getElementById('profileDisplayRole').textContent = fmProfile.role;
      document.getElementById('profileDisplayDept').textContent = fmProfile.department;
      document.getElementById('profileDisplayPhone').textContent = fmProfile.phone;
      document.getElementById('profileDisplayLogin').textContent = fmProfile.lastLogin;
    }
    renderProfileCard();

    const openEditBtn = document.getElementById('openEditProfileBtn');
    const editForm = document.getElementById('editProfileForm');
    const passwordForm = document.getElementById('changePasswordForm');

    if (openEditBtn) openEditBtn.addEventListener('click', () => openModal('editProfileModal'));
    if (editForm) {
      editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        closeModal('editProfileModal');
        showToast('Profile edits are managed by an Administrator.', 'error');
      });
    }
    if (passwordForm) {
      passwordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Password changes are managed by an Administrator.', 'error');
      });
    }
  }

  async function bootstrap() {
    initTheme();
    session = api.requireEmployee(['Flight Manager', 'Admin']);
    if (!session) return;

    await loadState();
    syncHeaderProfileAndBadge();
    initShell();

    const page = document.body.getAttribute('data-page');
    const handlers = {
      dashboard: initDashboard,
      flights: initFlights,
      bookings: initBookings,
      'flight-schedule': initFlightSchedule,
      notifications: initNotifications,
      profile: initProfile
    };
    if (handlers[page]) handlers[page]();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();

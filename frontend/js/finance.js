(() => {
  'use strict';

  const THEME_KEY = 'flyra_admin_theme';
  const api = window.flyraApi;
  let session = null;

  const state = {
    flights: [],
    bookings: [],
    payments: [],
    refunds: [],
    notifications: [],
    charts: { revenueTrends: [], dailyRevenue: [] }
  };

  let financeProfile = {
    name: 'Finance',
    initials: 'FN',
    email: '',
    role: 'Finance',
    title: 'Finance',
    department: 'Finance',
    phone: '—',
    lastLogin: 'Active session'
  };

  const ICONS = {
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    checkCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    xCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    refund: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    dollar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    trendUp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    card: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
    wallet: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
    ticket: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>',
    plane: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    doc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>'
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
    const parts = String(name || 'FN').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function buildCharts() {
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
    financeProfile = {
      name: session.fullName || 'Finance',
      initials: getInitials(session.fullName || 'Finance'),
      email: session.email || '',
      role: session.role || 'Finance',
      title: session.role || 'Finance',
      department: 'Finance',
      phone: '—',
      lastLogin: 'Active JWT session'
    };

    const safe = (p) => p.catch(() => []);
    const [paymentsRaw, bookingsRaw, flightsRaw, notifRaw] = await Promise.all([
      safe(api.payments.getAll()),
      safe(api.bookings.getAll()),
      safe(api.flights.search()),
      safe(api.notifications.getMine())
    ]);

    state.flights = (Array.isArray(flightsRaw) ? flightsRaw : []).map((f) => ({
      flightID: f.flightID,
      id: f.flightNumber,
      from: api.extractCity(f.originAirportName, f.originAirportCode),
      to: api.extractCity(f.destinationAirportName, f.destinationAirportCode),
      aircraft: f.aircraftRegistrationNo || 'Flyra Fleet',
      availableSeats: f.availableSeats ?? 0,
      totalSeats: f.availableSeats ?? 0,
      price: Number(f.price || 0),
      status: f.status || 'Scheduled'
    }));

    const flightById = new Map(state.flights.map((f) => [f.flightID, f]));

    state.bookings = (Array.isArray(bookingsRaw) ? bookingsRaw : []).map((b) => {
      const f = flightById.get(b.flightID);
      return {
        bookingID: b.bookingID,
        ref: b.bookingReference,
        customer: b.customerName || `Customer #${b.customerID}`,
        flight: b.flightNumber || f?.id || `FL-${b.flightID}`,
        passengers: f && f.price > 0 ? Math.max(0, Math.round(Number(b.totalPrice) / Number(f.price))) : 1,
        totalPrice: Number(b.totalPrice || 0),
        bookingStatus: b.status || 'Pending'
      };
    });

    const bookingById = new Map(state.bookings.map((b) => [b.bookingID, b]));

    state.payments = (Array.isArray(paymentsRaw) ? paymentsRaw : []).map((p) => {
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

    buildCharts();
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
    bodyEl.innerHTML = `<div class="detail-grid">${rows.map(([label, val]) => `<div><div class="detail-item-label">${escapeHtml(label)}</div><div class="detail-item-val">${val}</div></div>`).join('')}</div>`;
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
    document.querySelectorAll('.js-user-name').forEach((el) => { el.textContent = financeProfile.name; });
    document.querySelectorAll('.js-user-initials').forEach((el) => { el.textContent = financeProfile.initials || getInitials(financeProfile.name); });
    document.querySelectorAll('.js-user-title').forEach((el) => { el.textContent = financeProfile.title || financeProfile.role; });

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
        state.payments.forEach((p) => {
          if (`${p.id} ${p.booking} ${p.customer} ${p.method}`.toLowerCase().includes(q)) {
            items.push({ label: `${p.id} · ${p.customer} (${formatMoney(p.amount)})`, kind: 'Payment', href: 'payments.html' });
          }
        });
        state.refunds.forEach((r) => {
          if (`${r.id} ${r.booking} ${r.customer}`.toLowerCase().includes(q)) {
            items.push({ label: `${r.id} · ${r.customer}`, kind: 'Refund', href: 'refunds.html' });
          }
        });
        state.bookings.forEach((b) => {
          if (`${b.ref} ${b.customer} ${b.flight}`.toLowerCase().includes(q)) {
            items.push({ label: `${b.ref} · ${b.flight}`, kind: 'Booking', href: 'reports.html' });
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

  function renderAreaChart(containerId, data, colorHex, gradId) {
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
      <g class="chart-pt-group" data-label="${escapeHtml(p.label)}" data-val="$${p.value.toLocaleString('en-US')}">
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" fill="transparent" style="cursor:pointer" />
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#ffffff" stroke="${colorHex}" stroke-width="2" />
        <text x="${p.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${escapeHtml(p.label)}</text>
      </g>
    `).join('');

    el.innerHTML = `
      <div class="chart-tooltip"></div>
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="220" preserveAspectRatio="none">
        <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${colorHex}" stop-opacity="0.22" /><stop offset="100%" stop-color="${colorHex}" stop-opacity="0.01" /></linearGradient></defs>
        ${gridLines}<path d="${areaD}" fill="url(#${gradId})" /><path d="${lineD}" fill="none" stroke="${colorHex}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />${dots}
      </svg>
    `;

    const tooltip = el.querySelector('.chart-tooltip');
    el.querySelectorAll('.chart-pt-group').forEach((node) => {
      node.addEventListener('mouseenter', () => {
        tooltip.textContent = `${node.getAttribute('data-label')}: ${node.getAttribute('data-val')}`;
        const rect = node.getBoundingClientRect();
        const parentRect = el.getBoundingClientRect();
        tooltip.style.left = `${rect.left - parentRect.left + rect.width / 2}px`;
        tooltip.style.top = `${Math.max(24, rect.top - parentRect.top)}px`;
        tooltip.style.opacity = '1';
      });
      node.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });
    });
  }

  function renderPaymentDonut(containerId, payments) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const statuses = [
      { key: 'Paid', color: '#22C55E' },
      { key: 'Pending', color: '#F59E0B' },
      { key: 'Refunded', color: '#EF4444' },
      { key: 'Failed', color: '#94A3B8' }
    ];
    const total = Math.max(payments.length, 1);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const segments = statuses.map((s) => {
      const count = payments.filter((p) => p.status === s.key).length;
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
        <div class="donut-center-label"><div class="donut-center-val tabular-nums">${payments.length}</div><div class="donut-center-sub">Total</div></div>
      </div>
      <div class="donut-legend">${segments.map((s) => `<div class="donut-legend-row"><span class="donut-legend-left"><span class="legend-dot" style="background:${s.color}"></span>${escapeHtml(s.key)}</span><span class="donut-legend-val">${s.count}</span></div>`).join('')}</div>
    `;
  }

  function initDashboard() {
    const kpiEl = document.getElementById('financeKpis');
    const paid = state.payments.filter((p) => p.status === 'Paid');
    const todayStr = new Date().toISOString().slice(0, 10);
    const weekAgo = Date.now() - 7 * 86400000;

    const todayRev = paid.filter((p) => p.date === todayStr).reduce((s, p) => s + p.amount, 0);
    const weeklyRev = paid.filter((p) => new Date(p.rawDate).getTime() >= weekAgo).reduce((s, p) => s + p.amount, 0);
    const pendingCount = state.payments.filter((p) => p.status === 'Pending').length;
    const processedRefundsTotal = state.payments.filter((p) => p.status === 'Refunded').reduce((sum, p) => sum + p.amount, 0);

    const kpis = [
      { icon: ICONS.dollar, tone: 'green', value: formatMoney(todayRev), label: "Today's Revenue" },
      { icon: ICONS.trendUp, tone: 'blue', value: formatMoney(weeklyRev), label: 'Weekly Revenue' },
      { icon: ICONS.card, tone: 'teal', value: state.payments.length, label: 'Total Payments' },
      { icon: ICONS.clock, tone: 'amber', value: pendingCount, label: 'Pending Payments' },
      { icon: ICONS.refund, tone: 'red', value: formatMoney(processedRefundsTotal), label: 'Total Refunds' }
    ];

    if (kpiEl) {
      kpiEl.innerHTML = kpis.map((k) => `<div class="kpi-card"><div class="kpi-icon-box ${k.tone}">${k.icon}</div><div><div class="kpi-value tabular-nums">${escapeHtml(k.value)}</div><div class="kpi-label">${escapeHtml(k.label)}</div></div></div>`).join('');
    }

    renderAreaChart('financeRevenueChart', state.charts.revenueTrends, '#16a34a', 'finRevGreenGrad');
    renderPaymentDonut('paymentStatusDonut', state.payments);

    const tbody = document.getElementById('recentPaymentsTableBody');
    if (tbody) {
      tbody.innerHTML = state.payments.length
        ? state.payments.slice(0, 6).map((p) => `<tr><td class="mono-id">${escapeHtml(p.id)}</td><td class="cell-primary">${escapeHtml(p.customer)}</td><td class="cell-primary tabular-nums">${formatMoney(p.amount)}</td><td class="payment-method-cell">${escapeHtml(p.method)}</td><td>${statusBadge(p.status)}</td><td class="tabular-nums">${escapeHtml(p.date)}</td></tr>`).join('')
        : '<tr><td colspan="6" class="empty-state">No payments recorded yet.</td></tr>';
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
          <td><span class="link-blue mono-id">${escapeHtml(p.booking)}</span></td>
          <td class="cell-primary">${escapeHtml(p.customer)}</td>
          <td class="cell-primary tabular-nums">${formatMoney(p.amount)}</td>
          <td class="payment-method-cell">${escapeHtml(p.method)}</td>
          <td>${statusBadge(p.status)}</td>
          <td class="tabular-nums">${escapeHtml(p.date)}</td>
          <td>
            <div class="actions-cell">
              <button type="button" class="action-icon-btn" data-view-pay="${p.paymentID}" title="View">${ICONS.eye}</button>
              ${p.status === 'Paid' ? `<button type="button" class="action-icon-btn warn" data-refund-pay="${p.paymentID}" title="Issue refund">${ICONS.refund}</button>` : ''}
              ${p.status === 'Pending' ? `
                <button type="button" class="action-icon-btn success" data-approve-pay="${p.paymentID}" title="Mark Paid">${ICONS.checkCircle}</button>
                <button type="button" class="action-icon-btn danger" data-fail-pay="${p.paymentID}" title="Mark Failed">${ICONS.xCircle}</button>
              ` : ''}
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
      const failBtn = e.target.closest('[data-fail-pay]');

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
        const pid = Number(approveBtn.getAttribute('data-approve-pay'));
        try {
          await api.payments.updateStatus(pid, 'Paid');
          await loadState();
          render();
          showToast('Payment marked as Paid & booking confirmed');
        } catch (err) {
          showToast(err.message || 'Could not mark payment Paid', 'error');
        }
      } else if (failBtn) {
        const pid = Number(failBtn.getAttribute('data-fail-pay'));
        try {
          await api.payments.updateStatus(pid, 'Failed');
          await loadState();
          render();
          showToast('Payment marked as Failed', 'error');
        } catch (err) {
          showToast(err.message || 'Could not update payment', 'error');
        }
      } else if (refundBtn) {
        const pid = Number(refundBtn.getAttribute('data-refund-pay'));
        try {
          await api.payments.updateStatus(pid, 'Refunded');
          await loadState();
          render();
          showToast('Payment refunded & seats released');
        } catch (err) {
          showToast(err.message || 'Could not refund payment', 'error');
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
      kpiEl.innerHTML = cards.map((c) => `<div class="revenue-kpi-card"><div class="rev-icon-box ${c.tone}">${c.icon}</div><div><div class="rev-value tabular-nums">${c.value}</div><div class="rev-label">${c.label}</div></div></div>`).join('');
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
          <td><span class="link-blue mono-id">${escapeHtml(r.booking)}</span></td>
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
        const pid = Number(processBtn.getAttribute('data-process-ref'));
        try {
          await api.payments.updateStatus(pid, 'Refunded');
          await loadState();
          render();
          showToast('Payment marked as Refunded');
        } catch (err) {
          showToast(err.message || 'Could not process refund', 'error');
        }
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

    grid.innerHTML = reports.map((r) => `<div class="report-card"><div class="report-card-top"><div class="report-icon-box ${r.tone}">${r.icon}</div><div><h2 class="report-title">${escapeHtml(r.title)}</h2><p class="report-desc">${escapeHtml(r.desc)}</p></div></div><div class="report-card-actions"><button type="button" class="btn btn-outline" data-generate-report="${r.id}">${ICONS.doc} Generate Report</button></div></div>`).join('');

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
          cells: [`<span class="link-blue mono-id">${escapeHtml(f.id)}</span>`, `${escapeHtml(f.from)} → ${escapeHtml(f.to)}`, escapeHtml(f.aircraft), `<span class="tabular-nums">${f.availableSeats}</span>`, statusBadge(f.status)],
          raw: [f.id, `${f.from} -> ${f.to}`, f.aircraft, f.availableSeats, f.status]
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
      document.getElementById('profileAvatarLg').textContent = financeProfile.initials;
      document.getElementById('profileDisplayName').textContent = financeProfile.name;
      document.getElementById('profileDisplayEmail').textContent = financeProfile.email;
      document.getElementById('profileDisplayRole').textContent = financeProfile.role;
      document.getElementById('profileDisplayDept').textContent = financeProfile.department;
      document.getElementById('profileDisplayPhone').textContent = financeProfile.phone;
      document.getElementById('profileDisplayLogin').textContent = financeProfile.lastLogin;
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
    session = api.requireEmployee(['Finance', 'Admin']);
    if (!session) return;

    await loadState();
    syncHeaderProfileAndBadge();
    initShell();

    const page = document.body.getAttribute('data-page');
    const handlers = {
      dashboard: initDashboard,
      payments: initPayments,
      revenue: initRevenue,
      refunds: initRefunds,
      reports: initReports,
      notifications: initNotifications,
      profile: initProfile
    };
    if (handlers[page]) handlers[page]();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();

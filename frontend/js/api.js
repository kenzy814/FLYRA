/* ── Flyra API Client & Auth Session Manager ── */
(function () {
  'use strict';

  const SESSION_KEY = 'flyra_auth_session';
  const API_BASE_KEY = 'flyra_api_base';
  const DEFAULT_BASES = ['http://localhost:5216', 'https://localhost:7215'];

  function getApiBase() {
    const saved = localStorage.getItem(API_BASE_KEY);
    return (saved || DEFAULT_BASES[0]).replace(/\/+$/, '');
  }

  function setApiBase(url) {
    if (url) {
      localStorage.setItem(API_BASE_KEY, url.replace(/\/+$/, ''));
    }
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !session.token) return null;
      if (session.expiresAt && new Date(session.expiresAt).getTime() <= Date.now()) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch (_) {
      return null;
    }
  }

  function setSession(authData) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(authData));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function extractErrorMessage(payload, status) {
    if (!payload) return `Request failed (HTTP ${status})`;
    if (typeof payload === 'string') return payload;
    if (payload.message) return payload.message;
    if (payload.errors && typeof payload.errors === 'object') {
      const msgs = Object.values(payload.errors).flat().filter(Boolean);
      if (msgs.length) return msgs.join(' ');
    }
    if (payload.title) return payload.title;
    return `Request failed (HTTP ${status})`;
  }

  class ApiError extends Error {
    constructor(message, status, payload) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.payload = payload;
    }
  }

  async function doFetch(base, path, options) {
    const url = `${base}${path.startsWith('/') ? path : '/' + path}`;
    return fetch(url, options);
  }

  async function request(path, opts = {}) {
    const {
      method = 'GET',
      body,
      auth = true,
      headers: extraHeaders = {}
    } = opts;

    const headers = { ...extraHeaders };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (auth) {
      const session = getSession();
      if (session?.token) {
        headers['Authorization'] = `Bearer ${session.token}`;
      }
    }

    const fetchOptions = {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    };

    const primaryBase = getApiBase();
    let res;
    try {
      res = await doFetch(primaryBase, path, fetchOptions);
    } catch (networkErr) {
      const fallbackBase = DEFAULT_BASES.find((b) => b !== primaryBase);
      if (!fallbackBase) {
        throw new ApiError('Unable to reach Flyra API server. Make sure the backend is running.', 0, null);
      }
      try {
        res = await doFetch(fallbackBase, path, fetchOptions);
        setApiBase(fallbackBase);
      } catch (_) {
        throw new ApiError('Unable to reach Flyra API server. Make sure the backend is running.', 0, null);
      }
    }

    if (res.status === 204) return null;

    let payload = null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        payload = await res.json();
      } catch (_) {
        payload = null;
      }
    } else {
      const text = await res.text();
      payload = text || null;
    }

    if (!res.ok) {
      if (res.status === 401 && auth && getSession()) {
        // Leave caller to handle redirect if needed
      }
      throw new ApiError(extractErrorMessage(payload, res.status), res.status, payload);
    }

    if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
      if (payload.success === false) {
        throw new ApiError(payload.message || 'Operation failed', res.status, payload);
      }
      return payload.data;
    }

    return payload;
  }

  function getDashboardPath(session, fromRoot = false) {
    if (!session) return fromRoot ? 'html/user/login.html' : 'user/login.html';
    const prefix = fromRoot ? 'html/' : '';
    if (session.userType === 'Customer') {
      return `${prefix}my-bookings.html`;
    }
    const role = (session.role || '').toLowerCase();
    if (role === 'flight manager') return `${prefix}flight-manager/dashboard.html`;
    if (role === 'finance') return `${prefix}finance/dashboard.html`;
    if (role === 'customer service') return `${prefix}admin/bookings.html`;
    return `${prefix}admin/dashboard.html`;
  }

  function requireEmployee(allowedRoles = []) {
    const session = getSession();
    if (!session || session.userType !== 'Employee') {
      const target = encodeURIComponent(window.location.href);
      window.location.href = `../user/login.html?mode=employee&redirect=${target}`;
      return null;
    }
    if (allowedRoles.length && !allowedRoles.includes(session.role)) {
      const redirectPath = getDashboardPath(session, false);
      window.location.href = `../${redirectPath}`;
      return null;
    }
    return session;
  }

  function requireCustomer() {
    const session = getSession();
    if (!session || session.userType !== 'Customer') {
      const target = encodeURIComponent(window.location.href);
      window.location.href = `user/login.html?redirect=${target}`;
      return null;
    }
    return session;
  }

  function formatDuration(departureIso, arrivalIso) {
    const dep = new Date(departureIso);
    const arr = new Date(arrivalIso);
    if (isNaN(dep.getTime()) || isNaN(arr.getTime())) return '—';
    const diffMins = Math.max(0, Math.round((arr - dep) / 60000));
    const h = Math.floor(diffMins / 60);
    const m = diffMins % 60;
    return `${h}h ${String(m).padStart(2, '0')}m`;
  }

  function formatTimeHHMM(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '').slice(11, 16) || '—';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '—');
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
  }

  function extractCity(airportName, code) {
    if (!airportName) return code || 'Unknown';
    return airportName.replace(/\s+International\s+Airport$/i, '').replace(/\s+Airport$/i, '').trim() || code || airportName;
  }

  function syncUserNavbar(options = {}) {
    const { fromRoot = false } = options;
    const session = getSession();
    const loginHref = fromRoot ? 'html/user/login.html' : 'user/login.html';
    const myBookingsHref = fromRoot ? 'html/my-bookings.html' : 'my-bookings.html';
    const t = window.flyraT ? window.flyraT() : {};

    // Update sign-in link if present
    const signInLinks = document.querySelectorAll('.btn-signout, .sign-in, .signin');
    signInLinks.forEach((link) => {
      if (session) {
        link.textContent = t.signOut || 'Sign Out';
        link.href = '#';
        link.dataset.flyraLogout = '1';
        if (!link.dataset.logoutBound) {
          link.dataset.logoutBound = '1';
          link.addEventListener('click', (e) => {
            if (link.dataset.flyraLogout === '1') {
              e.preventDefault();
              clearSession();
              window.location.reload();
            }
          });
        }
      } else {
        link.textContent = t.signIn || 'Sign In';
        link.href = loginHref;
        delete link.dataset.flyraLogout;
      }
    });

    // Update Dashboard button on index.html
    const dashBtn = document.querySelector('.btn-dashboard');
    if (dashBtn) {
      if (session) {
        dashBtn.removeAttribute('data-scroll-to');
        dashBtn.textContent = session.userType === 'Employee'
          ? (t.dashboard || 'Dashboard')
          : (t.myBookings || 'My Bookings');
        if (!dashBtn.dataset.dashBound) {
          dashBtn.dataset.dashBound = '1';
          dashBtn.addEventListener('click', () => {
            const current = getSession();
            if (current) {
              window.location.href = getDashboardPath(current, fromRoot);
            }
          });
        }
      } else {
        dashBtn.setAttribute('data-scroll-to', 'routes');
        if (!dashBtn.dataset.dashBound) {
          dashBtn.dataset.dashBound = '1';
          dashBtn.addEventListener('click', () => {
            const current = getSession();
            if (current) {
              window.location.href = getDashboardPath(current, fromRoot);
            } else {
              window.location.href = loginHref;
            }
          });
        }
      }
    }

    // Ensure "My Bookings" link works on subpages
    document.querySelectorAll('a[href$="my-bookings.html"]').forEach((a) => {
      a.href = myBookingsHref;
    });
  }

  window.flyraApi = {
    ApiError,
    getApiBase,
    setApiBase,
    getSession,
    setSession,
    clearSession,
    getDashboardPath,
    requireEmployee,
    requireCustomer,
    syncUserNavbar,
    formatDuration,
    formatTimeHHMM,
    formatDateTime,
    extractCity,
    request,

    auth: {
      customerRegister: (dto) => request('/api/Auth/customer/register', { method: 'POST', body: dto, auth: false }),
      customerLogin: (dto) => request('/api/Auth/customer/login', { method: 'POST', body: dto, auth: false }),
      employeeLogin: (dto) => request('/api/Auth/employee/login', { method: 'POST', body: dto, auth: false })
    },
    flights: {
      search: (params = {}) => {
        const qs = new URLSearchParams();
        if (params.originCode) qs.set('originCode', params.originCode);
        if (params.destinationCode) qs.set('destinationCode', params.destinationCode);
        if (params.departureDate) qs.set('departureDate', params.departureDate);
        const q = qs.toString();
        return request(`/api/Flight/search${q ? '?' + q : ''}`, { auth: false });
      },
      getAll: () => request('/api/Flight'),
      getById: (id) => request(`/api/Flight/${id}`),
      create: (dto) => request('/api/Flight', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/Flight/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/Flight/${id}`, { method: 'DELETE' })
    },
    flightSeats: {
      getAvailableForFlight: (flightId) => request(`/api/FlightSeat/flight/${flightId}/available`, { auth: false })
    },
    airports: {
      getAll: () => request('/api/Airport'),
      create: (dto) => request('/api/Airport', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/Airport/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/Airport/${id}`, { method: 'DELETE' })
    },
    aircraft: {
      getAll: () => request('/api/Aircraft'),
      create: (dto) => request('/api/Aircraft', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/Aircraft/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/Aircraft/${id}`, { method: 'DELETE' })
    },
    aircraftSeats: {
      getAll: () => request('/api/AircraftSeat'),
      create: (dto) => request('/api/AircraftSeat', { method: 'POST', body: dto })
    },
    passengers: {
      getAll: () => request('/api/Passenger'),
      getById: (id) => request(`/api/Passenger/${id}`),
      create: (dto) => request('/api/Passenger', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/Passenger/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/Passenger/${id}`, { method: 'DELETE' })
    },
    bookings: {
      getAll: () => request('/api/Booking'),
      getMine: () => request('/api/Booking/mine'),
      getById: (id) => request(`/api/Booking/${id}`),
      create: (dto) => request('/api/Booking', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/Booking/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/Booking/${id}`, { method: 'DELETE' })
    },
    bookingPassengers: {
      getAll: () => request('/api/BookingPassenger'),
      getForBooking: (bookingId) => request(`/api/BookingPassenger/booking/${bookingId}`),
      create: (dto) => request('/api/BookingPassenger', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/BookingPassenger/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/BookingPassenger/${id}`, { method: 'DELETE' })
    },
    payments: {
      getAll: () => request('/api/Payment'),
      getMine: () => request('/api/Payment/mine'),
      create: (dto) => request('/api/Payment', { method: 'POST', body: dto }),
      updateStatus: (id, paymentStatus) => request(`/api/Payment/${id}/status`, { method: 'PATCH', body: { paymentStatus } })
    },
    customers: {
      getAll: () => request('/api/Customer'),
      getById: (id) => request(`/api/Customer/${id}`),
      create: (dto) => request('/api/Customer', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/Customer/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/Customer/${id}`, { method: 'DELETE' })
    },
    employees: {
      getAll: () => request('/api/Employee'),
      getById: (id) => request(`/api/Employee/${id}`),
      create: (dto) => request('/api/Employee', { method: 'POST', body: dto }),
      update: (id, dto) => request(`/api/Employee/${id}`, { method: 'PUT', body: dto }),
      remove: (id) => request(`/api/Employee/${id}`, { method: 'DELETE' })
    },
    roles: {
      getAll: () => request('/api/Role')
    },
    notifications: {
      getMine: () => request('/api/Notification/mine'),
      markRead: (id) => request(`/api/Notification/${id}/read`, { method: 'PATCH' }),
      create: (dto) => request('/api/Notification', { method: 'POST', body: dto })
    },
    activityLogs: {
      getAll: () => request('/api/ActivityLog')
    }
  };
})();

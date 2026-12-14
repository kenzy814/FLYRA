const planeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.4-.1.9.3 1.1L11 12l-2 3H6l-1 1 3 2 2 3 1-1v-3l3-2 3.7 7.3c.3.4.7.5 1.1.3l.5-.3c.4-.2.6-.6.5-1.1Z"/></svg>';
const clockIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
const toast = document.getElementById('toast');
let toastTimer;
const notify = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
};

const api = window.flyraApi;
api.syncUserNavbar({ fromRoot: true });

document.querySelectorAll('[data-scroll-to]').forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.dataset.scrollTo;
    if (id && document.getElementById(id)) {
      document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('mainNav');
if (menu && nav) {
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('open')));
}

let loadedFlights = [];

const render = () => {
  const t = window.flyraT ? window.flyraT() : { seatsLeft: (n) => `${n} seats left` };
  const heroEl = document.getElementById('heroFlights');
  const routesEl = document.getElementById('routesGrid');

  if (!loadedFlights.length) {
    if (heroEl) {
      heroEl.innerHTML = '<div style="padding:18px;text-align:center;color:var(--muted,#71809a);font-size:14px;">No upcoming scheduled flights yet.</div>';
    }
    if (routesEl) {
      routesEl.innerHTML = '<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--muted,#71809a);">No routes available yet. Sign in as Staff to add flights, or check back soon.</div>';
    }
    return;
  }

  heroEl.innerHTML = loadedFlights.slice(0, 3).map((f) => {
    const fromCity = api.extractCity(f.originAirportName, f.originAirportCode);
    const toCity = api.extractCity(f.destinationAirportName, f.destinationAirportCode);
    const duration = api.formatDuration(f.departureTime, f.arrivalTime);
    return `<button class="hero-flight-item" type="button" data-flight-id="${f.flightID}">
      <div class="flight-icon-wrap">${planeIcon}</div>
      <div class="flight-info">
        <div class="flight-route">${fromCity} → ${toCity}</div>
        <div class="flight-meta">${f.flightNumber} · ${duration}</div>
      </div>
      <div class="flight-price-box">
        <div class="flight-price">$${f.price}</div>
        <div class="flight-seats">${t.seatsLeft(f.availableSeats)}</div>
      </div>
    </button>`;
  }).join('');

  routesEl.innerHTML = loadedFlights.slice(0, 6).map((f) => {
    const fromCity = api.extractCity(f.originAirportName, f.originAirportCode);
    const toCity = api.extractCity(f.destinationAirportName, f.destinationAirportCode);
    const duration = api.formatDuration(f.departureTime, f.arrivalTime);
    return `<article class="route-card" data-flight-id="${f.flightID}" style="cursor:pointer">
      <div class="route-top">
        <div class="route-cities"><span class="route-dot"></span><span class="route-name">${fromCity} → ${toCity}</span></div>
        <button class="route-bookmark" type="button" aria-label="Save ${fromCity} to ${toCity}">${planeIcon}</button>
      </div>
      <div class="route-flight-id">${f.flightNumber} · ${f.airlineName}</div>
      <div class="route-bottom">
        <span class="route-duration">${clockIcon}${duration}</span>
        <span class="route-price">$${f.price}</span>
      </div>
    </article>`;
  }).join('');

  document.querySelectorAll('.hero-flight-item').forEach((item) => {
    item.addEventListener('click', () => {
      window.location.href = `html/flight-details.html?id=${item.dataset.flightId}`;
    });
  });

  document.querySelectorAll('.route-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.route-bookmark')) return;
      window.location.href = `html/flight-details.html?id=${card.dataset.flightId}`;
    });
  });

  document.querySelectorAll('.route-bookmark').forEach((button) => {
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      const saved = button.classList.toggle('saved');
      button.setAttribute('aria-pressed', saved);
    });
  });
};

api.flights.search()
  .then((flights) => {
    loadedFlights = Array.isArray(flights) ? flights : [];
    render();
  })
  .catch((err) => {
    render();
    notify(err.message || 'Flight data could not be loaded. Make sure the backend API is running.');
  });

document.addEventListener('flyra:lang', () => {
  api.syncUserNavbar({ fromRoot: true });
  render();
});

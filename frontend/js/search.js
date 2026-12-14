const api = window.flyraApi;
api.syncUserNavbar({ fromRoot: false });

const form = document.getElementById('searchForm');
const results = document.getElementById('results');
const from = document.getElementById('from');
const to = document.getElementById('to');
const dateInput = document.getElementById('date');
const flightsList = document.getElementById('flightsList');
const popularGrid = document.getElementById('popularGrid');
const sortSelect = document.querySelector('.sort-label select');

let allFlights = [];
let currentResults = [];

const t = () => (window.flyraT ? window.flyraT() : {});
const L = () => ({
  seatsLeft: (n) => `${n} seats left`,
  nonStop: 'Non-stop',
  scheduled: 'Scheduled',
  limitedSeats: 'Limited seats',
  fromPrice: 'from',
  perPassenger: 'per passenger',
  selectFlight: 'Select Flight',
  flightsFound: (n) => `${n} flight${n === 1 ? '' : 's'} found`,
  allRoutes: 'All available routes',
  ...t()
});

const durationMinutes = (f) => {
  const dep = new Date(f.departureTime);
  const arr = new Date(f.arrivalTime);
  return isNaN(dep) || isNaN(arr) ? 0 : Math.max(0, Math.round((arr - dep) / 60000));
};

const renderFlights = (flights) => {
  const T = L();
  if (!flights.length) {
    flightsList.innerHTML = '<div style="padding:32px;text-align:center;color:#71809a;background:#fff;border-radius:14px;border:1px solid #e2e8f0;">No matching flights found. Try clearing your filters or selecting another date.</div>';
    return;
  }

  flightsList.innerHTML = flights.map((f) => {
    const fromCode = (f.originAirportCode || 'ORG').toUpperCase();
    const toCode = (f.destinationAirportCode || 'DST').toUpperCase();
    const fromCity = api.extractCity(f.originAirportName, fromCode);
    const toCity = api.extractCity(f.destinationAirportName, toCode);
    const depTime = api.formatTimeHHMM(f.departureTime);
    const arrTime = api.formatTimeHHMM(f.arrivalTime);
    const dur = api.formatDuration(f.departureTime, f.arrivalTime);
    const statusLabel = f.availableSeats > 0 && f.availableSeats <= 10 ? T.limitedSeats : (f.status || T.scheduled);
    const depDateStr = String(f.departureTime || '').slice(0, 10);

    return `<article class="flight-row" data-flight-id="${f.flightID}">
      <div class="flight-from">
        <span class="flight-id">✈ &nbsp;${f.flightNumber}<small>${f.airlineName} · ${depDateStr}</small></span>
        <strong class="code">${fromCode}</strong>
        <span class="city">${fromCity}</span>
        <span class="time">${depTime}</span>
      </div>
      <div class="flight-middle">
        <span>${dur}</span>
        <div class="flight-line">✈</div>
        <span>${T.nonStop}</span>
      </div>
      <div class="flight-to">
        <span class="flight-status">${statusLabel}</span>
        <strong class="code">${toCode}</strong>
        <span class="city">${toCity}</span>
        <span class="time">${arrTime}</span>
        <span class="flight-detail">${f.aircraftRegistrationNo || 'Flyra Fleet'} &nbsp; · &nbsp; ${T.seatsLeft(f.availableSeats)}</span>
      </div>
      <div class="flight-price">
        <small>${T.fromPrice}</small>
        <b>$${f.price}</b>
        <small>${T.perPassenger}</small>
        <button class="select-flight" type="button">${T.selectFlight} <span>→</span></button>
      </div>
    </article>`;
  }).join('');
};

const populateFilters = (flights) => {
  const airportMap = new Map();
  const airlines = new Set();
  flights.forEach((f) => {
    if (f.originAirportCode) {
      airportMap.set(f.originAirportCode, `${api.extractCity(f.originAirportName, f.originAirportCode)} (${f.originAirportCode})`);
    }
    if (f.destinationAirportCode) {
      airportMap.set(f.destinationAirportCode, `${api.extractCity(f.destinationAirportName, f.destinationAirportCode)} (${f.destinationAirportCode})`);
    }
    if (f.airlineName) airlines.add(f.airlineName);
  });

  const sortedAirports = [...airportMap.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const optionsHtml = sortedAirports.map(([code, label]) => `<option value="${code}">${label}</option>`).join('');
  from.insertAdjacentHTML('beforeend', optionsHtml);
  to.insertAdjacentHTML('beforeend', optionsHtml);

  const airlineSelect = document.getElementById('airlineFilter');
  if (airlineSelect) {
    const existing = new Set([...airlineSelect.options].map((o) => o.value));
    [...airlines].sort().forEach((name) => {
      if (!existing.has(name)) {
        airlineSelect.insertAdjacentHTML('beforeend', `<option value="${name}">${name}</option>`);
      }
    });
  }

  const maxFlightPrice = Math.max(1000, ...flights.map((f) => Number(f.price) || 0));
  const priceFilter = document.getElementById('priceFilter');
  const priceValue = document.getElementById('priceValue');
  if (priceFilter && priceValue) {
    priceFilter.max = String(maxFlightPrice);
    priceFilter.value = String(maxFlightPrice);
    priceValue.textContent = `$${maxFlightPrice.toLocaleString('en-US')}`;
  }
};

const applyFilters = () => {
  const price = Number(document.getElementById('priceFilter').value);
  const airline = document.getElementById('airlineFilter').value;
  let filtered = currentResults.filter((f) => Number(f.price) <= price && (!airline || f.airlineName === airline));

  if (sortSelect && sortSelect.selectedIndex === 1) {
    filtered = [...filtered].sort((a, b) => durationMinutes(a) - durationMinutes(b));
  } else {
    filtered = [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
  }

  renderFlights(filtered);
  document.getElementById('resultCount').textContent = L().flightsFound(filtered.length);
};

// Date is optional for browsing all routes
if (dateInput) {
  dateInput.removeAttribute('required');
  dateInput.min = new Date().toISOString().slice(0, 10);
}

api.flights.search()
  .then((flights) => {
    allFlights = Array.isArray(flights) ? flights : [];
    populateFilters(allFlights);

    popularGrid.innerHTML = allFlights.slice(0, 4).map((f) => {
      const fromCity = api.extractCity(f.originAirportName, f.originAirportCode);
      const toCity = api.extractCity(f.destinationAirportName, f.destinationAirportCode);
      return `<button class="popular-card" type="button" data-from="${f.originAirportCode}" data-to="${f.destinationAirportCode}">
        <span class="plane">✈</span>
        <strong>${fromCity} → ${toCity}</strong>
        <small>from</small>
        <b>$${f.price}</b>
      </button>`;
    }).join('');

    currentResults = allFlights;
    applyFilters();

    document.querySelectorAll('.popular-card').forEach((card) => {
      card.addEventListener('click', () => {
        from.value = card.dataset.from;
        to.value = card.dataset.to;
        form.requestSubmit();
      });
    });
  })
  .catch((err) => {
    flightsList.innerHTML = `<div style="padding:32px;text-align:center;color:#ef5461;background:#fff;border-radius:14px;border:1px solid #fecdd3;">${err.message || 'Could not load flights from the API.'}</div>`;
  });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const T = L();
  try {
    const matched = await api.flights.search({
      originCode: from.value || undefined,
      destinationCode: to.value || undefined,
      departureDate: dateInput.value || undefined
    });
    currentResults = Array.isArray(matched) ? matched : [];
    results.classList.add('searched');
    applyFilters();
    document.getElementById('resultRoute').textContent =
      from.value && to.value ? `${from.value} → ${to.value}` : T.allRoutes;
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    flightsList.innerHTML = `<div style="padding:24px;text-align:center;color:#ef5461;">${err.message || 'Search failed.'}</div>`;
  }
});

document.addEventListener('flyra:lang', () => {
  api.syncUserNavbar({ fromRoot: false });
  applyFilters();
  document.getElementById('resultRoute').textContent =
    from.value && to.value ? `${from.value} → ${to.value}` : L().allRoutes;
});

document.querySelector('.swap').addEventListener('click', () => {
  [from.value, to.value] = [to.value, from.value];
});

flightsList.addEventListener('click', (event) => {
  const card = event.target.closest('.flight-row');
  if (card) window.location.href = `flight-details.html?id=${card.dataset.flightId}`;
});

document.getElementById('priceFilter').addEventListener('input', (event) => {
  document.getElementById('priceValue').textContent = `$${Number(event.target.value).toLocaleString('en-US')}`;
  applyFilters();
});
document.getElementById('airlineFilter').addEventListener('change', applyFilters);
document.getElementById('nonStopFilter').addEventListener('change', applyFilters);
if (sortSelect) sortSelect.addEventListener('change', applyFilters);

document.getElementById('resetFilters').addEventListener('click', () => {
  from.value = '';
  to.value = '';
  if (dateInput) dateInput.value = '';
  const priceFilter = document.getElementById('priceFilter');
  priceFilter.value = priceFilter.max;
  document.getElementById('priceValue').textContent = `$${Number(priceFilter.max).toLocaleString('en-US')}`;
  document.getElementById('airlineFilter').value = '';
  form.requestSubmit();
});

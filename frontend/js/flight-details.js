const api = window.flyraApi;
api.syncUserNavbar({ fromRoot: false });

const idParam = new URLSearchParams(location.search).get('id');
let activeFlight = null;
let availableSeatsCount = 0;

const T = () => (window.flyraT ? window.flyraT() : {});

const render = (flight) => {
  const t = T();
  const fromCode = (flight.originAirportCode || 'ORG').toUpperCase();
  const toCode = (flight.destinationAirportCode || 'DST').toUpperCase();
  const fromCity = api.extractCity(flight.originAirportName, fromCode);
  const toCity = api.extractCity(flight.destinationAirportName, toCode);
  const depTime = api.formatTimeHHMM(flight.departureTime);
  const arrTime = api.formatTimeHHMM(flight.arrivalTime);
  const dur = api.formatDuration(flight.departureTime, flight.arrivalTime);
  const depDate = String(flight.departureTime || '').slice(0, 10);
  const seatsCount = availableSeatsCount || flight.availableSeats || 0;

  document.getElementById('summary').innerHTML = `
    <div class="summary-top">
      <div class="flight-id"><span>✈</span><div>${t.flightNo || 'Flight'} ${flight.flightNumber}<small>${flight.airlineName} · ${flight.aircraftRegistrationNo || 'Fleet'} · ${depDate}</small></div></div>
      <b class="status">● ${flight.status || t.scheduled || 'Scheduled'}</b>
    </div>
    <div class="route">
      <div><strong>${fromCode}</strong><small>${fromCity}</small><b class="time">${depTime}</b></div>
      <div class="route-middle"><span>${dur}</span><div class="route-line"></div><span>${t.nonStop || 'Non-stop'}</span></div>
      <div class="right"><strong>${toCode}</strong><small>${toCity}</small><b class="time">${arrTime}</b></div>
    </div>
    <div class="summary-info">
      <div><small>${t.aircraft || 'Aircraft'}</small><b>${flight.aircraftRegistrationNo || '—'}</b></div>
      <div><small>${t.seatsLeftWord || 'Seats Left'}</small><b>${seatsCount}</b></div>
      <div><small>${t.duration || 'Duration'}</small><b>${dur}</b></div>
      <div><small>${t.gate || 'Gate / Terminal'}</small><b>${flight.gate || 'A01'}</b></div>
    </div>`;

  // Backend calculates PassengerFare = flight.Price for all seats on the flight
  const fareClasses = [
    { name: 'Standard', label: t.economy || 'Economy', perk1: `${flight.baggageAllowance || 20} kg baggage`, perk2: t.seatSelection || 'Seat selection included', perk3: flight.refundPolicy || (t.meal || 'Standard ticket terms') }
  ];

  document.getElementById('fareGrid').innerHTML = fareClasses.map((fc) => `
    <article class="fare selected" data-fare="${fc.name}" data-price="${flight.price}">
      <h3>${fc.label}</h3>
      <b>$${flight.price}</b>
      <span>✓ ${fc.perk1}</span>
      <span>✓ ${fc.perk2}</span>
      <span>✓ ${fc.perk3}</span>
    </article>`).join('');

  document.getElementById('totalPrice').textContent = `$${flight.price}`;
};

Promise.all([
  api.flights.search(),
  idParam && /^\d+$/.test(idParam) ? api.flightSeats.getAvailableForFlight(Number(idParam)).catch(() => []) : Promise.resolve([])
])
  .then(([flights, seats]) => {
    const list = Array.isArray(flights) ? flights : [];
    activeFlight = list.find((f) => String(f.flightID) === idParam || f.flightNumber === idParam) || list[0];
    if (!activeFlight) {
      document.getElementById('summary').innerHTML = '<div style="padding:24px;text-align:center;color:#ef5461;">Flight not found or no longer scheduled.</div>';
      document.getElementById('continueBooking').disabled = true;
      return;
    }
    availableSeatsCount = Array.isArray(seats) && seats.length ? seats.length : activeFlight.availableSeats;
    render(activeFlight);
    document.addEventListener('flyra:lang', () => {
      api.syncUserNavbar({ fromRoot: false });
      render(activeFlight);
    });
  })
  .catch((err) => {
    document.getElementById('summary').innerHTML = `<div style="padding:24px;text-align:center;color:#ef5461;">${err.message || 'Unable to load flight details.'}</div>`;
    document.getElementById('continueBooking').disabled = true;
  });

document.getElementById('continueBooking').addEventListener('click', () => {
  if (!activeFlight) return;
  window.location.href = `booking.html?id=${activeFlight.flightID}`;
});

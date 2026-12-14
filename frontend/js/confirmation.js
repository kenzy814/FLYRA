const api = window.flyraApi;
api.syncUserNavbar({ fromRoot: false });

const session = api.requireCustomer();
const params = new URLSearchParams(location.search);
const bookingId = Number(params.get('bookingId'));

let ticketSummary = null;

if (session && bookingId) {
  Promise.all([
    api.bookings.getById(bookingId),
    api.bookingPassengers.getForBooking(bookingId),
    api.flights.search().catch(() => [])
  ])
    .then(([booking, passengers, flights]) => {
      const paxList = Array.isArray(passengers) ? passengers : [];
      const flight = (Array.isArray(flights) ? flights : []).find((f) => f.flightID === booking.flightID);
      const fromCode = flight?.originAirportCode || 'ORG';
      const toCode = flight?.destinationAirportCode || 'DST';
      const fromCity = flight ? api.extractCity(flight.originAirportName, fromCode) : '';
      const toCity = flight ? api.extractCity(flight.destinationAirportName, toCode) : '';
      const depTime = flight ? api.formatTimeHHMM(flight.departureTime) : '';
      const depDate = flight ? String(flight.departureTime || '').slice(0, 10) : String(booking.createdAt || '').slice(0, 10);

      document.getElementById('refCode').textContent = booking.bookingReference;
      document.getElementById('tFlight').innerHTML = `
        <span class="t-icon">✈</span>
        <div>
          <b>${booking.flightNumber || 'Flight'}</b>
          <small>${flight ? `${fromCity} (${fromCode}) → ${toCity} (${toCode})` : `Status: ${booking.status}`}</small>
        </div>
        <div class="t-date">${depTime}<b>${depDate}</b></div>`;
      document.getElementById('tPax').textContent = paxList.length || 1;
      document.getElementById('tAircraft').textContent = flight?.aircraftRegistrationNo || 'Flyra';
      document.getElementById('tTotal').textContent = `$${booking.totalPrice}`;

      const subEl = document.querySelector('.sub');
      if (subEl && booking.status === 'Pending') {
        subEl.textContent = 'Your booking & payment have been recorded and are awaiting Finance verification.';
      }

      ticketSummary = { booking, paxList, flight };
    })
    .catch((err) => {
      document.getElementById('refCode').textContent = 'ERROR';
      const subEl = document.querySelector('.sub');
      if (subEl) subEl.textContent = err.message || 'Unable to load booking confirmation.';
    });
}

document.getElementById('downloadBtn').addEventListener('click', () => {
  const t = window.flyraT ? window.flyraT() : {};
  const paxLines = ticketSummary?.paxList?.length
    ? ticketSummary.paxList.map((p) => `  - ${p.passengerName} (Seat ${p.seatNumber}) — $${p.passengerFare}`)
    : [];
  const lines = [
    'Flyra — E-Ticket',
    '================',
    `${t.bookingRef || 'Booking Reference'}: ${document.getElementById('refCode').textContent}`,
    `Status: ${ticketSummary?.booking?.status || 'Pending'}`,
    `${t.aircraft || 'Aircraft'}: ${document.getElementById('tAircraft').textContent}`,
    `${t.totalPaid || 'Total Paid'}: ${document.getElementById('tTotal').textContent}`,
    `${t.passengers || 'Passengers'}: ${document.getElementById('tPax').textContent}`,
    ...paxLines
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${document.getElementById('refCode').textContent}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
});

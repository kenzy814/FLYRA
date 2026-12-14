const api = window.flyraApi;
api.syncUserNavbar({ fromRoot: false });

const T = () => (window.flyraT ? window.flyraT() : {});

let bookingsData = [];
let paymentsData = [];
let flightsData = [];

const render = () => {
  const list = document.getElementById('bookingsList');
  const empty = document.getElementById('emptyState');
  const session = api.getSession();
  const t = T();

  if (!session || session.userType !== 'Customer') {
    list.innerHTML = '';
    empty.style.display = 'block';
    const h2 = empty.querySelector('h2');
    const p = empty.querySelector('p');
    const a = empty.querySelector('a');
    if (h2) h2.textContent = t.signIn || 'Sign In Required';
    if (p) p.textContent = 'Please sign in with your customer account to view your bookings.';
    if (a) {
      a.href = `user/login.html?redirect=${encodeURIComponent(window.location.href)}`;
      a.innerHTML = `<span>${t.signIn || 'Sign In'}</span> →`;
    }
    return;
  }

  if (!bookingsData.length) {
    list.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';

  list.innerHTML = bookingsData.map((b) => {
    const flight = flightsData.find((f) => f.flightID === b.flightID);
    const payment = paymentsData.find((p) => p.bookingID === b.bookingID);
    const route = flight
      ? `${api.extractCity(flight.originAirportName, flight.originAirportCode)} → ${api.extractCity(flight.destinationAirportName, flight.destinationAirportCode)}`
      : `Flight ${b.flightNumber || b.flightID}`;
    const depDate = flight ? api.formatDateTime(flight.departureTime) : String(b.createdAt || '').slice(0, 10);
    const payLabel = payment ? payment.paymentStatus : 'Unpaid';
    const canPay = b.status === 'Pending' && b.totalPrice > 0 && (!payment || payment.paymentStatus === 'Failed');
    const canCancel = b.status === 'Pending' && (!payment || payment.paymentStatus !== 'Paid');

    return `<div class="b-card" data-booking-id="${b.bookingID}">
      <span class="b-icon">✈</span>
      <div class="b-info">
        <div class="b-route">${route}</div>
        <span class="b-meta">${b.flightNumber || ''} · ${depDate} · Payment: ${payLabel}</span>
      </div>
      <div class="b-right">
        <span class="b-ref">${b.bookingReference}</span>
        <b class="b-price">$${b.totalPrice}</b>
        <span class="b-status">● ${b.status}</span>
        <div style="display:flex;gap:8px;margin-top:6px;">
          ${canPay ? `<a href="payment.html?bookingId=${b.bookingID}" style="font-size:12px;font-weight:700;color:#2860df;text-decoration:none;">Pay Now</a>` : ''}
          ${canCancel ? `<button type="button" data-cancel-booking="${b.bookingID}" style="font-size:12px;font-weight:700;color:#ef5461;background:transparent;border:1px solid #fecdd3;border-radius:6px;padding:3px 8px;cursor:pointer;">Cancel</button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
};

async function loadBookings() {
  const session = api.getSession();
  if (!session || session.userType !== 'Customer') {
    render();
    return;
  }
  try {
    const [bookings, payments, flights] = await Promise.all([
      api.bookings.getMine(),
      api.payments.getMine().catch(() => []),
      api.flights.search().catch(() => [])
    ]);
    bookingsData = Array.isArray(bookings) ? bookings : [];
    paymentsData = Array.isArray(payments) ? payments : [];
    flightsData = Array.isArray(flights) ? flights : [];
    render();
  } catch (err) {
    document.getElementById('bookingsList').innerHTML =
      `<div style="padding:24px;text-align:center;color:#ef5461;">${err.message || 'Could not load your bookings.'}</div>`;
  }
}

document.getElementById('bookingsList').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-cancel-booking]');
  if (!btn) return;
  const bookingId = Number(btn.dataset.cancelBooking);
  btn.disabled = true;
  try {
    await api.bookings.update(bookingId, { status: 'Cancelled' });
    await loadBookings();
  } catch (err) {
    alert(err.message || 'Could not cancel booking.');
    btn.disabled = false;
  }
});

loadBookings();
document.addEventListener('flyra:lang', () => {
  api.syncUserNavbar({ fromRoot: false });
  render();
});

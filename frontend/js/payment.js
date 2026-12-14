const api = window.flyraApi;
api.syncUserNavbar({ fromRoot: false });

const session = api.requireCustomer();
const params = new URLSearchParams(location.search);
const bookingId = Number(params.get('bookingId'));
const T = () => (window.flyraT ? window.flyraT() : {});

let currentBooking = null;
let selectedMethod = 'Card';

if (bookingId) {
  document.getElementById('backLink').href = `my-bookings.html`;
}

const METHOD_MAP = {
  card: 'Card',
  paypal: 'Wallet',
  bank: 'BankTransfer'
};

if (session && bookingId) {
  Promise.all([
    api.bookings.getById(bookingId),
    api.bookingPassengers.getForBooking(bookingId),
    api.flights.search().catch(() => [])
  ])
    .then(([booking, passengers, flights]) => {
      currentBooking = booking;
      const paxCount = Array.isArray(passengers) ? passengers.length : 1;
      const flight = (Array.isArray(flights) ? flights : []).find((f) => f.flightID === booking.flightID);
      const routeText = flight
        ? `${api.extractCity(flight.originAirportName, flight.originAirportCode)} → ${api.extractCity(flight.destinationAirportName, flight.destinationAirportCode)}`
        : `Ref: ${booking.bookingReference}`;

      document.getElementById('sumFlight').innerHTML = `
        <span class="chip-icon">✈</span>
        <div><span class="sum-id">${booking.flightNumber || 'Flight'}</span><span class="sum-meta">${routeText}</span></div>`;
      document.getElementById('sumPax').textContent = paxCount;
      document.getElementById('sumFare').textContent = `$${booking.totalPrice}`;
      document.getElementById('sumTax').textContent = '$0';
      document.getElementById('sumTotal').textContent = `$${booking.totalPrice}`;
      document.getElementById('payAmount').textContent = `$${booking.totalPrice}`;
    })
    .catch((err) => {
      const msg = document.getElementById('payMsg');
      msg.textContent = err.message || 'Could not load booking for payment.';
      msg.style.color = '#ef5461';
      msg.style.display = 'block';
      document.getElementById('payBtn').disabled = true;
    });
} else if (session && !bookingId) {
  const msg = document.getElementById('payMsg');
  msg.textContent = 'Missing booking reference. Please select a booking from My Bookings.';
  msg.style.color = '#ef5461';
  msg.style.display = 'block';
  document.getElementById('payBtn').disabled = true;
}

document.getElementById('payBtn').addEventListener('click', async () => {
  if (!currentBooking) return;
  const msg = document.getElementById('payMsg');
  const btn = document.getElementById('payBtn');

  if (selectedMethod === 'Card') {
    const cardNum = document.getElementById('cardNumber').value.replace(/\s+/g, '');
    const holder = document.getElementById('cardHolder').value.trim();
    const expiry = document.getElementById('expiry').value.trim();
    const cvv = document.getElementById('cvv').value.trim();
    if (cardNum.length < 12 || !holder || expiry.length < 4 || cvv.length < 3) {
      msg.textContent = T().fillAll || 'Please enter valid card details.';
      msg.style.color = '#ef5461';
      msg.style.display = 'block';
      return;
    }
  }

  btn.disabled = true;
  msg.textContent = 'Submitting payment...';
  msg.style.color = '#139567';
  msg.style.display = 'block';

  try {
    // Card digits/CVV are intentionally never sent to the API (see README-BACKEND.md)
    const txnRef = `TXN-${currentBooking.bookingReference}-${Date.now().toString().slice(-6)}`;
    await api.payments.create({
      bookingID: currentBooking.bookingID,
      amount: currentBooking.totalPrice,
      paymentMethod: selectedMethod,
      transactionReference: txnRef
    });

    msg.textContent = `${T().paid || 'Payment submitted! Pending Finance verification.'} ✈`;
    setTimeout(() => {
      window.location.href = `confirmation.html?bookingId=${currentBooking.bookingID}`;
    }, 600);
  } catch (err) {
    msg.textContent = err.message || 'Payment submission failed.';
    msg.style.color = '#ef5461';
    msg.style.display = 'block';
    btn.disabled = false;
  }
});

// Payment method selection
document.querySelectorAll('.method').forEach((btn) =>
  btn.addEventListener('click', () => {
    document.querySelectorAll('.method').forEach((m) => m.classList.remove('selected'));
    btn.classList.add('selected');
    selectedMethod = METHOD_MAP[btn.dataset.method] || 'Card';
    document.getElementById('cardForm').style.display = btn.dataset.method === 'card' ? 'block' : 'none';
  })
);

// Input formatting
document.getElementById('cardNumber').addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
});
document.getElementById('expiry').addEventListener('input', (e) => {
  const v = e.target.value.replace(/\D/g, '').slice(0, 4);
  e.target.value = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
});
document.getElementById('cvv').addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '');
});

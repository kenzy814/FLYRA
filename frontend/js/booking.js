const api = window.flyraApi;
api.syncUserNavbar({ fromRoot: false });

const session = api.requireCustomer();
const idParam = new URLSearchParams(location.search).get('id');
const T = () => (window.flyraT ? window.flyraT() : {});

let activeFlight = null;
let availableSeats = [];
let passengerCount = 1;

if (idParam) {
  document.getElementById('backLink').href = `flight-details.html?id=${idParam}`;
}

const seatOptionsHtml = (selectedSeatId) => {
  if (!availableSeats.length) {
    return '<option value="">No seats available</option>';
  }
  return availableSeats.map((s) =>
    `<option value="${s.flightSeatID}" ${Number(selectedSeatId) === s.flightSeatID ? 'selected' : ''}>Seat ${s.seatNumber}</option>`
  ).join('');
};

const passengerCard = (index) => {
  const t = T();
  const defaultSeat = availableSeats[index] ? availableSeats[index].flightSeatID : '';
  return `<div class="p-card" data-pax-index="${index}">
    <div class="p-head">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>
      ${t.passenger || 'Passenger'} ${index + 1}
    </div>
    <div class="form-grid">
      <label class="f-field"><span>${t.firstName || 'First Name'} <b class="req">*</b></span><span class="in-wrap"><input data-field="firstName" placeholder="${t.john || 'John'}" required></span></label>
      <label class="f-field"><span>${t.lastName || 'Last Name'} <b class="req">*</b></span><span class="in-wrap"><input data-field="lastName" placeholder="${t.doe || 'Doe'}" required></span></label>
      <label class="f-field"><span>${t.dob || 'Date of Birth'} <b class="req">*</b></span><span class="in-wrap"><input data-field="dob" type="date" max="${new Date(Date.now() - 86400000).toISOString().slice(0, 10)}" required></span></label>
      <label class="f-field"><span>${t.passport || 'Passport Number'} <b class="req">*</b></span><span class="in-wrap"><input data-field="passport" placeholder="P12345678" required></span></label>
      <label class="f-field"><span>${t.nationality || 'Nationality'}</span><span class="in-wrap"><input data-field="nationality" placeholder="${t.uae || 'e.g. Egypt'}"></span></label>
      <label class="f-field"><span>Seat <b class="req">*</b></span><span class="in-wrap"><select data-field="seatId" required style="width:100%;height:42px;border:1px solid #cfd7e2;border-radius:8px;padding:0 12px;background:transparent;color:inherit;">${seatOptionsHtml(defaultSeat)}</select></span></label>
    </div>
  </div>`;
};

const renderPassengers = () => {
  const values = [...document.querySelectorAll('.p-card')].map((card) => ({
    firstName: card.querySelector('[data-field="firstName"]')?.value || '',
    lastName: card.querySelector('[data-field="lastName"]')?.value || '',
    dob: card.querySelector('[data-field="dob"]')?.value || '',
    passport: card.querySelector('[data-field="passport"]')?.value || '',
    nationality: card.querySelector('[data-field="nationality"]')?.value || '',
    seatId: card.querySelector('[data-field="seatId"]')?.value || ''
  }));

  document.getElementById('passengerList').innerHTML = Array.from(
    { length: passengerCount },
    (_, i) => passengerCard(i)
  ).join('');

  document.querySelectorAll('.p-card').forEach((card, i) => {
    const v = values[i];
    if (!v) return;
    if (v.firstName) card.querySelector('[data-field="firstName"]').value = v.firstName;
    if (v.lastName) card.querySelector('[data-field="lastName"]').value = v.lastName;
    if (v.dob) card.querySelector('[data-field="dob"]').value = v.dob;
    if (v.passport) card.querySelector('[data-field="passport"]').value = v.passport;
    if (v.nationality) card.querySelector('[data-field="nationality"]').value = v.nationality;
    if (v.seatId) card.querySelector('[data-field="seatId"]').value = v.seatId;
  });
};

if (session) {
  const emailInput = document.querySelector('#contactForm input[type="email"]');
  if (emailInput && session.email) emailInput.value = session.email;

  api.flights.search()
    .then(async (flights) => {
      const list = Array.isArray(flights) ? flights : [];
      activeFlight = list.find((f) => String(f.flightID) === idParam || f.flightNumber === idParam) || list[0];
      if (!activeFlight) {
        document.getElementById('flightChip').innerHTML = '<div style="color:#ef5461;">Flight not found.</div>';
        document.getElementById('continuePayment').disabled = true;
        return;
      }

      availableSeats = await api.flightSeats.getAvailableForFlight(activeFlight.flightID).catch(() => []);
      const fromCity = api.extractCity(activeFlight.originAirportName, activeFlight.originAirportCode);
      const toCity = api.extractCity(activeFlight.destinationAirportName, activeFlight.destinationAirportCode);
      document.getElementById('flightChip').innerHTML = `
        <span class="chip-icon">✈</span>
        <div>
          <span class="chip-id">${activeFlight.flightNumber}</span>
          <span class="chip-meta">${fromCity} (${activeFlight.originAirportCode}) → ${toCity} (${activeFlight.destinationAirportCode}) · ${api.formatDateTime(activeFlight.departureTime)} · $${activeFlight.price}/pax</span>
        </div>`;

      renderPassengers();
      document.addEventListener('flyra:lang', () => {
        api.syncUserNavbar({ fromRoot: false });
        renderPassengers();
      });
    })
    .catch((err) => {
      const msg = document.getElementById('bookMsg');
      msg.textContent = err.message || 'Failed to load flight details.';
      msg.style.color = '#ef5461';
      msg.style.display = 'block';
    });
}

document.getElementById('addPassenger').addEventListener('click', () => {
  const maxSeats = availableSeats.length ? Math.min(6, availableSeats.length) : 6;
  if (passengerCount >= maxSeats) {
    const msg = document.getElementById('bookMsg');
    msg.textContent = `Maximum ${maxSeats} passenger(s) allowed for available seats.`;
    msg.style.color = '#ef5461';
    msg.style.display = 'block';
    return;
  }
  passengerCount += 1;
  renderPassengers();
});

document.getElementById('continuePayment').addEventListener('click', async () => {
  const msg = document.getElementById('bookMsg');
  const btn = document.getElementById('continuePayment');
  if (!activeFlight || !session) return;

  const cards = [...document.querySelectorAll('.p-card')];
  const passengersPayload = [];
  const chosenSeats = new Set();

  for (const card of cards) {
    const firstName = card.querySelector('[data-field="firstName"]').value.trim();
    const lastName = card.querySelector('[data-field="lastName"]').value.trim();
    const dob = card.querySelector('[data-field="dob"]').value;
    const passport = card.querySelector('[data-field="passport"]').value.trim();
    const seatId = Number(card.querySelector('[data-field="seatId"]').value);

    if (!firstName || !lastName || !dob || !passport || !seatId) {
      msg.textContent = T().fillAll || 'Please fill in all required fields and select a seat for each passenger.';
      msg.style.color = '#ef5461';
      msg.style.display = 'block';
      return;
    }
    if (new Date(dob) >= new Date(new Date().toISOString().slice(0, 10))) {
      msg.textContent = 'Date of birth must be in the past.';
      msg.style.color = '#ef5461';
      msg.style.display = 'block';
      return;
    }
    if (chosenSeats.has(seatId)) {
      msg.textContent = 'Each passenger must have a different seat.';
      msg.style.color = '#ef5461';
      msg.style.display = 'block';
      return;
    }
    chosenSeats.add(seatId);
    passengersPayload.push({
      fullName: `${firstName} ${lastName}`,
      passportNumber: passport,
      dateOfBirth: dob,
      flightSeatID: seatId
    });
  }

  let contactValid = true;
  document.querySelectorAll('#contactForm input[required]').forEach((inp) => {
    if (!inp.value.trim()) contactValid = false;
  });
  if (!contactValid) {
    msg.textContent = T().fillAll || 'Please fill in all required contact fields.';
    msg.style.color = '#ef5461';
    msg.style.display = 'block';
    return;
  }

  btn.disabled = true;
  msg.textContent = T().proceeding || 'Creating booking and reserving seats...';
  msg.style.color = '#139567';
  msg.style.display = 'block';

  try {
    // 1. Create Passenger profiles first so validation errors don't orphan a booking
    const createdPassengers = [];
    for (const p of passengersPayload) {
      const created = await api.passengers.create({
        fullName: p.fullName,
        passportNumber: p.passportNumber,
        dateOfBirth: p.dateOfBirth
      });
      createdPassengers.push({ passengerID: created.passengerID, flightSeatID: p.flightSeatID });
    }

    // 2. Create Booking (CustomerID is derived from JWT on the backend)
    const booking = await api.bookings.create({
      customerID: session.userId,
      flightID: activeFlight.flightID
    });

    // 3. Assign each passenger & seat to the booking (server calculates fare)
    for (const cp of createdPassengers) {
      await api.bookingPassengers.create({
        bookingID: booking.bookingID,
        passengerID: cp.passengerID,
        flightSeatID: cp.flightSeatID,
        passengerFare: activeFlight.price
      });
    }

    window.location.href = `payment.html?bookingId=${booking.bookingID}`;
  } catch (err) {
    msg.textContent = err.message || 'Could not complete booking.';
    msg.style.color = '#ef5461';
    msg.style.display = 'block';
    btn.disabled = false;
  }
});

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { BASE_URL, HEADERS, PASSWORD, USERNAME } from './config.js';

const FIRST_NAMES = ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Tim'];
/** Logs failed responses so a run can be diagnosed afterwards (status codes are not in the summary). */
function logFailure(step, res) {
  console.warn(`${step} failed: HTTP ${res.status} ${String(res.body).slice(0, 80)}`);
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = (min, max) => min + Math.random() * (max - min);

/** Creates one auth token in setup(); every VU reuses it. */
export function authenticate() {
  const res = http.post(`${BASE_URL}/auth`, JSON.stringify({ username: USERNAME, password: PASSWORD }), {
    headers: HEADERS,
    tags: { name: 'POST /auth' },
  });
  const token = res.json('token');
  if (res.status !== 200 || !token) {
    throw new Error(`Authentication failed: ${res.status} ${res.body}`);
  }
  return { token };
}

function newBooking() {
  const checkin = new Date(Date.now() + between(7, 60) * 86_400_000);
  const checkout = new Date(checkin.getTime() + Math.ceil(between(1, 7)) * 86_400_000);
  return {
    firstname: pick(FIRST_NAMES),
    lastname: `Perf${__VU}x${__ITER}`,
    totalprice: Math.round(between(50, 500)),
    depositpaid: Math.random() > 0.5,
    bookingdates: {
      checkin: checkin.toISOString().slice(0, 10),
      checkout: checkout.toISOString().slice(0, 10),
    },
    additionalneeds: 'Breakfast',
  };
}

/**
 * One realistic user journey: search, create, read, update, delete.
 * Every booking created is deleted again so the shared database is left as we found it.
 */
export function bookingJourney({ token }) {
  const auth = { ...HEADERS, Cookie: `token=${token}` };
  let id;

  group('search bookings', () => {
    const res = http.get(`${BASE_URL}/booking?firstname=${pick(FIRST_NAMES)}`, {
      headers: HEADERS,
      tags: { name: 'GET /booking?firstname' },
    });
    if (!check(res, { 'search: status 200': (r) => r.status === 200 })) logFailure('search', res);
  });
  sleep(between(0.5, 1.5));

  group('create booking', () => {
    const booking = newBooking();
    const res = http.post(`${BASE_URL}/booking`, JSON.stringify(booking), {
      headers: HEADERS,
      tags: { name: 'POST /booking' },
    });
    const ok = check(res, {
      'create: status 200': (r) => r.status === 200,
      'create: returns bookingid': (r) => Number.isInteger(r.json('bookingid')),
    });
    if (ok) id = res.json('bookingid');
    else logFailure('create', res);
  });
  if (!id) return;
  sleep(between(0.5, 1.5));

  group('read booking', () => {
    const res = http.get(`${BASE_URL}/booking/${id}`, {
      headers: HEADERS,
      tags: { name: 'GET /booking/:id' },
    });
    if (!check(res, { 'read: status 200': (r) => r.status === 200 })) logFailure('read', res);
  });
  sleep(between(0.5, 1.5));

  group('update booking', () => {
    const res = http.patch(`${BASE_URL}/booking/${id}`, JSON.stringify({ additionalneeds: 'Late checkout' }), {
      headers: auth,
      tags: { name: 'PATCH /booking/:id' },
    });
    if (!check(res, { 'update: status 200': (r) => r.status === 200 })) logFailure('update', res);
  });

  group('delete booking', () => {
    const res = http.del(`${BASE_URL}/booking/${id}`, null, {
      headers: auth,
      tags: { name: 'DELETE /booking/:id' },
    });
    if (!check(res, { 'delete: status 201': (r) => r.status === 201 })) logFailure('delete', res);
  });

  // Think time between journeys keeps the request rate low and realistic.
  sleep(between(1, 3));
}

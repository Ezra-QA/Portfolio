import { test, expect, expectResponseTime } from '@fixtures/api';
import {
  bookingIdListSchema,
  bookingSchema,
  createBookingResponseSchema,
} from '@schemas/booking.schemas';
import { buildBooking } from '@data/bookingFactory';
import type { Booking, CreateBookingResponse } from '@clients/types';

test.describe('/booking CRUD', () => {
  test(
    'GET /booking lists booking ids',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient }) => {
      const result = await bookingClient.list();

      expect(result.response.status()).toBe(200);
      const body = (await result.response.json()) as unknown[];
      expect(body).toMatchSchema(bookingIdListSchema);
      expect(body.length).toBeGreaterThan(0);
      expectResponseTime(result, 'GET /booking');
    },
  );

  test(
    'GET /booking filters by name',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const { firstname, lastname } = createdBooking.booking;
      const result = await bookingClient.list({ firstname, lastname });

      expect(result.response.status()).toBe(200);
      expect(await result.response.json()).toContainEqual({ bookingid: createdBooking.bookingid });
    },
  );

  test(
    'POST /booking creates a booking',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient }) => {
      const booking = buildBooking();
      const result = await bookingClient.create(booking);

      expect(result.response.status()).toBe(200);
      const body = (await result.response.json()) as CreateBookingResponse;
      expect(body).toMatchSchema(createBookingResponseSchema);
      expect(body.booking).toEqual(booking);
      expectResponseTime(result, 'POST /booking');

      await bookingClient.delete(body.bookingid);
    },
  );

  test(
    'GET /booking/:id returns the booking',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient, createdBooking }) => {
      const result = await bookingClient.get(createdBooking.bookingid);

      expect(result.response.status()).toBe(200);
      const body = (await result.response.json()) as Booking;
      expect(body).toMatchSchema(bookingSchema);
      expect(body).toEqual(createdBooking.booking);
      expectResponseTime(result, 'GET /booking/:id');
    },
  );

  test(
    'PUT /booking/:id replaces the booking',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const id = createdBooking.bookingid;
      const updated = buildBooking();
      const result = await bookingClient.update(id, updated);

      expect(result.response.status()).toBe(200);
      expect(await result.response.json()).toEqual(updated);
      expectResponseTime(result, 'PUT /booking/:id');

      const { response } = await bookingClient.get(id);
      expect(await response.json()).toEqual(updated);
    },
  );

  test(
    'PATCH /booking/:id updates only the given fields',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const id = createdBooking.bookingid;
      const patch = { firstname: 'Patched', totalprice: 999 };
      const result = await bookingClient.partialUpdate(id, patch);

      expect(result.response.status()).toBe(200);
      const body = (await result.response.json()) as Booking;
      expect(body).toMatchSchema(bookingSchema);
      expect(body).toEqual({ ...createdBooking.booking, ...patch });
      expectResponseTime(result, 'PATCH /booking/:id');
    },
  );

  test(
    'DELETE /booking/:id removes the booking',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient, createdBooking }) => {
      const id = createdBooking.bookingid;
      const result = await bookingClient.delete(id);

      // restful-booker returns 201 Created for a successful delete
      expect(result.response.status()).toBe(201);
      expectResponseTime(result, 'DELETE /booking/:id');

      const { response } = await bookingClient.get(id);
      expect(response.status()).toBe(404);
    },
  );
});

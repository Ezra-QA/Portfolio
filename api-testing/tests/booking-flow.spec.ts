import { test, expect } from '@fixtures/api';
import { buildBooking } from '@data/bookingFactory';
import { bookingSchema, createBookingResponseSchema } from '@schemas/booking.schemas';
import type { Booking, CreateBookingResponse } from '@clients/types';

test(
  'booking lifecycle: create → verify → update → delete → confirm 404',
  { tag: ['@smoke', '@regression'] },
  async ({ bookingClient }) => {
    const original = buildBooking();
    let id = 0;

    await test.step('create', async () => {
      const { response } = await bookingClient.create(original);
      expect(response.status()).toBe(200);
      const body = (await response.json()) as CreateBookingResponse;
      expect(body).toMatchSchema(createBookingResponseSchema);
      id = body.bookingid;
    });

    await test.step('verify', async () => {
      const { response } = await bookingClient.get(id);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(original);
    });

    const updated: Booking = buildBooking({ firstname: original.firstname });

    await test.step('update', async () => {
      const { response } = await bookingClient.update(id, updated);
      expect(response.status()).toBe(200);
      const body = (await response.json()) as Booking;
      expect(body).toMatchSchema(bookingSchema);
      expect(body).toEqual(updated);
    });

    await test.step('verify update persisted', async () => {
      const { response } = await bookingClient.get(id);
      expect(await response.json()).toEqual(updated);
    });

    await test.step('delete', async () => {
      const { response } = await bookingClient.delete(id);
      expect(response.status()).toBe(201);
    });

    await test.step('confirm 404', async () => {
      const { response } = await bookingClient.get(id);
      expect(response.status()).toBe(404);
    });
  },
);

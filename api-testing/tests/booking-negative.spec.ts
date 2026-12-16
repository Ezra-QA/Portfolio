import { test, expect } from '@fixtures/api';
import { buildBooking, withoutField } from '@data/bookingFactory';
import type { Booking } from '@clients/types';

const NON_EXISTENT_ID = 999_999_999;
const requiredFields: (keyof Booking)[] = [
  'firstname',
  'lastname',
  'totalprice',
  'depositpaid',
  'bookingdates',
];

test.describe('/booking negative cases', () => {
  test.describe('missing fields', () => {
    for (const field of requiredFields) {
      test(
        `POST rejects a booking without ${field}`,
        { tag: ['@negative', '@regression'] },
        async ({ bookingClient }) => {
          const { response } = await bookingClient.create(withoutField(buildBooking(), field));

          expect(response.ok(), `status ${String(response.status())}`).toBe(false);
        },
      );
    }

    test(
      'POST returns 400 (not 500) when a field is missing',
      {
        tag: ['@negative', '@known-defect'],
        annotation: { type: 'known-defect', description: 'API returns 500 Internal Server Error' },
      },
      async ({ bookingClient }) => {
        test.fail();
        const { response } = await bookingClient.create(withoutField(buildBooking(), 'firstname'));
        expect(response.status()).toBe(400);
      },
    );

    test(
      'PUT rejects an incomplete booking',
      { tag: ['@negative', '@regression'] },
      async ({ bookingClient, createdBooking }) => {
        const { response } = await bookingClient.update(createdBooking.bookingid, {
          firstname: 'OnlyFirstName',
        });

        expect(response.status()).toBe(400);
      },
    );

    test(
      'POST rejects malformed JSON',
      { tag: ['@negative', '@regression'] },
      async ({ bookingClient }) => {
        const { response } = await bookingClient.createRaw('{"firstname":');

        expect(response.status()).toBe(400);
      },
    );
  });

  test.describe('bad data types', () => {
    test(
      'POST rejects a numeric firstname',
      { tag: ['@negative', '@regression'] },
      async ({ bookingClient }) => {
        const { response } = await bookingClient.create({ ...buildBooking(), firstname: 12345 });

        expect(response.ok()).toBe(false);
      },
    );

    const acceptedBadTypes = [
      { field: 'totalprice', value: 'not-a-number', observed: 'saved as null' },
      { field: 'depositpaid', value: 'yes', observed: 'coerced to true' },
      {
        field: 'bookingdates',
        value: { checkin: 'not-a-date', checkout: '2030-01-01' },
        observed: 'saved as "0NaN-aN-aN"',
      },
    ];

    for (const { field, value, observed } of acceptedBadTypes) {
      test(
        `POST returns 400 for an invalid ${field}`,
        {
          tag: ['@negative', '@known-defect'],
          annotation: { type: 'known-defect', description: `API accepts it (200), ${observed}` },
        },
        async ({ bookingClient }) => {
          test.fail();
          const { response } = await bookingClient.create({ ...buildBooking(), [field]: value });

          await bookingClient.deleteIfCreated(response);
          expect(response.status()).toBe(400);
        },
      );
    }
  });

  test.describe('invalid or missing token', () => {
    const tokens = [
      { title: 'an invalid token', token: 'invalid-token' },
      { title: 'no token', token: '' },
    ];

    for (const { title, token } of tokens) {
      test(
        `PUT, PATCH and DELETE are forbidden with ${title}`,
        { tag: ['@negative', '@regression'] },
        async ({ bookingClient, createdBooking }) => {
          const id = createdBooking.bookingid;

          const put = await bookingClient.update(id, buildBooking(), token);
          const patch = await bookingClient.partialUpdate(id, { firstname: 'Hacker' }, token);
          const del = await bookingClient.delete(id, token);

          expect(put.response.status()).toBe(403);
          expect(patch.response.status()).toBe(403);
          expect(del.response.status()).toBe(403);

          // The booking is unchanged
          const { response } = await bookingClient.get(id);
          expect(await response.json()).toEqual(createdBooking.booking);
        },
      );
    }
  });

  test.describe('wrong id', () => {
    for (const id of [NON_EXISTENT_ID, 'abc']) {
      test(
        `GET returns 404 for id "${String(id)}"`,
        { tag: ['@negative', '@regression'] },
        async ({ bookingClient }) => {
          const { response } = await bookingClient.get(id);

          expect(response.status()).toBe(404);
        },
      );
    }

    test(
      'PUT, PATCH and DELETE are rejected for a non-existent id',
      { tag: ['@negative', '@regression'] },
      async ({ bookingClient }) => {
        const put = await bookingClient.update(NON_EXISTENT_ID, buildBooking());
        const patch = await bookingClient.partialUpdate(NON_EXISTENT_ID, { firstname: 'Ghost' });
        const del = await bookingClient.delete(NON_EXISTENT_ID);

        // restful-booker answers 405 Method Not Allowed rather than 404
        for (const { response } of [put, patch, del]) {
          expect(response.status()).toBe(405);
        }
      },
    );
  });
});

import { test, expect, expectResponseTime } from '@fixtures/api';
import { authResponseSchema } from '@schemas/booking.schemas';
import type { Booking } from '@clients/types';
import { env } from '@utils/env';

test.describe('POST /auth', () => {
  test(
    'creates a token with valid credentials',
    { tag: ['@smoke', '@regression'] },
    async ({ authClient }) => {
      const result = await authClient.createToken(env.username, env.password);

      expect(result.response.status()).toBe(200);
      const body: unknown = await result.response.json();
      expect(body).toMatchSchema(authResponseSchema);
      expectResponseTime(result, 'POST /auth');
    },
  );

  const invalidCredentials = [
    { title: 'wrong password', username: env.username, password: 'wrong-password' },
    { title: 'unknown user', username: 'not-a-user', password: env.password },
    { title: 'empty credentials', username: '', password: '' },
  ];

  for (const { title, username, password } of invalidCredentials) {
    test(
      `does not issue a token for ${title}`,
      { tag: ['@negative', '@regression'] },
      async ({ authClient }) => {
        const { response } = await authClient.createToken(username, password);

        // restful-booker answers 200 with a reason instead of 401
        expect(response.status()).toBe(200);
        expect(await response.json()).toEqual({ reason: 'Bad credentials' });
      },
    );
  }

  test(
    'reuses one worker token across several write requests',
    { tag: '@regression' },
    async ({ authToken, bookingClient, createdBooking }) => {
      const id = createdBooking.bookingid;
      const first = await bookingClient.partialUpdate(id, { firstname: 'First' });
      const second = await bookingClient.partialUpdate(id, { lastname: 'Second' });

      expect(authToken).toBeTruthy();
      expect(first.response.status()).toBe(200);
      expect(second.response.status()).toBe(200);
      const body = (await second.response.json()) as Booking;
      expect(body).toMatchObject({ firstname: 'First', lastname: 'Second' });
    },
  );
});

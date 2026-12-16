import { test as base, expect as baseExpect } from '@playwright/test';
import type { AnySchema } from 'ajv';
import { AuthClient } from '@clients/AuthClient';
import { BookingClient } from '@clients/BookingClient';
import type { ApiResult, AuthResponse, Booking, CreateBookingResponse } from '@clients/types';
import { buildBooking } from '@data/bookingFactory';
import { env } from '@utils/env';
import { validateSchema } from '@utils/schemaValidator';

export const expect = baseExpect.extend({
  /** Validates a response body against an ajv JSON schema. */
  toMatchSchema(received: unknown, schema: AnySchema & object) {
    const { valid, errors } = validateSchema(schema, received);
    return {
      pass: valid,
      name: 'toMatchSchema',
      message: () =>
        valid
          ? 'Expected body not to match the schema'
          : `Body does not match the schema:\n${errors}\n\nBody:\n${JSON.stringify(received, null, 2)}`,
    };
  },
});

/**
 * Soft response-time check: records a failure without stopping the test,
 * and annotates the test with the measured time for the report.
 */
export function expectResponseTime(result: ApiResult, label: string): void {
  base.info().annotations.push({
    type: 'response-time',
    description: `${label}: ${String(result.durationMs)} ms (threshold ${String(env.responseTimeThresholdMs)} ms)`,
  });
  expect
    .soft(result.durationMs, `${label} response time`)
    .toBeLessThan(env.responseTimeThresholdMs);
}

interface WorkerFixtures {
  authToken: string;
}

interface TestFixtures {
  authClient: AuthClient;
  bookingClient: BookingClient;
  /** A booking created before the test and deleted afterwards. */
  createdBooking: CreateBookingResponse;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Worker-scoped: one token is created per worker and reused by all its tests.
  authToken: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext({ baseURL: env.baseUrl });
      const { response } = await new AuthClient(request).createToken(env.username, env.password);
      expect(response.status(), 'auth token request').toBe(200);
      const { token } = (await response.json()) as AuthResponse;
      expect(token, 'auth token').toBeTruthy();
      await request.dispose();
      await use(token);
    },
    { scope: 'worker' },
  ],

  authClient: async ({ request }, use) => {
    await use(new AuthClient(request));
  },

  bookingClient: async ({ request, authToken }, use) => {
    await use(new BookingClient(request, authToken));
  },

  createdBooking: async ({ bookingClient }, use) => {
    const booking: Booking = buildBooking();
    const { response } = await bookingClient.create(booking);
    expect(response.status(), 'create booking for test setup').toBe(200);
    const created = (await response.json()) as CreateBookingResponse;

    await use(created);

    // Teardown: best effort, the test may already have deleted it.
    await bookingClient.delete(created.bookingid);
  },
});

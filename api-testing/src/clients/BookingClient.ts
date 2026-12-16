import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseClient } from './BaseClient';
import type { ApiResult, Booking, CreateBookingResponse } from './types';

/**
 * Wraps /booking endpoints. Write methods send the auth token as the
 * `token` cookie, which is how restful-booker authorises PUT, PATCH and DELETE.
 */
export class BookingClient extends BaseClient {
  constructor(
    request: APIRequestContext,
    private readonly token?: string,
  ) {
    super(request);
  }

  private authHeaders(token = this.token): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }

  async list(filters: Record<string, string> = {}): Promise<ApiResult> {
    return this.timed(() => this.request.get('/booking', { params: filters }));
  }

  async get(id: number | string): Promise<ApiResult> {
    return this.timed(() => this.request.get(`/booking/${String(id)}`));
  }

  /** `data` is `unknown` so negative tests can send invalid payloads. */
  async create(data: unknown): Promise<ApiResult> {
    return this.timed(() => this.request.post('/booking', { data }));
  }

  async createRaw(body: string): Promise<ApiResult> {
    return this.timed(() =>
      this.request.post('/booking', {
        data: body,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
  }

  async update(
    id: number,
    data: Booking | Record<string, unknown>,
    token?: string,
  ): Promise<ApiResult> {
    return this.timed(() =>
      this.request.put(`/booking/${String(id)}`, { data, headers: this.authHeaders(token) }),
    );
  }

  async partialUpdate(id: number, data: Partial<Booking>, token?: string): Promise<ApiResult> {
    return this.timed(() =>
      this.request.patch(`/booking/${String(id)}`, { data, headers: this.authHeaders(token) }),
    );
  }

  async delete(id: number, token?: string): Promise<ApiResult> {
    return this.timed(() =>
      this.request.delete(`/booking/${String(id)}`, { headers: this.authHeaders(token) }),
    );
  }

  /** Cleans up after a create call that was expected to fail but succeeded. */
  async deleteIfCreated(response: APIResponse): Promise<void> {
    if (!response.ok()) return;
    const { bookingid } = (await response.json()) as CreateBookingResponse;
    await this.delete(bookingid);
  }
}

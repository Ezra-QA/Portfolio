import type { APIResponse } from '@playwright/test';

export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export interface CreateBookingResponse {
  bookingid: number;
  booking: Booking;
}

export interface AuthResponse {
  token: string;
}

/** A response plus how long the request took, used for response-time checks. */
export interface ApiResult {
  response: APIResponse;
  durationMs: number;
}

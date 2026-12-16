import type { JSONSchemaType } from 'ajv';
import type { AuthResponse, Booking, CreateBookingResponse } from '@clients/types';

export const bookingSchema: JSONSchemaType<Booking> = {
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  additionalProperties: false,
  properties: {
    firstname: { type: 'string', minLength: 1 },
    lastname: { type: 'string', minLength: 1 },
    totalprice: { type: 'number' },
    depositpaid: { type: 'boolean' },
    bookingdates: {
      type: 'object',
      required: ['checkin', 'checkout'],
      additionalProperties: false,
      properties: {
        checkin: { type: 'string', format: 'date' },
        checkout: { type: 'string', format: 'date' },
      },
    },
    additionalneeds: { type: 'string', nullable: true },
  },
};

export const createBookingResponseSchema: JSONSchemaType<CreateBookingResponse> = {
  type: 'object',
  required: ['bookingid', 'booking'],
  additionalProperties: false,
  properties: {
    bookingid: { type: 'integer', minimum: 1 },
    booking: bookingSchema,
  },
};

export const authResponseSchema: JSONSchemaType<AuthResponse> = {
  type: 'object',
  required: ['token'],
  additionalProperties: false,
  properties: { token: { type: 'string', minLength: 10 } },
};

export const bookingIdListSchema: JSONSchemaType<{ bookingid: number }[]> = {
  type: 'array',
  items: {
    type: 'object',
    required: ['bookingid'],
    additionalProperties: false,
    properties: { bookingid: { type: 'integer' } },
  },
};

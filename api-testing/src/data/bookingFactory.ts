import { faker } from '@faker-js/faker';
import type { Booking } from '@clients/types';

const isoDate = (date: Date): string => date.toISOString().slice(0, 10);

/** Builds a valid, random booking. Pass overrides to pin specific fields. */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const checkin = faker.date.soon({ days: 60 });
  const checkout = faker.date.soon({ days: 14, refDate: checkin });

  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 2000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: { checkin: isoDate(checkin), checkout: isoDate(checkout) },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Airport transfer']),
    ...overrides,
  };
}

/** Returns a copy of the booking without the given top-level field. */
export function withoutField(booking: Booking, field: keyof Booking): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...booking };
  // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
  delete copy[field];
  return copy;
}

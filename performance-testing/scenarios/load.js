// Load: ramp to 20 users, hold, ramp down. Checks normal-peak behaviour.
// With think time each user sends ~0.6 requests/s, so the peak is roughly 12 requests/s.
import { authenticate, bookingJourney } from '../lib/booking-flow.js';
import { thresholds } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

export const options = {
  scenarios: {
    load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 20 }, // ramp up
        { duration: '2m', target: 20 }, // steady state
        { duration: '30s', target: 0 }, // ramp down
      ],
      gracefulRampDown: '15s',
    },
  },
  thresholds: thresholds({ p95: 1500, p99: 3000, errorRate: 0.01 }),
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export const setup = authenticate;
export default bookingJourney;
export const handleSummary = summaryFor('load');

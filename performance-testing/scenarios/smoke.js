// Smoke: 1 user, 5 journeys. Proves the script and API work before any load is applied.
import { authenticate, bookingJourney } from '../lib/booking-flow.js';
import { thresholds } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

export const options = {
  scenarios: {
    smoke: { executor: 'per-vu-iterations', vus: 1, iterations: 5, maxDuration: '2m' },
  },
  thresholds: thresholds({ p95: 1500, p99: 3000, errorRate: 0.01 }),
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export const setup = authenticate;
export default bookingJourney;
export const handleSummary = summaryFor('smoke');

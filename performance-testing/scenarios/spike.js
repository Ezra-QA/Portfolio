// Spike: a small baseline, a sudden jump to 20 users, then back down.
// Checks that the API survives a burst and recovers. Latency limits are looser during a spike,
// but the error-rate guard stays.
import { authenticate, bookingJourney } from '../lib/booking-flow.js';
import { thresholds } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

export const options = {
  scenarios: {
    spike: {
      executor: 'ramping-vus',
      startVUs: 2,
      stages: [
        { duration: '30s', target: 2 }, // baseline
        { duration: '10s', target: 20 }, // spike up
        { duration: '30s', target: 20 }, // hold the spike
        { duration: '10s', target: 2 }, // drop back
        { duration: '30s', target: 2 }, // recovery
      ],
      gracefulRampDown: '15s',
    },
  },
  thresholds: thresholds({ p95: 2500, p99: 5000, errorRate: 0.02 }),
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export const setup = authenticate;
export default bookingJourney;
export const handleSummary = summaryFor('spike');

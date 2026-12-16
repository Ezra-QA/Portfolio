// Shared settings. Override with -e VAR=value or environment variables.
export const BASE_URL = __ENV.BASE_URL || 'https://restful-booker.herokuapp.com';
export const USERNAME = __ENV.API_USERNAME || 'admin';
export const PASSWORD = __ENV.API_PASSWORD || 'password123';

// Identify the traffic so the API owner can see who is calling and why.
export const HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
  'User-Agent': 'k6-qa-portfolio-perf-test (+https://github.com/Ezra7779/Portfolio)',
};

export const ENDPOINTS = [
  'GET /booking?firstname',
  'POST /booking',
  'GET /booking/:id',
  'PATCH /booking/:id',
  'DELETE /booking/:id',
];

/**
 * Thresholds shared by all scenarios. A scenario can loosen them (spike does),
 * but never removes the error-rate guard.
 */
export function thresholds({ p95 = 1500, p99 = 3000, errorRate = 0.01 } = {}) {
  return {
    // Latency
    http_req_duration: [`p(95)<${p95}`, `p(99)<${p99}`],
    // Per-endpoint p95. Listing every endpoint also makes k6 report its timings in the summary.
    ...Object.fromEntries(ENDPOINTS.map((name) => [`http_req_duration{name:${name}}`, [`p(95)<${p95}`]])),
    // Errors. Abort early if the API is clearly failing: no point loading a broken shared service.
    http_req_failed: [{ threshold: `rate<${errorRate}`, abortOnFail: true, delayAbortEval: '30s' }],
    checks: ['rate>0.99'],
  };
}

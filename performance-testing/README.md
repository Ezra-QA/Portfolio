# Performance Testing — k6

[![Performance](https://github.com/Ezra7779/Portfolio/actions/workflows/performance-testing.yml/badge.svg)](https://github.com/Ezra7779/Portfolio/actions/workflows/performance-testing.yml)

Smoke, load and spike tests for [restful-booker](https://restful-booker.herokuapp.com), a **shared public
practice API**, written in JavaScript for [Grafana k6](https://grafana.com/docs/k6/latest/).

> **Be polite.** The load is deliberately small: at most 20 virtual users with think time, about 12 requests/s
> at peak. Each test cleans up the data it creates, runs only when triggered by hand, and stops early if the
> API starts failing. Please keep it that way if you fork this.

## What each test does

Every virtual user (VU) repeats one realistic journey:
**search → create booking → read it → update it → delete it**, then pauses 1–3 s.
One auth token is created in `setup()` and shared by all VUs.

| Scenario | Shape | Duration | Question it answers |
| --- | --- | --- | --- |
| **Smoke** | 1 VU × 5 journeys | ~30 s | Does the script work, and is the API up? Run this first, every time. |
| **Load** | 0 → 20 VUs over 1 min, hold 2 min, down over 30 s | ~3.5 min | Does the API meet its targets at expected peak traffic? |
| **Spike** | 2 VUs → 20 in 10 s, hold 30 s, back to 2, recover 30 s | ~2 min | Does it survive a sudden burst, and does it recover afterwards? |

```text
VUs   Load                                Spike
 20 |      ____________                    20 |          ____
    |     /            \                      |         |    |
    |    /              \                     |         |    |
  2 |   /                \                  2 | ________|    |________
  0 |__/                  \__               0 |_______________________
       1m      2m       30s                     30s 10s 30s 10s 30s
```

## Thresholds (pass/fail criteria)

| Metric | Smoke / Load | Spike | Why |
| --- | --- | --- | --- |
| `http_req_duration` p95 | < 1500 ms | < 2500 ms | 95% of users get a response in this time |
| `http_req_duration` p99 | < 3000 ms | < 5000 ms | Limits the slow tail |
| p95 per endpoint | < 1500 ms | < 2500 ms | One slow endpoint can hide behind fast ones in the overall number |
| `http_req_failed` | < 1% | < 2% | Error budget. **Aborts the run** if exceeded for 30 s, to avoid hammering a broken service |
| `checks` | > 99% | > 99% | Responses are correct, not just fast (status codes, booking id returned) |

The spike limits are looser on purpose: a short burst is allowed to slow things down, but not to cause errors.
If any threshold fails, k6 exits with code 99 and the CI job fails.

## Results

Run on **2026-12-16** with k6 v2.4.0 from a single machine (macOS). Full reports are in
[`sample-results/`](sample-results/).

| Scenario | Requests | Rate | Errors | Median | p95 | p99 | Max | Thresholds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Smoke | 26 | 0.9/s | 0.00% | 209 ms | 211 ms | 211 ms | 211 ms | ✅ all passed |
| Load | 2,716 | 12.7/s | 0.00% | 208 ms | 211 ms | 247 ms | 404 ms | ✅ all passed |
| Spike | 781 | 6.9/s | 0.51% | 211 ms | 289 ms | 298 ms | 4,256 ms | ✅ all passed |

### Spike, by endpoint

| Endpoint | Median | p95 | p99 | Max |
| --- | ---: | ---: | ---: | ---: |
| GET /booking?firstname | 211 ms | 289 ms | 297 ms | 298 ms |
| POST /booking | 217 ms | 289 ms | **2,087 ms** | **4,256 ms** |
| GET /booking/:id | 215 ms | 288 ms | 297 ms | 298 ms |
| PATCH /booking/:id | 211 ms | 292 ms | 297 ms | 298 ms |
| DELETE /booking/:id | 210 ms | 287 ms | 296 ms | 297 ms |

### What the results mean

- **At 20 users the API is very stable.** During the load test, median and p95 differ by only 3 ms, and
  all 543 journeys passed every check. 20 VUs is well below this API's capacity.
- **The spike exposed a weak spot: writes.** `POST /booking` was the only endpoint whose slow tail grew
  sharply (p99 2.1 s, max 4.3 s, about 20× its median). Reads stayed under 300 ms.
- **4 of 781 requests failed during the spike**: 2 `PATCH` and 2 `DELETE`. That is within the 2% budget, but
  any write failure deserves a look on a real system. That run did not record their status codes, so
  `lib/booking-flow.js` now logs every failed response (status and body) to make the next run diagnosable.
  The 2 failed deletes may have left 2 test bookings behind.
- **Caveat:** this is a shared, free Heroku app. Other users' traffic and cold starts affect the numbers, and
  everything was run from one location. Treat the results as a baseline to compare future runs against, not
  as a capacity statement.

### How to read a k6 report

| Term | Meaning |
| --- | --- |
| **VU** | Virtual user, running the journey in a loop |
| **p95 / p99** | 95% / 99% of requests were faster than this. Use these, not the average: averages hide slow users |
| **Median vs p95 gap** | Small gap = consistent. Large gap = some users have a much worse experience |
| **Max** | The single slowest request. One outlier is normal; investigate if p99 moves too |
| **http_req_failed** | Share of responses with status ≥ 400 or network errors |
| **checks** | Your own correctness assertions (e.g. "create returns a booking id") |
| **Exit code 99** | At least one threshold failed |

Each run writes three reports to `results/`:

- **`<scenario>-summary.html`**: one-page summary (verdict, thresholds, latency per endpoint, checks).
  Built by `lib/summary.js`, with no external dependencies.
- **`<scenario>-dashboard.html`**: k6's built-in web dashboard with charts over time (load and spike only;
  k6 skips it for very short runs).
- **`<scenario>-summary.json`**: raw data for comparing runs or feeding other tools.

![Load test summary report](docs/load-summary.png)

## Running locally

[Install k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (e.g. `brew install k6`), then:

```bash
cd performance-testing
npm run smoke        # or: k6 run scenarios/smoke.js
npm run load
npm run spike
```

Reports appear in `results/` (git-ignored). Credentials default to the API's public practice login;
override them with `-e API_USERNAME=... -e API_PASSWORD=...`, and the target with `-e BASE_URL=...`.

## CI

[`.github/workflows/performance-testing.yml`](../.github/workflows/performance-testing.yml) runs **only when
started by hand** (Actions → Performance Tests (k6) → Run workflow → choose a scenario). It never runs on push
or PR. Only one run can happen at a time. The job page shows the text summary, and all reports are uploaded
as artifacts.

## Structure

```text
performance-testing/
├── lib/
│   ├── config.js          # base URL, headers, thresholds
│   ├── booking-flow.js    # auth setup + the user journey (with cleanup)
│   └── summary.js         # handleSummary -> text, JSON and HTML reports
├── scenarios/
│   ├── smoke.js
│   ├── load.js
│   └── spike.js
├── sample-results/        # reports from the run above
└── docs/                  # README images
```

## Design decisions

- **A journey, not single requests.** Real users mix reads and writes. Measuring the whole flow shows
  how endpoints affect each other (here: writes degrade first).
- **Named requests (`tags: { name }`).** URLs with ids would create one metric per booking. Naming them
  `GET /booking/:id` groups them, and enables per-endpoint thresholds.
- **Think time and cleanup.** Pauses make the traffic realistic and keep the rate low. Every created booking is
  deleted, so the shared database does not grow.
- **Fail fast.** The error-rate threshold uses `abortOnFail`: if the API is down, the test stops instead of
  sending another few thousand requests.
- **A User-Agent that says who we are.** The API owner can identify the traffic and its purpose.

[← Back to portfolio](../README.md)

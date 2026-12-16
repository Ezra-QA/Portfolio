# API Testing — Playwright APIRequestContext + TypeScript

[![API Tests](https://github.com/Ezra7779/Portfolio/actions/workflows/api-testing.yml/badge.svg)](https://github.com/Ezra7779/Portfolio/actions/workflows/api-testing.yml)

API test suite for [restful-booker](https://restful-booker.herokuapp.com/apidoc/index.html), a public practice API.
It uses Playwright's `APIRequestContext` with typed clients, ajv schema validation and Faker-generated data.
A Postman collection runs the same core flows through Newman.

## Highlights

- **Typed API clients** (`AuthClient`, `BookingClient`) that time every request
- **Auth token created once per worker** (worker-scoped fixture) and reused by every write request
- **Self-cleaning test data:** the `createdBooking` fixture creates a booking before a test and deletes it after
- **JSON schema validation** with [ajv](https://ajv.js.org/) and `ajv-formats` through a custom `expect(...).toMatchSchema()`
- **Random, valid data** from `@faker-js/faker` with per-test overrides
- **Soft response-time checks:** `expect.soft` against a configurable threshold, with the measured time added to the report
- **Known API defects are tests too:** they assert the _correct_ behaviour and are marked `test.fail()`, so the suite stays green and alerts you if a defect is ever fixed
- **Postman collection + environment**, run with Newman in CI
- Strict `tsconfig`, ESLint and Prettier; GitHub Actions on push, PR and a daily schedule

## Test coverage

| Endpoint              | Positive                                                 | Negative                                                                                                                                                             | Schema | Response time |
| --------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------- |
| `POST /auth`          | token created                                            | wrong password · unknown user · empty credentials                                                                                                                    | ✅     | ✅            |
| `GET /booking`        | list ids · filter by name                                | —                                                                                                                                                                    | ✅     | ✅            |
| `POST /booking`       | create                                                   | missing each required field (×5) · malformed JSON · numeric `firstname` · ⚠️ string `totalprice` · ⚠️ string `depositpaid` · ⚠️ invalid date · ⚠️ 500 instead of 400 | ✅     | ✅            |
| `GET /booking/:id`    | get by id                                                | non-existent id · non-numeric id                                                                                                                                     | ✅     | ✅            |
| `PUT /booking/:id`    | full update, persisted                                   | invalid token · no token · incomplete body · non-existent id                                                                                                         | ✅     | ✅            |
| `PATCH /booking/:id`  | only the given fields change                             | invalid token · no token · non-existent id                                                                                                                           | ✅     | ✅            |
| `DELETE /booking/:id` | delete, then 404                                         | invalid token · no token · non-existent id                                                                                                                           | —      | ✅            |
| **Chained flow**      | create → verify → update → verify → delete → confirm 404 | —                                                                                                                                                                    | ✅     | —             |
| **Token reuse**       | one worker token authorises several writes               | —                                                                                                                                                                    | —      | —             |

⚠️ = known defect, see below. **30 tests** in Playwright, plus **11 requests / 19 assertions** in the Postman collection.

### Known API defects (found by this suite)

| #   | Request                                           | Expected           | Actual                                       |
| --- | ------------------------------------------------- | ------------------ | -------------------------------------------- |
| 1   | `POST /booking` with a required field missing     | `400 Bad Request`  | `500 Internal Server Error`                  |
| 2   | `POST /booking` with `totalprice: "not-a-number"` | `400`              | `200`, `totalprice` saved as `null`          |
| 3   | `POST /booking` with `depositpaid: "yes"`         | `400`              | `200`, coerced to `true`                     |
| 4   | `POST /booking` with `checkin: "not-a-date"`      | `400`              | `200`, saved as `"0NaN-aN-aN"`               |
| 5   | `PUT/PATCH/DELETE` on a non-existent id           | `404 Not Found`    | `405 Method Not Allowed`                     |
| 6   | `POST /auth` with bad credentials                 | `401 Unauthorized` | `200` with `{ "reason": "Bad credentials" }` |
| 7   | `DELETE /booking/:id` success                     | `200` or `204`     | `201 Created`                                |

Defects 1–4 are tagged `@known-defect` and use `test.fail()`. Defects 5–7 are long-standing documented
behaviour of this API, so the tests assert the actual status code and add a comment.

## Architecture

```mermaid
flowchart LR
    ENV[.env / CI secrets] --> FIX
    subgraph Framework
        FIX[src/fixtures/api.ts<br/>authToken · worker scope<br/>bookingClient · createdBooking<br/>toMatchSchema · expectResponseTime]
        CL[src/clients<br/>AuthClient · BookingClient]
        DATA[src/data/bookingFactory.ts<br/>Faker]
        SCH[src/schemas<br/>ajv JSON schemas]
    end
    CL --> FIX
    DATA --> FIX
    SCH --> FIX
    FIX --> SPECS[tests/*.spec.ts]
    SPECS --> API[(restful-booker API)]
    PM[postman/ collection + env] -->|newman| API
    SPECS --> REP[HTML · JUnit reports]
    PM --> REP
```

## Folder structure

```text
api-testing/
├── src/
│   ├── clients/          # BaseClient (timing), AuthClient, BookingClient, types
│   ├── data/             # Faker booking factory
│   ├── fixtures/api.ts   # fixtures, toMatchSchema matcher, response-time helper
│   ├── schemas/          # ajv JSON schemas
│   └── utils/            # env loading, schema validator
├── tests/
│   ├── auth.spec.ts
│   ├── booking-crud.spec.ts
│   ├── booking-negative.spec.ts
│   └── booking-flow.spec.ts
├── postman/
│   ├── restful-booker.postman_collection.json
│   └── restful-booker.postman_environment.json
├── playwright.config.ts
└── .env.example
```

## Running locally

Requirements: Node.js 20+. No browsers needed.

```bash
cd api-testing
npm install
cp .env.example .env

npm test                  # all Playwright API tests
npm run test:smoke        # @smoke only
npm run test:negative     # @negative only
npm run report            # open the HTML report
npm run newman            # run the Postman collection with Newman
```

Tags: `@smoke`, `@regression`, `@negative`, `@known-defect`.

To use the collection in Postman, import both files from `postman/`, select the
**restful-booker (public)** environment and run the collection in order.

## Design decisions

- **Clients rather than raw `request` calls.** Endpoints, auth headers and timing live in one place, so tests
  read like the scenario and a change to the API touches one file.
- **Token per worker, not per test.** Auth is covered by its own tests. Every other test reuses one token per
  worker, which matches real client behaviour and puts less load on a shared public API.
- **Fixtures own setup and teardown.** `createdBooking` keeps tests independent and avoids filling
  the public database with leftover data.
- **Schemas are typed against the TypeScript models** (`JSONSchemaType<Booking>`), so the schema and the types
  can't drift apart without a compile error. Schemas use `additionalProperties: false` to catch unexpected fields.
- **Known defects stay visible.** Skipping a failing test hides the bug; asserting the wrong behaviour as
  "correct" makes it look normal. `test.fail()` with a `known-defect` annotation records the expected behaviour
  and flags the test if the API is fixed.
- **Response time is a soft check.** A shared Heroku app has variable latency, so a slow response is reported
  (with the measured time in the report) without stopping the test's functional assertions. The threshold is
  set with `RESPONSE_TIME_THRESHOLD_MS`.
- **Limited parallelism (4 workers).** Out of courtesy to a free public service.
- **A daily scheduled CI run** detects changes in the API itself, not only regressions in this code.

## CI

[`.github/workflows/api-testing.yml`](../.github/workflows/api-testing.yml) runs lint, format check, typecheck,
the Playwright suite and the Newman collection. It uploads the HTML report, the JUnit XML and the Newman results
as artifacts.

[← Back to portfolio](../README.md)

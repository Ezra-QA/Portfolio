# UI Automation — Playwright + TypeScript

[![UI Automation](https://github.com/Ezra7779/Portfolio/actions/workflows/ui-automation-playwright.yml/badge.svg)](https://github.com/Ezra7779/Portfolio/actions/workflows/ui-automation-playwright.yml)

End-to-end UI test framework for [saucedemo.com](https://www.saucedemo.com), a public demo e-commerce site.
It shows how I structure a maintainable Playwright suite: page objects, typed fixtures, data-driven tests,
cross-browser runs, rich reporting and CI.

**Live HTML report:** https://ezra7779.github.io/Portfolio/ (published from `main` by CI)

## Highlights

- **Page Object Model:** `LoginPage`, `InventoryPage`, `CartPage` and `CheckoutPage` share a `BasePage`
- **Typed fixtures:** page objects and test data are injected into every test
- **Logged-in state through `storageState`:** a setup project logs in once; authenticated tests reuse the session
- **Data-driven tests** from JSON (invalid logins, checkout form validation)
- **Credentials from `.env`** (with a committed `.env.example`)
- **Tags:** `@smoke` for fast critical-path checks, `@regression` for full coverage
- **4 browser projects:** Chromium, Firefox, WebKit and a mobile viewport (Pixel 7)
- **Reports:** Playwright HTML and Allure, with screenshots, video and trace kept on failure
- **Quality gates:** strict `tsconfig`, ESLint (`typescript-eslint` strict + `eslint-plugin-playwright`), Prettier
- **CI:** GitHub Actions runs on push/PR, uploads both reports and publishes the HTML report to GitHub Pages

## Architecture

```mermaid
flowchart TD
    subgraph Config
        ENV[.env / CI secrets] --> ENVTS[src/utils/env.ts]
        CFG[playwright.config.ts<br/>projects, reporters, retries]
    end

    subgraph Data
        JSON[test-data/*.json<br/>login, products, checkout]
    end

    subgraph Framework
        FIX[src/fixtures/test.ts<br/>test / authTest]
        POM[src/pages<br/>BasePage → Login, Inventory, Cart, Checkout]
    end

    SETUP[tests/setup/auth.setup.ts] -->|saves| STATE[(playwright/.auth<br/>storageState)]
    ENVTS --> FIX
    JSON --> FIX
    POM --> FIX
    STATE --> FIX
    FIX --> SPECS[tests/specs/*.spec.ts]
    CFG --> SPECS
    SPECS -->|Chromium · Firefox · WebKit · Mobile| SUT[(saucedemo.com)]
    SPECS --> REP[Reports<br/>HTML · Allure · screenshots · video · trace]
    REP --> CI[GitHub Actions<br/>artifacts + GitHub Pages]
```

## Folder structure

```text
ui-automation-playwright/
├── src/
│   ├── fixtures/test.ts        # test (logged out) and authTest (logged in) with page objects + data
│   ├── pages/                  # Page Object Model
│   │   ├── BasePage.ts
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── CartPage.ts
│   │   └── CheckoutPage.ts
│   └── utils/
│       ├── env.ts              # loads and validates .env
│       └── paths.ts            # storageState location
├── test-data/                  # JSON test data
│   ├── login.json
│   ├── products.json
│   └── checkout.json
├── tests/
│   ├── setup/auth.setup.ts     # logs in once, saves storageState
│   └── specs/
│       ├── login.spec.ts
│       ├── cart.spec.ts
│       ├── sorting.spec.ts
│       └── checkout.spec.ts
├── docs/                       # README assets
├── playwright.config.ts
├── allurerc.mjs
├── eslint.config.mjs
├── tsconfig.json
└── .env.example
```

## Test coverage

| Area     | Scenarios                                                                                                          | Tags                   |
| -------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| Login    | valid login; locked-out user; wrong password; unknown user; empty username; empty password                         | `@smoke` `@regression` |
| Cart     | add one item; add several items; remove from inventory page; remove from cart page; cart survives reload           | `@smoke` `@regression` |
| Sorting  | default order; name A→Z / Z→A; price low→high / high→low                                                           | `@smoke` `@regression` |
| Checkout | full purchase with subtotal/tax/total checks; cancel returns to cart; missing first name / last name / postal code | `@smoke` `@regression` |

21 tests × 4 browser projects + 1 setup = **85 test runs**.

## Running locally

Requirements: Node.js 20+.

```bash
cd ui-automation-playwright
npm install
npx playwright install          # downloads browsers
cp .env.example .env            # public demo credentials

npm test                        # all browsers
npm run test:smoke              # @smoke only
npm run test:regression         # @regression only
npm run test:chromium           # one browser
npm run test:headed             # watch it run
npm run test:ui                 # Playwright UI mode
```

Reports:

```bash
npm run report:html             # opens the Playwright HTML report
npm run report:allure           # generates and opens the Allure report
```

Code quality:

```bash
npm run lint && npm run format:check && npm run typecheck
```

## Sample report

![Playwright HTML report](docs/html-report.png)

<!-- Optional: add an Allure screenshot at docs/allure-report.png and reference it here. -->

## Design decisions

- **`data-test` as the test ID attribute.** saucedemo ships stable `data-test` attributes, so `testIdAttribute`
  is set to it and locators use `getByTestId`. Role-based locators are used where they read better
  (for example the "Add to cart" button inside a product card).
- **Session reuse through a setup project.** Logging in through the UI in every test is slow and tests the
  same thing again and again. `auth.setup.ts` logs in once per run and saves `storageState`; `authTest` loads it
  and opens the inventory page. Login itself is still covered by `login.spec.ts`, which uses the logged-out `test`.
- **Two test objects instead of one.** `test` starts logged out and `authTest` starts logged in, so a spec
  declares its starting state in its import line.
- **One `CheckoutPage` for the three checkout steps.** The steps form one linear flow with no reuse elsewhere,
  so a single object keeps tests easy to follow. It would be split if the steps grew.
- **Test data in JSON, secrets in `.env`.** Data that defines scenarios lives in `test-data/` and drives
  parameterised tests. Credentials come only from the environment (`.env` locally, secrets in CI).
- **Assertions check behaviour, not just presence.** Sorting is checked against a computed order, and checkout
  totals are checked against item prices and the 8% tax rate instead of hard-coded strings.
- **Failure evidence only when needed.** Screenshots, video and traces are kept only for failing tests, so
  reports stay small. CI also retries twice to show flaky tests separately from real failures.
- **Strict TypeScript and linting.** `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`,
  plus `@typescript-eslint/no-floating-promises`, catch missing `await`s, a common source of flaky tests.

## CI

The workflow lives at [`.github/workflows/ui-automation-playwright.yml`](../.github/workflows/ui-automation-playwright.yml).
It runs on pushes to `main` and on pull requests that touch this folder:

1. Lint, format check and typecheck
2. Run all projects (Chromium, Firefox, WebKit, mobile)
3. Upload the HTML report, the Allure report and, on failure, screenshots, videos and traces as artifacts
4. On `main`, publish the HTML report to GitHub Pages

> **One-time setup:** in the repository, go to **Settings → Pages → Build and deployment** and set
> **Source** to **GitHub Actions**.

[← Back to portfolio](../README.md)

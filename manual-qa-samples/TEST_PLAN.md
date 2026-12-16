# Test Plan — Swag Labs Web Shop (saucedemo.com)

| | |
| --- | --- |
| **Version** | 1.0 |
| **Date** | 2026-12-16 |
| **Author** | &lt;Your Name&gt;, QA Engineer |
| **Application** | https://www.saucedemo.com |
| **Status** | Executed (see [TEST_SUMMARY_REPORT.md](TEST_SUMMARY_REPORT.md)) |

## 1. Purpose

Confirm that a customer can log in, find products, manage a cart and complete a purchase, and that the
store behaves correctly for every type of account it supports. The result is a go/no-go recommendation
for release.

## 2. Scope

### In scope

| Area | Covered |
| --- | --- |
| Login | Valid / invalid / locked-out users, validation messages, session protection |
| Product list | Display, sorting (4 options), add/remove to cart |
| Product detail | Correct product shown, add to cart, back navigation |
| Cart | Contents, remove, continue shopping, persistence |
| Checkout | Information form validation, overview totals (8% tax), order completion |
| Menu | Reset App State, Logout |
| Non-functional (light) | Login response time, keyboard access to the purchase flow |

### Test accounts

| Account | Purpose |
| --- | --- |
| `standard_user` | Baseline — expected behaviour |
| `locked_out_user` | Access control |
| `problem_user`, `error_user` | Accounts with known faulty behaviour |
| `performance_glitch_user` | Slow responses |
| `visual_user` | Visual differences |

### Out of scope

- Payment processing, real orders, emails (the demo has no backend for these)
- The external "About" link (saucelabs.com)
- Load and security testing beyond session checks (covered in `/performance-testing` and `/security-learning`)
- Full WCAG audit (covered in `/accessibility-testing`)

## 3. Approach

| Technique | Used for |
| --- | --- |
| Requirement-based testing | One or more test cases per requirement; see [RTM.md](RTM.md) |
| Equivalence partitioning / boundary values | Login and checkout form validation (empty vs. filled fields) |
| Comparison testing across accounts | The same steps run with `standard_user` and each special account; any difference is a defect |
| Exploratory testing | 30-minute charters per module to find issues outside the scripted cases |
| Regression (automated) | Happy paths and validation are also covered by the Playwright suite in `/ui-automation-playwright` |

**Priorities:** P1 = core purchase flow and security, P2 = important features, P3 = secondary navigation.

**Defect severity**

| Severity | Definition |
| --- | --- |
| Critical | Blocks a core flow (login, checkout) with no workaround |
| High | Major feature broken or wrong data shown; workaround is hard |
| Medium | Feature partly broken; reasonable workaround exists |
| Low | Cosmetic or minor inconsistency |

## 4. Environments

| Item | Value |
| --- | --- |
| Application | https://www.saucedemo.com (public demo, production-like) |
| Primary browser | Chromium 160 on macOS 27.2, 1280×720 |
| Additional browsers | Firefox, WebKit and Pixel 7 viewport through the automated suite |
| Test data | Public demo accounts; customer "Jane Tester", postal code 10001 |
| Tools | Browser DevTools (console, network), Playwright for scripted walkthroughs, Markdown/CSV for artefacts |

## 5. Entry criteria

- Build deployed and reachable; all test accounts can log in (except `locked_out_user`, by design)
- Test cases reviewed and linked to requirements
- Smoke test passes: login, add to cart, checkout with `standard_user`

## 6. Exit criteria

- 100% of P1 test cases executed; ≥ 95% of all test cases executed
- No open **Critical** or **High** defects, unless the product owner accepts each one in writing
- All Medium defects triaged with a target release
- Test summary report delivered with a go/no-go recommendation

## 7. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Shared public demo site changes without notice | Medium | Medium | Record date and browser version for every result; re-run smoke before sign-off |
| Defects only appear for some accounts | High | High | Run P1 cases with every account, not only `standard_user` |
| Cart state is kept in the browser (localStorage) and leaks between tests | Medium | Low | Fresh browser profile per account; use Reset App State and verify the cart is empty |
| No written requirements | High | Medium | Requirements derived from `standard_user` behaviour and agreed in [RTM.md](RTM.md) |
| Single primary browser for manual runs | Medium | Medium | Cross-browser coverage through the automated suite |

## 8. Deliverables

| Deliverable | File |
| --- | --- |
| Test plan | this document |
| Test cases (40) | [TEST_CASES.csv](TEST_CASES.csv) · [preview](TEST_CASES_PREVIEW.md) |
| Bug reports | [BUG_REPORTS.md](BUG_REPORTS.md) |
| Traceability matrix | [RTM.md](RTM.md) |
| Test summary report | [TEST_SUMMARY_REPORT.md](TEST_SUMMARY_REPORT.md) |

## 9. Schedule

| Activity | Effort |
| --- | --- |
| Test design and review | 0.5 day |
| Execution (40 cases × 6 accounts where relevant) | 1 day |
| Exploratory sessions | 0.5 day |
| Defect reporting and retest | 0.5 day |
| Summary report and sign-off | 0.25 day |

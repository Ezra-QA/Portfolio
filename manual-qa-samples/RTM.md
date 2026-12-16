# Requirements Traceability Matrix — Swag Labs (saucedemo.com)

saucedemo has no published specification. The requirements below were derived from the behaviour of
`standard_user` and the on-screen messages, and would be confirmed with the product owner on a real project.

**Status key:** ✅ all linked tests pass · ❌ at least one linked test fails · Result date 2026-12-16

## Matrix

| Req ID | Requirement | Priority | Test cases | Passed / Total | Defects | Status |
| --- | --- | --- | --- | ---: | --- | --- |
| REQ-01 | Registered users can log in; invalid or locked-out users get a clear error | High | TC-001 – TC-006, TC-008 | 6 / 7 | BUG-008 | ❌ |
| REQ-02 | Internal pages cannot be opened without logging in | High | TC-007 | 1 / 1 | — | ✅ |
| REQ-03 | The product list shows 6 products, each with correct image, name, description and price | High | TC-009 – TC-011 | 1 / 3 | BUG-007, BUG-009 | ❌ |
| REQ-04 | Products can be sorted by name (A–Z, Z–A) and price (low–high, high–low) | Medium | TC-012 – TC-016 | 3 / 5 | BUG-005 | ❌ |
| REQ-05 | Selecting a product opens its own detail page, with a way back to the list | High | TC-020, TC-021, TC-023 | 2 / 3 | BUG-004 | ❌ |
| REQ-06 | Products can be added and removed from the list and detail pages; the cart badge shows the count | High | TC-017 – TC-019, TC-022 | 3 / 4 | BUG-003 | ❌ |
| REQ-07 | The cart lists selected products, allows removal and keeps its contents across navigation and reload | High | TC-024 – TC-027 | 4 / 4 | — | ✅ |
| REQ-08 | Checkout requires first name, last name and postal code, with an error for each missing field | High | TC-029 – TC-034 | 4 / 6 | BUG-002, BUG-006 | ❌ |
| REQ-09 | The overview shows items, item total, 8% tax and total; Cancel returns to products | High | TC-035, TC-036 | 2 / 2 | — | ✅ |
| REQ-10 | Finish places the order, shows a confirmation and empties the cart | High | TC-037, TC-038 | 1 / 2 | BUG-001 | ❌ |
| REQ-11 | The menu offers Reset App State (clears the cart) and Logout (ends the session) | Medium | TC-039, TC-040 | 1 / 2 | BUG-010 | ❌ |
| REQ-12 | The purchase flow can be completed with the keyboard only (WCAG 2.2 AA) | Medium | TC-028 | 0 / 1 | BUG-011 | ❌ |

## Coverage summary

| | |
| --- | ---: |
| Requirements | 12 |
| Requirements with ≥ 1 test case | 12 (100%) |
| Requirements fully passing | 3 (REQ-02, REQ-07, REQ-09) |
| Test cases linked | 40 / 40 |
| Defects linked to a requirement | 11 / 11 |

## Defect → requirement → test case

| Defect | Severity | Requirement | Test case |
| --- | --- | --- | --- |
| BUG-001 | Critical | REQ-10 | TC-038 |
| BUG-002 | Critical | REQ-08 | TC-032 |
| BUG-003 | High | REQ-06 | TC-019 |
| BUG-004 | High | REQ-05 | TC-021 |
| BUG-005 | Medium | REQ-04 | TC-015, TC-016 |
| BUG-006 | High | REQ-08 | TC-033 |
| BUG-007 | Medium | REQ-03 | TC-010 |
| BUG-008 | Medium | REQ-01 | TC-008 |
| BUG-009 | Medium | REQ-03 | TC-011 |
| BUG-010 | Low | REQ-11 | TC-039 |
| BUG-011 | High | REQ-12 | TC-028 |

## Gaps and follow-ups

- REQ-12 has one test case. The full keyboard and screen reader coverage is in `/accessibility-testing`.
- No requirement covers the external "About" link or browser back/forward behaviour beyond logout.
- REQ-01 TC-008 assumes a 3 s login target. Confirm the real performance requirement with the product owner.

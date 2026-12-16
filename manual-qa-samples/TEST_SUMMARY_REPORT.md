# Test Summary Report — Swag Labs (saucedemo.com)

| | |
| --- | --- |
| **Test cycle** | Release candidate — functional regression |
| **Execution date** | 2026-12-16 |
| **Prepared by** | &lt;Your Name&gt;, QA Engineer |
| **Environment** | https://www.saucedemo.com · Chromium 160 · macOS 27.2 · 1280×720 |
| **References** | [Test plan](TEST_PLAN.md) · [Test cases](TEST_CASES.csv) · [Bug reports](BUG_REPORTS.md) · [RTM](RTM.md) |

## 1. Recommendation

### 🔴 NO-GO

The core purchase flow (login → cart → checkout) works for `standard_user`. But **2 Critical and 4
High defects are open**, which breaks the exit criteria (no open Critical/High). For `problem_user` and
`error_user`, checkout cannot be completed, products cannot be added, and the wrong product pages open.

**Conditions for GO:** fix and retest BUG-001 to BUG-004, BUG-006 and BUG-011, or get written product-owner
acceptance for each, then re-run the P1 smoke set.

> On saucedemo itself, the special accounts are faulty on purpose. This report treats them as real user
> groups to show how the decision would be made on a real project.

## 2. Execution summary

| Metric | Value |
| --- | ---: |
| Test cases planned | 40 |
| Executed | 40 (100%) |
| ✅ Passed | 28 (70%) |
| ❌ Failed | 12 (30%) |
| ⛔ Blocked / not run | 0 |
| Defects raised | 11 |

### By priority

| Priority | Total | Passed | Failed | Pass rate |
| --- | ---: | ---: | ---: | ---: |
| P1 | 21 | 16 | 5 | 76% |
| P2 | 12 | 7 | 5 | 58% |
| P3 | 7 | 5 | 2 | 71% |

### By module

| Module | Total | Passed | Failed |
| --- | ---: | ---: | ---: |
| Login | 8 | 7 | 1 |
| Product list | 11 | 6 | 5 |
| Product detail | 4 | 3 | 1 |
| Cart | 5 | 4 | 1 |
| Checkout: information | 6 | 4 | 2 |
| Checkout: overview | 2 | 2 | 0 |
| Checkout: complete | 2 | 1 | 1 |
| Menu | 2 | 1 | 1 |

### By account

| Account | Result |
| --- | --- |
| `standard_user` | ✅ All functional scenarios pass. One accessibility failure (BUG-011) and one minor UI defect (BUG-010) |
| `locked_out_user` | ✅ Correctly blocked |
| `problem_user` | ❌ Checkout blocked, broken images, wrong product pages, sorting and cart buttons broken |
| `error_user` | ❌ Order cannot be completed, sorting alert, cart buttons broken, last name cannot be entered |
| `performance_glitch_user` | ⚠️ Works, but login takes ~5 s |
| `visual_user` | ⚠️ Wrong prices and layout issues |

## 3. Coverage

All 12 requirements have at least one test case; see [RTM.md](RTM.md). Requirements with failures:
REQ-01, REQ-03, REQ-04, REQ-05, REQ-06, REQ-08, REQ-10, REQ-11, REQ-12.

Happy paths, validation and sorting for `standard_user` are also covered by the automated suite
(`/ui-automation-playwright`, 85/85 passing on Chromium, Firefox, WebKit and mobile).

## 4. Defect summary

| Severity | Open |
| --- | ---: |
| 🔴 Critical | 2 |
| 🟠 High | 4 |
| 🟡 Medium | 4 |
| ⚪ Low | 1 |
| **Total** | **11** |

| ID | Severity | Title | Account | Test case |
| --- | --- | --- | --- | --- |
| [BUG-001](BUG_REPORTS.md#bug-001--checkout-finish-does-nothing--order-cannot-be-completed-error_user) | Critical | "Finish" does nothing; order cannot be completed | error_user | TC-038 |
| [BUG-002](BUG_REPORTS.md#bug-002--checkout-typing-in-last-name-overwrites-first-name-problem_user) | Critical | Typing in Last Name overwrites First Name; checkout blocked | problem_user | TC-032 |
| [BUG-003](BUG_REPORTS.md#bug-003--products-add-to-cart-and-remove-do-nothing-for-some-products-problem_user-error_user) | High | Add to cart / Remove do nothing for some products | problem_user, error_user | TC-019 |
| [BUG-004](BUG_REPORTS.md#bug-004--products-product-links-open-the-wrong-product-or-item-not-found-problem_user) | High | Product links open the wrong product or "ITEM NOT FOUND" | problem_user | TC-021 |
| BUG-006 | High | Last Name cannot be typed, yet checkout continues without it (validation bypassed) | error_user | TC-033 |
| BUG-011 | High | Cart icon cannot be reached or opened with the keyboard (WCAG 2.1.1); see accessibility audit A-1 | all | TC-028 |
| [BUG-005](BUG_REPORTS.md#bug-005--products-sorting-does-not-work-error_user-gets-a-sorting-is-broken-alert) | Medium | Sorting does not work; error_user gets a "Sorting is broken!" alert | problem_user, error_user | TC-015, TC-016 |
| BUG-007 | Medium | All product images show the same placeholder image | problem_user | TC-010 |
| BUG-008 | Medium | Login takes ~5.1 s (standard_user ~0.1 s) | performance_glitch_user | TC-008 |
| BUG-009 | Medium | Prices change randomly on each login; Backpack shows the wrong image; cart icon and two product titles misaligned | visual_user | TC-011 |
| BUG-010 | Low | After Reset App State, product buttons still show "Remove" until the page is reloaded | standard_user | TC-039 |

Full reproduction steps are given for BUG-001 to BUG-005. The others are logged in summary form for this sample.

**Not yet checked:** whether `visual_user`'s random prices carry through to the cart and checkout totals (BUG-009).

## 5. Risks for release

- **Revenue:** for affected users, two separate defects (BUG-001, BUG-002) prevent any order.
- **Wrong purchases:** BUG-004 shows a different product from the one clicked; BUG-009 shows wrong prices.
- **Data quality:** BUG-006 lets orders through without a last name.
- **Accessibility and legal exposure:** BUG-011 makes checkout impossible for keyboard-only users.

## 6. Notes on execution

- Each case was executed in Chromium, driven step by step with Playwright scripts, with results checked
  against screenshots and the browser console. For `problem_user` and `error_user`, every step was repeated
  with `standard_user` to confirm the expected behaviour.
- [BUG_REPORTS.md](BUG_REPORTS.md) uses evidence placeholders; attach screenshots and recordings there when
  re-running the steps by hand.
- Cross-browser runs were not repeated manually; the automated suite covers Firefox, WebKit and mobile for
  `standard_user`.

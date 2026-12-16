# Bug Reports — Swag Labs (saucedemo.com)

Five example reports in a crowd-testing format. Every issue was reproduced on 2026-12-16 using the test
accounts listed on the saucedemo login page.

> **Context:** saucedemo's `problem_user` and `error_user` accounts are deliberately faulty, to give testers
> real defects to find. They are reported here as if each account were a separate build or user group.

**Common environment**

| | |
| --- | --- |
| URL | https://www.saucedemo.com |
| Browser | Chromium 160.0.8195.19 |
| OS | macOS 27.2.1 |
| Screen | 1280×720 desktop |
| Password | `secret_sauce` (all accounts) |

Full defect list: [TEST_SUMMARY_REPORT.md](TEST_SUMMARY_REPORT.md#4-defect-summary).

---

## BUG-001 · [Checkout] "Finish" does nothing — order cannot be completed (error_user)

| Field | Value |
| --- | --- |
| **Severity** | Critical |
| **Reproducibility** | 5/5 |
| **Account** | `error_user` |
| **Test case** | TC-038 |

**Preconditions:** Logged in as `error_user` with Sauce Labs Backpack in the cart.

**Steps to reproduce**

1. Open the cart and click **Checkout**.
2. Enter First Name "Jane" and Postal Code "10001", then click **Continue**.
3. On **Checkout: Overview**, click **Finish**.

**Expected result:** The "Thank you for your order!" page opens and the cart is emptied.

**Actual result:** Nothing visible happens. The user stays on Checkout: Overview with the item still in the
cart. The browser console shows an uncaught error: `TypeError: … is not a function`.

**Impact:** Users cannot place an order and get no error message.

**Evidence**

- 📎 `[screenshot: overview page after clicking Finish]`
- 📎 `[screen recording: steps 1–3]`
- 📎 `[console log showing the TypeError]`

---

## BUG-002 · [Checkout] Typing in "Last Name" overwrites "First Name" (problem_user)

| Field | Value |
| --- | --- |
| **Severity** | Critical |
| **Reproducibility** | 5/5 |
| **Account** | `problem_user` |
| **Test case** | TC-032 |

**Preconditions:** Logged in as `problem_user` with any item in the cart; on **Checkout: Your Information**.

**Steps to reproduce**

1. Type "Jane" in **First Name**.
2. Click **Last Name** and type "Tester".
3. Type "10001" in **Postal Code** and click **Continue**.

**Expected result:** The fields show Jane / Tester / 10001 and the Overview page opens.

**Actual result:** Each character typed in Last Name replaces the content of First Name. First Name ends up
as "r" (the last character typed) and Last Name stays empty. Continue shows "Error: Last Name is required".
The user cannot get past this step.

**Impact:** Checkout is blocked for affected users.

**Evidence**

- 📎 `[screenshot: First Name = "r", Last Name empty, error shown]`
- 📎 `[screen recording: typing in Last Name]`

---

## BUG-003 · [Products] "Add to cart" and "Remove" do nothing for some products (problem_user, error_user)

| Field | Value |
| --- | --- |
| **Severity** | High |
| **Reproducibility** | 5/5 for both accounts |
| **Accounts** | `problem_user`, `error_user` |
| **Test case** | TC-019 |

**Preconditions:** Logged in as `problem_user` (repeat with `error_user`) with an empty cart, on Products.

**Steps to reproduce**

1. Click **Add to cart** on each of the 6 products, top to bottom.
2. Click **Remove** on Sauce Labs Backpack, then on Sauce Labs Bike Light.

**Expected result:** All 6 products are added (badge shows 6) and both removals work (badge shows 4).

**Actual result**

| Product | Add to cart | Remove |
| --- | --- | --- |
| Sauce Labs Backpack | ✅ works | ❌ nothing happens |
| Sauce Labs Bike Light | ✅ works | ❌ nothing happens |
| Sauce Labs Bolt T-Shirt | ❌ nothing happens | — |
| Sauce Labs Fleece Jacket | ❌ nothing happens | — |
| Sauce Labs Onesie | ✅ works | — |
| Test.allTheThings() T-Shirt (Red) | ❌ nothing happens | — |

The badge stops at 3. No error message is shown.

**Impact:** Users cannot buy half the catalogue and cannot remove some items once added.

**Evidence**

- 📎 `[screenshot: product list with badge = 3 after clicking all 6 buttons]`
- 📎 `[screen recording: clicking each button]`

---

## BUG-004 · [Products] Product links open the wrong product or "ITEM NOT FOUND" (problem_user)

| Field | Value |
| --- | --- |
| **Severity** | High |
| **Reproducibility** | 5/5 |
| **Account** | `problem_user` |
| **Test case** | TC-021 |

**Preconditions:** Logged in as `problem_user`, on Products.

**Steps to reproduce**

1. Click the title **Sauce Labs Backpack**. Note which product opens.
2. Click **Back to products** and repeat for every product.

**Expected result:** Each title opens its own detail page.

**Actual result:** Every link opens the next product in the catalogue (the link id is off by one):

| Clicked | Opened |
| --- | --- |
| Sauce Labs Backpack | Sauce Labs Fleece Jacket (`id=5`) |
| Sauce Labs Bike Light | Sauce Labs Bolt T-Shirt (`id=1`) |
| Sauce Labs Bolt T-Shirt | Sauce Labs Onesie (`id=2`) |
| Sauce Labs Fleece Jacket | **ITEM NOT FOUND** (`id=6`) |
| Sauce Labs Onesie | Test.allTheThings() T-Shirt (Red) (`id=3`) |
| Test.allTheThings() T-Shirt (Red) | Sauce Labs Backpack (`id=4`) |

**Impact:** Users see the wrong product details and may add the wrong item to the cart. One product has no
reachable detail page.

**Evidence**

- 📎 `[screenshot: clicked "Sauce Labs Backpack", Fleece Jacket page shown]`
- 📎 `[screenshot: "ITEM NOT FOUND" page]`

---

## BUG-005 · [Products] Sorting does not work; error_user gets a "Sorting is broken!" alert

| Field | Value |
| --- | --- |
| **Severity** | Medium |
| **Reproducibility** | 5/5 for both accounts |
| **Accounts** | `problem_user`, `error_user` |
| **Test cases** | TC-015, TC-016 |

**Preconditions:** Logged in, on Products (default sort "Name (A to Z)").

**Steps to reproduce**

1. In the sort dropdown, select **Name (Z to A)**.
2. Select **Price (low to high)**.

**Expected result:** The list is re-ordered each time and the dropdown shows the selected option.

**Actual result**

- **problem_user:** The list does not change, and the dropdown goes back to "Name (A to Z)". No message.
- **error_user:** A browser alert says *"Sorting is broken! This error has been reported to Backtrace."*
  After closing it, the list does not change and the dropdown goes back to "Name (A to Z)".

Prices after "Price (low to high)": $29.99, $9.99, $15.99, $49.99, $7.99, $15.99 (unchanged).

**Impact:** Users cannot sort products. A workaround exists (scroll the whole list of 6 items).

**Evidence**

- 📎 `[screenshot: error_user alert "Sorting is broken!"]`
- 📎 `[screenshot: problem_user list unchanged after "Price (low to high)"]`

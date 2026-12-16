# Test Cases — Preview (10 of 40)

The full set is in [TEST_CASES.csv](TEST_CASES.csv). Selected cases cover each module and include passing and failing results.

| ID | Module | Title | Priority | Type | Result |
| --- | --- | --- | --- | --- | --- |
| [TC-001](#tc-001) | Login | Valid login with standard_user | P1 | Functional | ✅ Pass |
| [TC-002](#tc-002) | Login | Locked-out user cannot log in | P1 | Negative | ✅ Pass |
| [TC-007](#tc-007) | Login | Internal pages are blocked when logged out | P1 | Security | ✅ Pass |
| [TC-017](#tc-017) | Inventory | Add a product to the cart from the list | P1 | Functional | ✅ Pass |
| [TC-019](#tc-019) | Inventory | Add and remove every product (problem_user, error_user) | P1 | Functional | ❌ Fail (BUG-003) |
| [TC-024](#tc-024) | Cart | Cart lists the added products | P1 | Functional | ✅ Pass |
| [TC-029](#tc-029) | Checkout: information | Missing first name is rejected | P1 | Negative | ✅ Pass |
| [TC-032](#tc-032) | Checkout: information | Customer details can be entered (problem_user) | P1 | Functional | ❌ Fail (BUG-002) |
| [TC-035](#tc-035) | Checkout: overview | Overview totals are correct | P1 | Functional | ✅ Pass |
| [TC-038](#tc-038) | Checkout: complete | Finish completes the order (error_user) | P1 | Functional | ❌ Fail (BUG-001) |

## TC-001

**Valid login with standard_user**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Login | P1 | Functional | REQ-01 |

**Preconditions:** On login page, logged out

**Steps**

1. Enter username "standard_user"
2. Enter password "secret_sauce"
3. Click Login

**Expected result:** Products page (/inventory.html) is shown with 6 products

**Result:** ✅ Pass

## TC-002

**Locked-out user cannot log in**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Login | P1 | Negative | REQ-01 |

**Preconditions:** On login page, logged out

**Steps**

1. Enter "locked_out_user" / "secret_sauce"
2. Click Login

**Expected result:** Error "Epic sadface: Sorry, this user has been locked out." User stays on login page

**Result:** ✅ Pass

## TC-007

**Internal pages are blocked when logged out**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Login | P1 | Security | REQ-02 |

**Preconditions:** Logged out (no session cookie)

**Steps**

1. Open /inventory.html directly
2. Open /checkout-step-two.html directly

**Expected result:** Login page is shown with "You can only access '<page>' when you are logged in."

**Result:** ✅ Pass

## TC-017

**Add a product to the cart from the list**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Inventory | P1 | Functional | REQ-06 |

**Preconditions:** Logged in as standard_user

**Steps**

1. Click "Add to cart" on Sauce Labs Backpack

**Expected result:** Button changes to "Remove"; cart badge shows 1

**Result:** ✅ Pass

## TC-019

**Add and remove every product (problem_user, error_user)**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Inventory | P1 | Functional | REQ-06 |

**Preconditions:** Logged in as problem_user (repeat with error_user)

**Steps**

1. Click "Add to cart" on all 6 products
2. Click "Remove" on Backpack and Bike Light

**Expected result:** All 6 are added (badge 6); both removals work

**Result:** ❌ Fail — see [BUG-003](BUG_REPORTS.md)

## TC-024

**Cart lists the added products**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Cart | P1 | Functional | REQ-07 |

**Preconditions:** Logged in as standard_user; Backpack and Bike Light added

**Steps**

1. Click the cart icon

**Expected result:** Cart shows both products with quantity 1 and correct prices

**Result:** ✅ Pass

## TC-029

**Missing first name is rejected**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Checkout: information | P1 | Negative | REQ-08 |

**Preconditions:** Logged in as standard_user; on checkout information page

**Steps**

1. Fill last name and postal code only
2. Click Continue

**Expected result:** Error "Error: First Name is required"; user stays on the page

**Result:** ✅ Pass

## TC-032

**Customer details can be entered (problem_user)**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Checkout: information | P1 | Functional | REQ-08 |

**Preconditions:** Logged in as problem_user; on checkout information page

**Steps**

1. Type "Jane" in First Name
2. Type "Tester" in Last Name
3. Type "10001" in Postal Code
4. Click Continue

**Expected result:** Fields show Jane / Tester / 10001; overview page opens

**Result:** ❌ Fail — see [BUG-002](BUG_REPORTS.md)

## TC-035

**Overview totals are correct**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Checkout: overview | P1 | Functional | REQ-09 |

**Preconditions:** Logged in as standard_user; Backpack ($29.99) and Bike Light ($9.99) in cart

**Steps**

1. Complete checkout information
2. Review totals

**Expected result:** Item total $39.98; Tax $3.20 (8%); Total $43.18

**Result:** ✅ Pass

## TC-038

**Finish completes the order (error_user)**

| Module | Priority | Type | Requirement |
| --- | --- | --- | --- |
| Checkout: complete | P1 | Functional | REQ-10 |

**Preconditions:** Logged in as error_user; on overview page

**Steps**

1. Click Finish

**Expected result:** "Thank you for your order!" is shown

**Result:** ❌ Fail — see [BUG-001](BUG_REPORTS.md)

# Manual Accessibility Checklist

|              |                                                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sites**    | https://www.saucedemo.com · https://the-internet.herokuapp.com                                                                                                                                                                        |
| **Date**     | 2026-12-16                                                                                                                                                                                                                            |
| **Browser**  | Chromium (Playwright 1.66), desktop 1280×720                                                                                                                                                                                          |
| **Standard** | WCAG 2.2 Level AA                                                                                                                                                                                                                     |
| **Method**   | Checks with an ID (e.g. KB-1) are scripted in [`tests/keyboard-zoom.spec.ts`](tests/keyboard-zoom.spec.ts) and re-run in CI. Checks without an ID were observed during an exploratory keyboard session and confirmed with screenshots |

**Result key:** ✅ Pass · ❌ Fail · ⚠️ Partial · ⬜ Not tested

> **Limitation:** "Screen reader labels" were checked through the browser accessibility tree, which holds the
> names and roles a screen reader announces. A full walkthrough with a real screen reader (VoiceOver, NVDA)
> has **not** been done yet and is marked ⬜ below.

## saucedemo.com

### Keyboard navigation

| #   | Check                                                | Result | Notes                                                                                                   | Finding |
| --- | ---------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------- | ------- |
| 1   | Log in with the keyboard only (KB-1)                 | ✅     | Tab → type → Tab → type → Enter works                                                                   |         |
| 2   | "Add to cart" works with Enter (KB-2)                | ✅     | Badge updates to 1                                                                                      |         |
| 3   | Cart can be reached with Tab and opened (KB-3)       | ❌     | Cart icon is `<a role="button">` with no `href` or `tabindex`. Tab skips it; Enter and Space do nothing | A-1     |
| 4   | Complete a checkout with the keyboard only           | ❌     | Blocked: the cart is the only route to checkout                                                         | A-1     |
| 5   | Burger menu opens with Enter and focus moves into it | ✅     | Focus lands on "All Items"                                                                              |         |
| 6   | No keyboard trap                                     | ✅     | Focus never gets stuck                                                                                  |         |

### Focus order and visibility

| #   | Check                                                              | Result | Notes                                                                                                                   | Finding |
| --- | ------------------------------------------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------- | ------- |
| 7   | Login focus order matches visual order (FO-1)                      | ✅     | Username → Password → Login                                                                                             |         |
| 8   | Product list focus order is logical                                | ⚠️     | Order is correct, but each product has two links (image and title) to the same page, adding 6 extra tab stops           | A-9     |
| 9   | Focus indicator visible on all controls (FO-2)                     | ❌     | No outline, border or shadow change on inputs, buttons or links. Screenshots with and without focus are pixel-identical | A-3     |
| 10  | Escape closes the menu and focus returns to the menu button (FO-3) | ❌     | Focus briefly returns, then drops to `<body>` after the close animation                                                 | A-5     |
| 11  | While the menu is open, Tab stays inside it                        | ❌     | Tab moves past "Close Menu" into the page behind the overlay                                                            | A-5     |

### Screen reader labels (accessibility tree)

| #   | Check                                     | Result | Notes                                                                         | Finding |
| --- | ----------------------------------------- | ------ | ----------------------------------------------------------------------------- | ------- |
| 12  | Login fields and button have names (SR-1) | ✅     | "Username", "Password", "Login"                                               |         |
| 13  | Sort dropdown has a name (SR-1)           | ✅     | "Sort products"                                                               |         |
| 14  | Icon buttons have names                   | ✅     | "Open Menu", "Cart, empty"                                                    |         |
| 15  | Product images have alt text              | ✅     | Alt text is the product name                                                  |         |
| 16  | Errors are announced (SR-2)               | ✅     | Error container has `role="alert"`                                            |         |
| 17  | A visible label stays shown while typing  | ❌     | Fields use placeholder text as the only visible label; it disappears on input | A-7     |
| 18  | One `<h1>` per page; content in landmarks | ❌     | No `<h1>` on any page; login page content sits outside landmarks (axe)        | A-8     |
| 19  | Full walkthrough with VoiceOver / NVDA    | ⬜     | Not yet done                                                                  |         |

### Colour contrast

| #   | Check                                                 | Result | Notes                                                  | Finding |
| --- | ----------------------------------------------------- | ------ | ------------------------------------------------------ | ------- |
| 20  | Text contrast ≥ 4.5:1 (axe `color-contrast`, 5 pages) | ✅     | No violations                                          |         |
| 21  | Placeholder text ≥ 4.5:1 (CC-2)                       | ✅     | 4.64:1, a narrow pass. axe does not check placeholders |         |
| 22  | Input boundaries ≥ 3:1 (CC-1)                         | ❌     | `#ededed` on white = **1.17:1**                        | A-6     |
| 23  | Focus indicator ≥ 3:1                                 | ❌     | No indicator to measure                                | A-3     |

### Zoom to 200%

| #   | Check                                                                      | Result | Notes        | Finding |
| --- | -------------------------------------------------------------------------- | ------ | ------------ | ------- |
| 24  | 200% zoom (640 px viewport): no horizontal scroll, controls visible (ZM-1) | ✅     |              |         |
| 25  | Reflow at 320 px / 400% (ZM-2)                                             | ✅     |              |         |
| 26  | Browser text-only zoom to 200%                                             | ⬜     | Not yet done |         |

## the-internet.herokuapp.com

### Keyboard navigation

| #   | Check                                                             | Result | Notes | Finding |
| --- | ----------------------------------------------------------------- | ------ | ----- | ------- |
| 27  | Log in with the keyboard only (KB-4)                              | ✅     |       |         |
| 28  | Checkboxes toggle with Space; dropdown changes by keyboard (KB-5) | ✅     |       |         |
| 29  | Dynamic controls buttons work with Enter                          | ✅     |       |         |

### Focus order and visibility

| #   | Check                                          | Result | Notes                                                 | Finding |
| --- | ---------------------------------------------- | ------ | ----------------------------------------------------- | ------- |
| 30  | "Skip to content" is the first tab stop (FO-4) | ✅     |                                                       |         |
| 31  | Focus indicator visible (FO-4)                 | ✅     | 2–3 px solid outline                                  |         |
| 32  | Focus is kept after "Enable" / "Remove" (FO-5) | ❌     | The button is re-rendered and focus drops to `<body>` | A-4     |

### Screen reader labels (accessibility tree)

| #   | Check                                              | Result | Notes                                                                         | Finding |
| --- | -------------------------------------------------- | ------ | ----------------------------------------------------------------------------- | ------- |
| 33  | Login fields have names (SR-4)                     | ✅     | Proper `<label for>`                                                          |         |
| 34  | Checkboxes have names (SR-3)                       | ❌     | Text sits next to the input without a `<label>`; announced as just "checkbox" | A-2     |
| 35  | Dropdown has a name                                | ❌     | Announced as just "combobox" (axe `select-name`)                              | A-2     |
| 36  | Number input and dynamic text input have names     | ❌     | axe `label`                                                                   | A-2     |
| 37  | Status message "It's enabled!" is announced (SR-5) | ❌     | Not in a live region                                                          | A-4     |
| 38  | Full walkthrough with VoiceOver / NVDA             | ⬜     | Not yet done                                                                  |         |

### Colour contrast and zoom

| #   | Check                                                        | Result | Notes                                            | Finding |
| --- | ------------------------------------------------------------ | ------ | ------------------------------------------------ | ------- |
| 39  | Text contrast ≥ 4.5:1 (axe, 5 pages)                         | ✅     | No violations                                    |         |
| 40  | 200% zoom (640 px): login page fits, controls visible (ZM-3) | ✅     |                                                  |         |
| 41  | Reflow at 320 px (dynamic controls)                          | ✅     | Checked during exploratory testing; not scripted |         |

## Totals

| Site          | ✅ Pass | ❌ Fail | ⚠️ Partial | ⬜ Not tested |
| ------------- | ------: | ------: | ---------: | ------------: |
| saucedemo.com |      14 |       9 |          1 |             2 |
| the-internet  |       9 |       5 |          0 |             1 |
| **Total**     |  **23** |  **14** |      **1** |         **3** |

Findings are described, with fixes, in [AUDIT_REPORT.md](AUDIT_REPORT.md).

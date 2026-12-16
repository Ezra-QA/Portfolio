# Accessibility Audit Report

**Sites:** saucedemo.com · the-internet.herokuapp.com
**Standard:** WCAG 2.2 Level AA
**Audit date:** 2026-12-16
**Prepared by:** &lt;Your Name&gt;, QA Engineer

> **Sample report.** Both sites are public demo applications used for test practice. This audit was not
> commissioned by their owners and is published only to show the format and depth of a client deliverable.

---

## 1. Executive summary

Neither site meets WCAG 2.2 Level AA.

The most urgent problem is on **saucedemo.com**: **keyboard-only users cannot reach the shopping cart**, so
they cannot complete a purchase. That is a full blocker for anyone who cannot use a mouse, including many
screen reader users. The site also has **no visible keyboard focus indicator** anywhere, so sighted keyboard
users cannot tell where they are on the page.

On **the-internet.herokuapp.com**, the main problem is **form controls without labels**. Checkboxes, the
dropdown and two inputs are announced to screen reader users as just "checkbox" or "combobox", with no
indication of what they are for.

Most issues are quick to fix: many need only a few lines of HTML or CSS. Fixing the **four Priority 1 items
(about 2–3 developer days in total)** would remove every blocker found.

### Severity counts

| Severity    | Findings | Meaning                                                                  |
| ----------- | -------: | ------------------------------------------------------------------------ |
| 🔴 Critical |        2 | Blocks a task for some users. Fix before release                         |
| 🟠 Serious  |        2 | Major difficulty or confusion. Fix in the next sprint                    |
| 🟡 Moderate |        4 | Some difficulty or WCAG failure with a workaround. Plan into the roadmap |
| ⚪ Minor    |        1 | Annoyance or best practice. Fix when touching the code                   |
| **Total**   |    **9** |                                                                          |

| Site                       | Critical | Serious | Moderate | Minor |
| -------------------------- | -------: | ------: | -------: | ----: |
| saucedemo.com              |        1 |       1 |        4 |     1 |
| the-internet.herokuapp.com |        1 |       1 |        1 |     0 |

_Finding A-8 affects both sites and is counted once per site above._

### What works well

- saucedemo: icon buttons and images have good text alternatives, errors are announced with `role="alert"`,
  text contrast passes, and the layout reflows well down to 320 px.
- the-internet: a "Skip to content" link, a clear focus outline, and properly labelled login fields.

---

## 2. Scope and method

|                 |                                                                                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pages**       | saucedemo: login, product list, product detail, cart, checkout information · the-internet: login, checkboxes, dropdown, dynamic controls, number input                                               |
| **Automated**   | axe-core 4.14 through Playwright on all 10 pages (WCAG 2.0/2.1/2.2 A & AA rules plus best practices)                                                                                                 |
| **Manual**      | Keyboard-only navigation, focus order and visibility, accessible names (accessibility tree), colour contrast, 200% zoom and 320 px reflow. 41 checks, see [MANUAL_CHECKLIST.md](MANUAL_CHECKLIST.md) |
| **Environment** | Chromium (Playwright 1.66), macOS, 1280×720                                                                                                                                                          |
| **Not covered** | Real screen reader walkthrough (VoiceOver/NVDA), mobile screen readers, browser text-only zoom, pages outside the list above                                                                         |

The automated results are in [sample-output/axe-report.md](sample-output/axe-report.md). Every manual
finding below has a repeatable check in `tests/keyboard-zoom.spec.ts`, so a fix can be verified in seconds.

---

## 3. Findings (by priority)

### 🔴 A-1 · Cart cannot be used with the keyboard — saucedemo

|                     |                                                                          |
| ------------------- | ------------------------------------------------------------------------ |
| **WCAG**            | 2.1.1 Keyboard (A), 4.1.2 Name, Role, Value (A)                          |
| **Pages**           | Every page with the header                                               |
| **Who is affected** | Keyboard-only users, screen reader users, switch and voice-control users |
| **Found by**        | Manual (axe does not detect this)                                        |

**Problem.** The cart icon is `<a class="shopping_cart_link" role="button" aria-label="Cart, empty">` with no
`href` and no `tabindex`. It is not in the tab order, and Enter and Space do nothing. Because the cart is the
only way into checkout, **keyboard users cannot buy anything**.

**Fix.** Make it a real link:

```html
<a href="/cart.html" class="shopping_cart_link" aria-label="Cart, 1 item">…</a>
```

Remove `role="button"`, because it navigates. **Effort:** small (< 0.5 day).

---

### 🔴 A-2 · Form controls have no accessible name — the-internet

|                     |                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| **WCAG**            | 4.1.2 Name, Role, Value (A), 1.3.1 Info and Relationships (A), 3.3.2 Labels or Instructions (A) |
| **Pages**           | Checkboxes (2 controls), Dropdown (1), Dynamic controls (2), Number input (1)                   |
| **Who is affected** | Screen reader and voice-control users                                                           |
| **Found by**        | axe (`label`, `select-name`, critical) and accessibility tree check                             |

**Problem.** Screen readers announce "checkbox" or "combobox" with no purpose. Voice-control users cannot
say "click checkbox 1" because the control has no name.

**Fix.**

```html
<label><input type="checkbox" /> checkbox 1</label>

<label for="dropdown">Choose an option</label>
<select id="dropdown">
  …
</select>
```

**Effort:** small (< 0.5 day for all six controls).

---

### 🟠 A-3 · No visible keyboard focus — saucedemo

|                     |                                                                    |
| ------------------- | ------------------------------------------------------------------ |
| **WCAG**            | 2.4.7 Focus Visible (AA), 1.4.11 Non-text Contrast (AA)            |
| **Pages**           | All pages; inputs, buttons, links and menu items                   |
| **Who is affected** | Sighted keyboard users, people with motor or attention impairments |
| **Found by**        | Manual (screenshots with and without focus are pixel-identical)    |

**Problem.** The styles remove the outline (`outline: none`) and put nothing in its place, so the user cannot
see which element has focus.

**Fix.** Add a global, high-contrast focus style:

```css
:focus-visible {
  outline: 3px solid #132322;
  outline-offset: 2px;
}
```

Check that it reaches 3:1 against every background it appears on. **Effort:** small (< 0.5 day).

---

### 🟠 A-4 · Dynamic controls lose focus and do not announce changes — the-internet

|                     |                                                   |
| ------------------- | ------------------------------------------------- |
| **WCAG**            | 2.4.3 Focus Order (A), 4.1.3 Status Messages (AA) |
| **Pages**           | Dynamic controls                                  |
| **Who is affected** | Keyboard and screen reader users                  |
| **Found by**        | Manual                                            |

**Problem.** After pressing "Enable" or "Remove", the button is replaced and focus falls back to the top of the
page (`<body>`). The result ("It's enabled!") is not in a live region, so screen reader users are not told
anything happened.

**Fix.** Keep the same button element and change its text, or move focus to the new button after re-rendering.
Put the message in a live region:

```html
<p id="message" role="status">It's enabled!</p>
```

**Effort:** small (0.5 day).

---

### 🟡 A-5 · Menu focus management — saucedemo

|                     |                                  |
| ------------------- | -------------------------------- |
| **WCAG**            | 2.4.3 Focus Order (A)            |
| **Who is affected** | Keyboard and screen reader users |

**Problem.** When the menu is closed with Escape, focus briefly returns to the menu button, then drops to
`<body>` when the close animation ends. While the menu is open, Tab moves into the page content behind the overlay.

**Fix.** Return focus to the menu button after the close animation ends. While the menu is open, keep focus
inside it (or make the rest of the page `inert`). **Effort:** medium (0.5–1 day).

---

### 🟡 A-6 · Input borders are almost invisible — saucedemo

|           |                               |
| --------- | ----------------------------- |
| **WCAG**  | 1.4.11 Non-text Contrast (AA) |
| **Pages** | Login, checkout information   |

**Problem.** The only visual boundary of each text field is a bottom border in `#ededed`: **1.17:1** against
white. It needs 3:1. Users with low vision may not find the fields.

**Fix.** Darken the border to at least `#949494` (3.03:1), or use the existing `#484c55` (8.6:1). **Effort:** small.

---

### 🟡 A-7 · Placeholder used as the only visible label — saucedemo

|           |                                  |
| --------- | -------------------------------- |
| **WCAG**  | 3.3.2 Labels or Instructions (A) |
| **Pages** | Login, checkout information      |

**Problem.** "Username", "First Name" and similar text are placeholders, which disappear as soon as the user
types. Users with memory or cognitive impairments lose the prompt. The placeholder contrast (4.64:1) also only
just passes.

**Fix.** Add visible `<label>` elements above each field. Keep the placeholder only for format hints. **Effort:** small.

---

### 🟡 A-8 · Missing page structure — both sites

|           |                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------- |
| **WCAG**  | 1.3.1 Info and Relationships (A), axe best practice (`page-has-heading-one`, `region`, `heading-order`) |
| **Pages** | All 10 pages                                                                                            |

**Problem.** No page has an `<h1>`. The page titles ("Products", "Checkout: Your Information") are styled
`<span>`/`<div>` elements, and some content sits outside landmarks. Screen reader users who jump by heading or
landmark have nothing to jump to.

**Fix.** Mark the page title as `<h1>`, keep heading levels in order, and wrap content in `<header>`,
`<main>` and `<footer>`. **Effort:** small to medium.

---

### ⚪ A-9 · Duplicate links per product — saucedemo

|          |                                               |
| -------- | --------------------------------------------- |
| **WCAG** | Best practice (related to 2.4.4 Link Purpose) |

**Problem.** Each product has an image link and a title link to the same page, so keyboard users press Tab
twice per product and screen reader users hear each product twice.

**Fix.** Make it one link around the image and title, or remove the image link from the tab order
(`tabindex="-1"`, `aria-hidden="true"`). **Effort:** small.

---

## 4. Prioritised fix plan

| Priority         | Finding                          | Site         | Effort | Why this order                        |
| ---------------- | -------------------------------- | ------------ | ------ | ------------------------------------- |
| **P1 — now**     | A-1 Cart not keyboard accessible | saucedemo    | S      | Blocks purchase                       |
| **P1 — now**     | A-2 Unlabelled form controls     | the-internet | S      | Controls unusable with screen readers |
| **P1 — now**     | A-3 No visible focus             | saucedemo    | S      | Affects every page; one CSS rule      |
| **P1 — now**     | A-4 Focus loss and silent status | the-internet | S      | Users lose their place                |
| P2 — next sprint | A-6 Input border contrast        | saucedemo    | S      | AA failure, quick win                 |
| P2 — next sprint | A-7 Visible labels               | saucedemo    | S      | Level A failure                       |
| P2 — next sprint | A-5 Menu focus management        | saucedemo    | M      | Needs JS change and testing           |
| P3 — roadmap     | A-8 Headings and landmarks       | both         | S–M    | Improves navigation everywhere        |
| P3 — roadmap     | A-9 Duplicate product links      | saucedemo    | S      | Reduces noise                         |

**Estimated total:** about 4–5 developer days, plus retesting.

## 5. Next steps

1. Fix the P1 items and re-run `npm test`. The `test.fail()` checks for these findings will report
   "expected to fail, but passed", which confirms each fix.
2. Run a screen reader walkthrough (VoiceOver on Safari, NVDA on Firefox) of the purchase flow once A-1 to A-3
   are fixed.
3. Add the axe scan to the release pipeline (`.github/workflows/accessibility-testing.yml`) so new serious or
   critical issues block a merge.
4. Retest in 4–6 weeks and update this report.

---

_Appendix: [automated axe report](sample-output/axe-report.md) · [manual checklist](MANUAL_CHECKLIST.md) ·
[baseline of accepted known issues](a11y-baseline.json)_

# Automated Accessibility Report (axe-core)

Generated from 10 page scans · axe-core 4.14.1 · WCAG 2.0/2.1/2.2 A & AA + best practices · last scan 2026-12-16T10:03:28.725Z

> Automated tools find roughly a third of accessibility issues. Read this together with the
> manual checklist ([MANUAL_CHECKLIST.md](../MANUAL_CHECKLIST.md)).

## Summary by page

| Page                          | URL                                                 | 🔴 Critical | 🟠 Serious | 🟡 Moderate | ⚪ Minor | Passed rules |
| ----------------------------- | --------------------------------------------------- | ----------: | ---------: | ----------: | -------: | -----------: |
| saucedemo/cart                | https://www.saucedemo.com/cart.html                 |           0 |          0 |           1 |        0 |           39 |
| saucedemo/checkout            | https://www.saucedemo.com/checkout-step-one.html    |           0 |          0 |           1 |        0 |           42 |
| saucedemo/inventory           | https://www.saucedemo.com/inventory.html            |           0 |          0 |           1 |        0 |           41 |
| saucedemo/login               | https://www.saucedemo.com/                          |           0 |          0 |           2 |        0 |           29 |
| saucedemo/product             | https://www.saucedemo.com/inventory-item.html?id=4  |           0 |          0 |           1 |        0 |           38 |
| the-internet/checkboxes       | https://the-internet.herokuapp.com/checkboxes       |           2 |          0 |           2 |        0 |           33 |
| the-internet/dropdown         | https://the-internet.herokuapp.com/dropdown         |           1 |          0 |           2 |        0 |           33 |
| the-internet/dynamic-controls | https://the-internet.herokuapp.com/dynamic_controls |           2 |          0 |           3 |        0 |           35 |
| the-internet/inputs           | https://the-internet.herokuapp.com/inputs           |           1 |          0 |           2 |        0 |           32 |
| the-internet/login            | https://the-internet.herokuapp.com/login            |           0 |          0 |           3 |        0 |           36 |
| **Total (affected elements)** |                                                     |       **6** |      **0** |      **18** |    **0** |              |

## Violations

|   # | Violation                                                                                                                                  | WCAG 2.2 criterion          | Impact      | Pages |
| --: | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | ----------- | ----: |
|   1 | [label](#label) — Form elements must have labels                                                                                           | 4.1.2 Name, Role, Value (A) | 🔴 critical |     3 |
|   2 | [select-name](#select-name) — Select element must have an accessible name                                                                  | 4.1.2 Name, Role, Value (A) | 🔴 critical |     1 |
|   3 | [page-has-heading-one](#page-has-heading-one) — Page should contain a level-one heading                                                    | Best practice               | 🟡 moderate |    10 |
|   4 | [region](#region) — All page content should be contained by landmarks                                                                      | Best practice               | 🟡 moderate |     6 |
|   5 | [landmark-contentinfo-is-top-level](#landmark-contentinfo-is-top-level) — Contentinfo landmark should not be contained in another landmark | Best practice               | 🟡 moderate |     1 |
|   6 | [heading-order](#heading-order) — Heading levels should only increase by one                                                               | Best practice               | 🟡 moderate |     1 |

### label

**Form elements must have labels**

- **Impact:** 🔴 critical
- **WCAG 2.2:** 4.1.2 Name, Role, Value (A)
- **Rule reference:** https://dequeuniversity.com/rules/axe/4.14/label?application=playwright
- **How to fix:** Give every form control a visible `<label for="...">`. If a visible label truly is not possible, use `aria-label` or `aria-labelledby`.

| Page                                       | Affected element         | HTML                                                        |
| ------------------------------------------ | ------------------------ | ----------------------------------------------------------- |
| the-internet/checkboxes _(baseline)_       | `input:nth-child(1)`     | `&lt;input type="checkbox"&gt;`                             |
| the-internet/checkboxes _(baseline)_       | `input:nth-child(3)`     | `&lt;input type="checkbox" checked=""&gt;`                  |
| the-internet/dynamic-controls _(baseline)_ | `input[type="checkbox"]` | `&lt;input type="checkbox" label="blah"&gt;`                |
| the-internet/dynamic-controls _(baseline)_ | `input[type="text"]`     | `&lt;input type="text" disabled="" style="width: 30%;"&gt;` |
| the-internet/inputs _(baseline)_           | `input`                  | `&lt;input type="number"&gt;`                               |

### select-name

**Select element must have an accessible name**

- **Impact:** 🔴 critical
- **WCAG 2.2:** 4.1.2 Name, Role, Value (A)
- **Rule reference:** https://dequeuniversity.com/rules/axe/4.14/select-name?application=playwright
- **How to fix:** Associate a visible `<label>` with the `<select>`, or add `aria-labelledby` pointing at the heading that describes it.

| Page                               | Affected element | HTML                                                                                                                                                                   |
| ---------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the-internet/dropdown _(baseline)_ | `#dropdown`      | `&lt;select id="dropdown"&gt;     &lt;option value="" disabled="disabled" selected="selected"&gt;Please select an option&lt;/option&gt;     &lt;option value="1"&gt;…` |

### page-has-heading-one

**Page should contain a level-one heading**

- **Impact:** 🟡 moderate
- **WCAG 2.2:** none (axe best practice, not a WCAG failure on its own)
- **Rule reference:** https://dequeuniversity.com/rules/axe/4.14/page-has-heading-one?application=playwright
- **How to fix:** Add one `<h1>` that describes the page (for example "Products" or "Checkout: Your Information"). Restyle it if needed rather than using a `<div>`.

| Page                          | Affected element | HTML                                   |
| ----------------------------- | ---------------- | -------------------------------------- |
| saucedemo/cart                | `html`           | `&lt;html lang="en"&gt;`               |
| saucedemo/checkout            | `html`           | `&lt;html lang="en"&gt;`               |
| saucedemo/inventory           | `html`           | `&lt;html lang="en"&gt;`               |
| saucedemo/login               | `html`           | `&lt;html lang="en"&gt;`               |
| saucedemo/product             | `html`           | `&lt;html lang="en"&gt;`               |
| the-internet/checkboxes       | `html`           | `&lt;html class="no-js" lang="en"&gt;` |
| the-internet/dropdown         | `html`           | `&lt;html class="no-js" lang="en"&gt;` |
| the-internet/dynamic-controls | `html`           | `&lt;html class="no-js" lang="en"&gt;` |
| the-internet/inputs           | `html`           | `&lt;html class="no-js" lang="en"&gt;` |
| the-internet/login            | `html`           | `&lt;html class="no-js" lang="en"&gt;` |

### region

**All page content should be contained by landmarks**

- **Impact:** 🟡 moderate
- **WCAG 2.2:** none (axe best practice, not a WCAG failure on its own)
- **Rule reference:** https://dequeuniversity.com/rules/axe/4.14/region?application=playwright
- **How to fix:** Put all content inside landmarks: `<header>`, `<nav>`, `<main>` and `<footer>`. Content outside landmarks is easy to miss for screen reader users.

| Page                          | Affected element | HTML                                                                             |
| ----------------------------- | ---------------- | -------------------------------------------------------------------------------- |
| saucedemo/login               | `.login_logo`    | `&lt;div class="login_logo"&gt;Swag Labs&lt;/div&gt;`                            |
| the-internet/checkboxes       | `.home-link`     | `&lt;a class="home-link" href="/" aria-label="The Internet: home"&gt;&lt;/a&gt;` |
| the-internet/dropdown         | `.home-link`     | `&lt;a class="home-link" href="/" aria-label="The Internet: home"&gt;&lt;/a&gt;` |
| the-internet/dynamic-controls | `.home-link`     | `&lt;a class="home-link" href="/" aria-label="The Internet: home"&gt;&lt;/a&gt;` |
| the-internet/inputs           | `.home-link`     | `&lt;a class="home-link" href="/" aria-label="The Internet: home"&gt;&lt;/a&gt;` |
| the-internet/login            | `.home-link`     | `&lt;a class="home-link" href="/" aria-label="The Internet: home"&gt;&lt;/a&gt;` |

### landmark-contentinfo-is-top-level

**Contentinfo landmark should not be contained in another landmark**

- **Impact:** 🟡 moderate
- **WCAG 2.2:** none (axe best practice, not a WCAG failure on its own)
- **Rule reference:** https://dequeuniversity.com/rules/axe/4.14/landmark-contentinfo-is-top-level?application=playwright
- **How to fix:** Move the `<footer>` / `role="contentinfo"` out of other landmarks so it is a direct child of `<body>`.

| Page                          | Affected element | HTML                                                          |
| ----------------------------- | ---------------- | ------------------------------------------------------------- |
| the-internet/dynamic-controls | `#page-footer`   | `&lt;div id="page-footer" class="row" role="contentinfo"&gt;` |

### heading-order

**Heading levels should only increase by one**

- **Impact:** 🟡 moderate
- **WCAG 2.2:** none (axe best practice, not a WCAG failure on its own)
- **Rule reference:** https://dequeuniversity.com/rules/axe/4.14/heading-order?application=playwright
- **How to fix:** Do not skip heading levels (for example `<h2>` straight to `<h4>`). Pick levels by structure, then style them with CSS.

| Page               | Affected element | HTML                                                                                                                                                                   |
| ------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the-internet/login | `h4`             | `&lt;h4 class="subheader"&gt;This is where you can log into the secure area. Enter &lt;em&gt;tomsmith&lt;/em&gt; for the username and &lt;em&gt;SuperSecretPassword!…` |

## Needs manual review

axe could not decide on these and flagged them as "incomplete"; check them by hand:

- saucedemo/inventory: color-contrast
- the-internet/checkboxes: color-contrast
- the-internet/dropdown: color-contrast
- the-internet/dynamic-controls: color-contrast
- the-internet/login: color-contrast

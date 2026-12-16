# Accessibility Testing — axe-core + Playwright + Manual Audit

[![Accessibility](https://github.com/Ezra7779/Portfolio/actions/workflows/accessibility-testing.yml/badge.svg)](https://github.com/Ezra7779/Portfolio/actions/workflows/accessibility-testing.yml)

An accessibility audit of 10 pages across two public demo sites,
[saucedemo.com](https://www.saucedemo.com) and [the-internet](https://the-internet.herokuapp.com), against
**WCAG 2.2 AA**. It combines automated axe-core scans, scripted keyboard, focus and zoom checks, and a
client-ready audit report.

| Deliverable                                                | What it is                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [AUDIT_REPORT.md](AUDIT_REPORT.md)                         | Client-ready report: executive summary, severity counts, 9 findings with fixes, prioritised plan |
| [MANUAL_CHECKLIST.md](MANUAL_CHECKLIST.md)                 | 41 manual checks (keyboard, focus, labels, contrast, zoom) with results                          |
| [sample-output/axe-report.md](sample-output/axe-report.md) | Markdown report generated from the axe JSON results                                              |
| `tests/axe-scan.spec.ts`                                   | axe scan per page; fails on new serious or critical violations                                   |
| `tests/keyboard-zoom.spec.ts`                              | Scripted manual checks, so each finding can be retested in seconds                               |

### Key results

- **saucedemo's two worst issues were missed by axe.** The cart can't be reached with the keyboard (critical:
  keyboard users can't check out), and no page shows a visible focus indicator (serious). Both were found
  by the manual checks.
- **6 critical axe violations** on the-internet: form controls with no accessible name.
- 23 of 41 manual checks pass, 14 fail, 1 partial, 3 not yet tested (screen reader walkthrough, text-only zoom).

## How it works

```mermaid
flowchart LR
    T[src/targets.ts<br/>10 pages + setup steps] --> S[axe-scan.spec.ts]
    S -->|axe-core WCAG 2.2 A/AA| J[(reports/axe-results/*.json)]
    S -->|serious/critical not in baseline| F{fail build}
    B[a11y-baseline.json<br/>accepted known issues] --> S
    J --> R[scripts/generate-report.ts]
    W[src/wcag.ts<br/>WCAG 2.2 map] --> R
    R --> MD[axe-report.md<br/>violation · WCAG · impact · element · fix]
    K[keyboard-zoom.spec.ts<br/>keyboard · focus · names · contrast · zoom] --> C[MANUAL_CHECKLIST.md]
    MD --> A[AUDIT_REPORT.md]
    C --> A
```

## Running locally

```bash
cd accessibility-testing
npm install
npx playwright install chromium

npm run scan          # axe scans -> reports/axe-results/*.json
npm run report        # JSON -> reports/axe-report.md
npm run audit         # both of the above
npm run checks        # scripted keyboard / focus / contrast / zoom checks
npm test              # everything

A11Y_STRICT=true npm run scan   # ignore the baseline: fail on every serious/critical issue
```

## Design decisions

- **Fail on serious and critical, with a baseline.** The scan fails on any `serious` or `critical` violation.
  Issues already reported on third-party pages we can't fix are listed in
  [`a11y-baseline.json`](a11y-baseline.json), each with a reason. They are still reported but don't
  block the build, so CI stays useful: **any new** serious or critical issue fails. If a baselined issue
  disappears, the test adds a "stale-baseline" note asking for it to be removed. `A11Y_STRICT=true` turns
  the baseline off.
- **JSON first, report second.** Scans save the raw axe results, and a separate script builds the report.
  The data can feed other formats (HTML, CSV, Jira tickets) without re-scanning.
- **Plain-language fixes.** axe's messages are written for developers who already know accessibility. The
  report adds a short, concrete fix for common rules and maps each one to its WCAG 2.2 criterion and level.
- **Manual checks are code where possible.** Keyboard reachability, focus visibility (comparing screenshots
  with and without focus), focus after close, live regions, contrast ratios and reflow are all scripted.
  Known failures use `test.fail()`, so the suite flags when a fix lands.
- **Honest about limits.** Automated tools catch roughly a third of issues. Accessible names were checked
  through the browser accessibility tree; a real screen reader walkthrough is listed as **not tested** rather
  than marked as passed.

## Offering this as a service

This project is set up the way I would deliver accessibility testing to a client.

### Packages

| Package            | For                                                                              | Includes                                                                                                                  | Deliverables                                                                                  |
| ------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Quick scan**     | Teams wanting a first view                                                       | Automated axe scan of up to 10 key pages                                                                                  | Generated axe report, 30-minute walkthrough of results                                        |
| **Full audit**     | Releases, procurement, legal requirements (e.g. ADA, European Accessibility Act) | Automated scan + manual WCAG 2.2 AA testing of key user journeys (keyboard, focus, labels, contrast, zoom, screen reader) | `AUDIT_REPORT.md`-style report, manual checklist, prioritised fix plan, developer Q&A session |
| **Retest**         | After fixes                                                                      | Re-run scripted checks and scans, verify each finding                                                                     | Updated report showing fixed / open items                                                     |
| **CI integration** | Teams who want to stay compliant                                                 | Add the axe scan and baseline to the client's pipeline, train the team                                                    | Working CI job, baseline file, short guide                                                    |

### Process

1. **Scope:** agree on pages and user journeys (e.g. "sign up → search → checkout"), target standard
   (usually WCAG 2.2 AA), browsers and assistive technology.
2. **Automated pass:** axe scans of every page in scope, with state set up for each page (logged in, items
   in cart, errors shown).
3. **Manual pass:** keyboard-only run of each journey, focus order and visibility, accessible names, contrast
   of things tools miss (placeholders, borders, focus rings), 200% zoom and 320 px reflow, and a screen
   reader walkthrough.
4. **Report:** findings ranked by user impact, not by tool output, each with WCAG criterion, affected users,
   a code-level fix and effort estimate.
5. **Handover and retest:** walkthrough with the team, then a retest of fixed items. The scripted checks
   make retesting fast and repeatable.

### Why automated + manual

In this audit, axe found the unlabelled controls but **missed both of the most serious saucedemo issues**: the
cart being unusable by keyboard and the missing focus indicator. A scan-only service would have reported
saucedemo as having "0 serious or critical issues".

## Folder structure

```text
accessibility-testing/
├── AUDIT_REPORT.md            # client-ready report
├── MANUAL_CHECKLIST.md        # manual checks with results
├── a11y-baseline.json         # accepted known issues
├── sample-output/
│   └── axe-report.md          # generated report (committed sample)
├── scripts/
│   └── generate-report.ts     # JSON -> Markdown
├── src/
│   ├── targets.ts             # pages to scan + how to reach them
│   ├── axe.ts                 # scan, save JSON, blocking rules
│   ├── baseline.ts            # baseline / strict mode
│   ├── wcag.ts                # WCAG 2.2 success criteria map
│   └── a11y-helpers.ts        # tab order, focus visibility, contrast, reflow
└── tests/
    ├── axe-scan.spec.ts
    └── keyboard-zoom.spec.ts
```

[← Back to portfolio](../README.md)

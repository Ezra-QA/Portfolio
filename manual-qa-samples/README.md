# Manual QA Samples — Swag Labs (saucedemo.com)

A complete set of manual QA documents for one test cycle of [saucedemo.com](https://www.saucedemo.com),
a public demo shop. Every result and defect comes from running the steps on the live site
(2026-12-16, Chromium 160, macOS). Nothing is invented.

| Document | What it shows |
| --- | --- |
| [TEST_PLAN.md](TEST_PLAN.md) | Scope, approach, environments, entry/exit criteria, risks |
| [TEST_CASES.csv](TEST_CASES.csv) | 40 test cases with steps, expected results, priority, type, requirement and result |
| [TEST_CASES_PREVIEW.md](TEST_CASES_PREVIEW.md) | 10 of the test cases, formatted for reading |
| [BUG_REPORTS.md](BUG_REPORTS.md) | 5 detailed bug reports in a crowd-testing format |
| [TEST_SUMMARY_REPORT.md](TEST_SUMMARY_REPORT.md) | Execution stats, defect summary, go/no-go recommendation |
| [RTM.md](RTM.md) | Requirements traceability matrix: 12 requirements → 40 test cases → 11 defects |

## Results at a glance

- **40** test cases executed: **28 passed**, **12 failed**
- **11 defects**: 2 Critical, 4 High, 4 Medium, 1 Low
- **Recommendation: NO-GO** until the Critical and High defects are fixed or formally accepted

## How the work was done

1. **Requirements first.** saucedemo has no specification, so requirements were derived from the behaviour of
   `standard_user` and recorded in the RTM.
2. **Same steps, every account.** Each P1 flow was run with `standard_user` and then with `problem_user`,
   `error_user`, `performance_glitch_user` and `visual_user`. Any difference from `standard_user` is a defect.
3. **Evidence over opinion.** Each bug report states what was clicked, what was expected and exactly what
   happened (values, URLs, console errors), so a developer can reproduce it without asking.

`TEST_CASES.csv` opens in Excel, Google Sheets, or test-management tools that import CSV (e.g. TestRail,
Xray, Zephyr). Steps use line breaks within the cell.

[← Back to portfolio](../README.md)

/**
 * Turns the axe JSON results in reports/axe-results into a readable Markdown report.
 *
 *   npm run report                         -> reports/axe-report.md
 *   npm run report -- --out sample-output/axe-report.md
 */
import fs from 'node:fs';
import path from 'node:path';
import type { ImpactValue, NodeResult, Result } from 'axe-core';
import { RESULTS_DIR, type SavedScan } from '../src/axe';
import { baselineFor } from '../src/baseline';
import { criteriaFromTags } from '../src/wcag';

const IMPACT_ORDER: ImpactValue[] = ['critical', 'serious', 'moderate', 'minor'];
const IMPACT_ICON: Record<string, string> = {
  critical: '🔴',
  serious: '🟠',
  moderate: '🟡',
  minor: '⚪',
};

/** Plain-language fixes for the rules we see most. Others fall back to axe's own summary. */
const FIXES: Record<string, string> = {
  label:
    'Give every form control a visible `<label for="...">`. If a visible label truly is not possible, use `aria-label` or `aria-labelledby`.',
  'select-name':
    'Associate a visible `<label>` with the `<select>`, or add `aria-labelledby` pointing at the heading that describes it.',
  'color-contrast':
    'Increase the contrast between text and background to at least 4.5:1 (3:1 for large text). Check with a contrast checker and update the design tokens.',
  'page-has-heading-one':
    'Add one `<h1>` that describes the page (for example "Products" or "Checkout: Your Information"). Restyle it if needed rather than using a `<div>`.',
  region:
    'Put all content inside landmarks: `<header>`, `<nav>`, `<main>` and `<footer>`. Content outside landmarks is easy to miss for screen reader users.',
  'heading-order':
    'Do not skip heading levels (for example `<h2>` straight to `<h4>`). Pick levels by structure, then style them with CSS.',
  'landmark-contentinfo-is-top-level':
    'Move the `<footer>` / `role="contentinfo"` out of other landmarks so it is a direct child of `<body>`.',
  'aria-allowed-role':
    'Remove the ARIA role or use an element that already has that role (for example a `<div role="alert">` instead of `<h3 role="alert">`).',
  'image-alt':
    'Add an `alt` attribute: describe informative images, and use `alt=""` for decorative ones.',
  'link-name':
    'Give every link discernible text, or an `aria-label` when it only contains an icon.',
  'button-name':
    'Give every button discernible text, or an `aria-label` when it only contains an icon.',
};

function parseArgs(): { out: string } {
  const i = process.argv.indexOf('--out');
  const out = i > -1 ? process.argv[i + 1] : undefined;
  return { out: path.resolve(out ?? path.join(RESULTS_DIR, '../axe-report.md')) };
}

function loadScans(): SavedScan[] {
  if (!fs.existsSync(RESULTS_DIR)) {
    throw new Error(`No results in ${RESULTS_DIR}. Run "npm run scan" first.`);
  }
  return fs
    .readdirSync(RESULTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(RESULTS_DIR, f), 'utf8')) as SavedScan);
}

const escapeCell = (text: string): string =>
  text.replaceAll('|', '\\|').replaceAll('\n', ' ').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const truncate = (text: string, max = 140): string =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text;

function howToFix(violation: Result, node: NodeResult | undefined): string {
  return FIXES[violation.id] ?? node?.failureSummary?.replace(/\n\s*/g, ' ') ?? violation.help;
}

function rank(impact: ImpactValue | null | undefined): number {
  const i = IMPACT_ORDER.indexOf(impact ?? 'minor');
  return i === -1 ? IMPACT_ORDER.length : i;
}

function build(scans: SavedScan[]): string {
  const lines: string[] = [];
  const allViolations = scans.flatMap((s) => s.violations.map((v) => ({ scan: s, v })));
  const scannedAt =
    scans
      .map((s) => s.scannedAt)
      .sort()
      .at(-1) ?? '';
  const axeVersion = scans[0]?.axeVersion ?? 'unknown';

  lines.push('# Automated Accessibility Report (axe-core)', '');
  lines.push(
    `Generated from ${String(scans.length)} page scans · axe-core ${axeVersion} · ` +
      `WCAG 2.0/2.1/2.2 A & AA + best practices · last scan ${scannedAt}`,
    '',
  );
  lines.push(
    '> Automated tools find roughly a third of accessibility issues. Read this together with the',
    '> manual checklist ([MANUAL_CHECKLIST.md](../MANUAL_CHECKLIST.md)).',
    '',
  );

  // Summary by page
  lines.push('## Summary by page', '');
  lines.push('| Page | URL | 🔴 Critical | 🟠 Serious | 🟡 Moderate | ⚪ Minor | Passed rules |');
  lines.push('| --- | --- | ---: | ---: | ---: | ---: | ---: |');
  const totals: Record<string, number> = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const scan of scans) {
    const count = (impact: string): number =>
      scan.violations.filter((v) => v.impact === impact).reduce((n, v) => n + v.nodes.length, 0);
    for (const impact of Object.keys(totals))
      totals[impact] = (totals[impact] ?? 0) + count(impact);
    lines.push(
      `| ${scan.target.id} | ${scan.target.url} | ${String(count('critical'))} | ${String(count('serious'))} | ` +
        `${String(count('moderate'))} | ${String(count('minor'))} | ${String(scan.counts.passes)} |`,
    );
  }
  lines.push(
    `| **Total (affected elements)** | | **${String(totals.critical)}** | **${String(totals.serious)}** | ` +
      `**${String(totals.moderate)}** | **${String(totals.minor)}** | |`,
    '',
  );

  // Group by rule, worst first
  const byRule = new Map<string, { v: Result; pages: SavedScan[] }>();
  for (const { scan, v } of allViolations) {
    const entry = byRule.get(v.id) ?? { v, pages: [] };
    entry.pages.push(scan);
    byRule.set(v.id, entry);
  }
  const rules = [...byRule.values()].sort(
    (a, b) => rank(a.v.impact) - rank(b.v.impact) || b.pages.length - a.pages.length,
  );

  lines.push('## Violations', '');
  lines.push('| # | Violation | WCAG 2.2 criterion | Impact | Pages |');
  lines.push('| ---: | --- | --- | --- | ---: |');
  rules.forEach(({ v, pages }, i) => {
    const criteria = criteriaFromTags(v.tags);
    lines.push(
      `| ${String(i + 1)} | [${v.id}](#${v.id}) — ${escapeCell(v.help)} | ` +
        `${criteria.length ? criteria.join('<br>') : 'Best practice'} | ` +
        `${IMPACT_ICON[v.impact ?? 'minor'] ?? ''} ${v.impact ?? 'n/a'} | ${String(pages.length)} |`,
    );
  });
  lines.push('');

  for (const { v, pages } of rules) {
    const criteria = criteriaFromTags(v.tags);
    lines.push(`### ${v.id}`, '');
    lines.push(`**${v.help}**`, '');
    lines.push(`- **Impact:** ${IMPACT_ICON[v.impact ?? 'minor'] ?? ''} ${v.impact ?? 'n/a'}`);
    lines.push(
      `- **WCAG 2.2:** ${criteria.length ? criteria.join(', ') : 'none (axe best practice, not a WCAG failure on its own)'}`,
    );
    lines.push(`- **Rule reference:** ${v.helpUrl}`);
    lines.push(`- **How to fix:** ${howToFix(v, v.nodes[0])}`, '');
    lines.push('| Page | Affected element | HTML |');
    lines.push('| --- | --- | --- |');
    for (const scan of pages) {
      const found = scan.violations.find((x) => x.id === v.id);
      const baselined = baselineFor(scan.target.id).some((b) => b.rule === v.id);
      for (const node of found?.nodes ?? []) {
        lines.push(
          `| ${scan.target.id}${baselined ? ' _(baseline)_' : ''} | \`${escapeCell(node.target.join(' '))}\` | ` +
            `\`${escapeCell(truncate(node.html))}\` |`,
        );
      }
    }
    lines.push('');
  }

  const incomplete = scans.flatMap((s) => s.incomplete.map((r) => `${s.target.id}: ${r.id}`));
  lines.push('## Needs manual review', '');
  lines.push(
    incomplete.length
      ? 'axe could not decide on these and flagged them as "incomplete"; check them by hand:\n\n' +
          incomplete.map((x) => `- ${x}`).join('\n')
      : 'axe returned no "incomplete" results.',
    '',
  );
  return lines.join('\n');
}

const { out } = parseArgs();
const markdown = build(loadScans());
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, markdown);
console.log(`Report written to ${path.relative(process.cwd(), out)}`);

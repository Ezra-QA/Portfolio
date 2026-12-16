import { test, expect } from '@playwright/test';
import { isBlocking, saveScan, scanPage } from '@src/axe';
import { baselineFor, strictMode } from '@src/baseline';
import { targets } from '@src/targets';

test.describe('axe-core scans (WCAG 2.2 A/AA)', () => {
  for (const target of targets) {
    test(`${target.id} has no new serious or critical violations`, async ({ page }) => {
      await target.prepare?.(page);
      await page.goto(target.url);

      const results = await scanPage(page);
      const file = saveScan(target, results);
      await test.info().attach('axe-results.json', { path: file, contentType: 'application/json' });

      const accepted = baselineFor(target.id);
      const blocking = results.violations.filter(isBlocking);
      const isAccepted = (rule: string): boolean => accepted.some((a) => a.rule === rule);

      for (const v of results.violations) {
        test.info().annotations.push({
          type: isAccepted(v.id) ? 'baseline' : `axe-${v.impact ?? 'unknown'}`,
          description: `${v.id} (${String(v.nodes.length)} element(s)): ${v.help}`,
        });
      }

      // Baseline entries that no longer reproduce should be removed
      for (const entry of accepted) {
        if (!blocking.some((v) => v.id === entry.rule)) {
          test.info().annotations.push({
            type: 'stale-baseline',
            description: `${entry.rule} is no longer found on ${target.id}; remove it from a11y-baseline.json`,
          });
        }
      }

      const newBlocking = blocking
        .filter((v) => !isAccepted(v.id))
        .map((v) => ({
          rule: v.id,
          impact: v.impact,
          help: v.help,
          elements: v.nodes.map((n) => n.target.join(' ')),
        }));

      expect(
        newBlocking,
        `Serious/critical violations on ${target.url}${strictMode ? ' (strict mode)' : ''}`,
      ).toEqual([]);
    });
  }
});

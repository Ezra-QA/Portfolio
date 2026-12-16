import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import type { AxeResults, ImpactValue, Result } from 'axe-core';
import fs from 'node:fs';
import path from 'node:path';
import type { ScanTarget } from './targets';

/** WCAG 2.0, 2.1 and 2.2 at levels A and AA, plus axe best-practice rules. */
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

export const BLOCKING_IMPACTS: ImpactValue[] = ['serious', 'critical'];

export const RESULTS_DIR = path.resolve(__dirname, '../reports/axe-results');

export interface SavedScan {
  target: Pick<ScanTarget, 'id' | 'site' | 'name' | 'url'>;
  scannedAt: string;
  axeVersion: string;
  counts: { violations: number; passes: number; incomplete: number };
  violations: Result[];
  incomplete: Result[];
}

export async function scanPage(page: Page): Promise<AxeResults> {
  return new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
}

export function saveScan(target: ScanTarget, results: AxeResults): string {
  const saved: SavedScan = {
    target: { id: target.id, site: target.site, name: target.name, url: target.url },
    scannedAt: results.timestamp,
    axeVersion: results.testEngine.version,
    counts: {
      violations: results.violations.length,
      passes: results.passes.length,
      incomplete: results.incomplete.length,
    },
    violations: results.violations,
    incomplete: results.incomplete,
  };
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  const file = path.join(RESULTS_DIR, `${target.id.replace('/', '__')}.json`);
  fs.writeFileSync(file, JSON.stringify(saved, null, 2));
  return file;
}

export function isBlocking(violation: Result): boolean {
  return violation.impact != null && BLOCKING_IMPACTS.includes(violation.impact);
}

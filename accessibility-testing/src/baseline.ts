import baseline from '../a11y-baseline.json';

export interface BaselineEntry {
  page: string;
  rule: string;
  reason: string;
}

const entries: BaselineEntry[] = baseline.accepted;

/** A11Y_STRICT=true ignores the baseline, so every serious/critical issue fails. */
export const strictMode = process.env.A11Y_STRICT === 'true';

export function baselineFor(pageId: string): BaselineEntry[] {
  return strictMode ? [] : entries.filter((e) => e.page === pageId);
}

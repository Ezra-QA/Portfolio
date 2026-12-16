import type { Locator, Page } from '@playwright/test';

/** Presses Tab `count` times and returns a short description of each focused element. */
export async function tabSequence(page: Page, count: number): Promise<string[]> {
  const sequence: string[] = [];
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab');
    sequence.push(
      await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'body';
        const text = (el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 30);
        return el.getAttribute('data-test') || el.id || text || el.tagName.toLowerCase();
      }),
    );
  }
  return sequence;
}

/**
 * True when focusing the element changes how it looks. Compares screenshots taken
 * with and without focus (the text caret is hidden), so any visible indicator counts:
 * outline, border, shadow or background.
 */
export async function hasVisibleFocus(locator: Locator): Promise<boolean> {
  await locator.evaluate((el) => {
    (el as HTMLElement).blur();
  });
  const before = await locator.screenshot({ animations: 'disabled' });
  await locator.focus();
  await locator.page().keyboard.press('Shift'); // marks the focus as keyboard focus (:focus-visible)
  const after = await locator.screenshot({ animations: 'disabled' });
  return !before.equals(after);
}

/** Page width overflow, used for the 200% zoom / reflow checks. */
export async function hasHorizontalScroll(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
}

function luminance([r, g, b]: number[]): number {
  const [R = 0, G = 0, B = 0] = [r, g, b].map((v) => {
    const c = (v ?? 0) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/** WCAG contrast ratio between two "rgb(r, g, b)" colours. */
export function contrastRatio(fg: string, bg: string): number {
  const parse = (c: string): number[] => (c.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
  const [hi, lo] = [luminance(parse(fg)), luminance(parse(bg))].sort((a, b) => b - a);
  return Math.round((((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05)) * 100) / 100;
}

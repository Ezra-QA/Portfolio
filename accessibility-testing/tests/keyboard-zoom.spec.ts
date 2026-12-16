/**
 * Scripted versions of the manual checklist items (keyboard, focus, names, contrast, zoom).
 * Known failures assert the CORRECT behaviour and are marked test.fail(), so the suite
 * stays green but flags the issue, and alerts us if a site fixes it.
 * See MANUAL_CHECKLIST.md for the full checklist, including what still needs a human.
 */
import { test, expect } from '@playwright/test';
import {
  contrastRatio,
  hasHorizontalScroll,
  hasVisibleFocus,
  tabSequence,
} from '@src/a11y-helpers';
import { loginToSaucedemo } from '@src/targets';

const knownIssue = (id: string, description: string): { type: string; description: string } => ({
  type: 'known-issue',
  description: `${id}: ${description}`,
});

test.describe('saucedemo', () => {
  test('KB-1 login can be completed with the keyboard only', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.keyboard.press('Tab');
    await page.keyboard.type('standard_user');
    await page.keyboard.press('Tab');
    await page.keyboard.type('secret_sauce');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('KB-2 "Add to cart" works with the keyboard', async ({ page }) => {
    await loginToSaucedemo(page);
    await page.locator('#react-burger-menu-btn').focus();
    const sequence = await tabSequence(page, 4);
    expect(sequence).toContain('add-to-cart-sauce-labs-backpack');

    await page.keyboard.press('Enter');
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
  });

  test(
    'KB-3 the cart can be reached with Tab and opened with Enter',
    {
      annotation: knownIssue(
        'A-1',
        'cart is an <a role="button"> with no href/tabindex (WCAG 2.1.1)',
      ),
    },
    async ({ page }) => {
      test.fail();
      await loginToSaucedemo(page);
      // The cart icon sits between the menu button and the sort control visually
      await page.locator('#react-burger-menu-btn').focus();
      expect(await tabSequence(page, 1)).toEqual(['shopping-cart-link']);

      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/cart\.html/);
    },
  );

  test('FO-1 login focus order follows the visual order', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');

    expect(await tabSequence(page, 3)).toEqual(['username', 'password', 'login-button']);
  });

  test(
    'FO-2 focus indicator is visible on controls',
    { annotation: knownIssue('A-3', 'no visible focus indicator (WCAG 2.4.7)') },
    async ({ page }) => {
      test.fail();
      await loginToSaucedemo(page);

      expect(await hasVisibleFocus(page.locator('[data-test="shopping-cart-link"]'))).toBe(true);
      expect(
        await hasVisibleFocus(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')),
      ).toBe(true);
    },
  );

  test(
    'FO-3 closing the menu with Escape returns focus to the menu button',
    { annotation: knownIssue('A-5', 'focus is lost to <body> (WCAG 2.4.3)') },
    async ({ page }) => {
      test.fail();
      await loginToSaucedemo(page);
      await page.locator('#react-burger-menu-btn').focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-test="inventory-sidebar-link"]')).toBeFocused();

      await page.keyboard.press('Escape');
      await expect(page.locator('.bm-menu-wrap')).toBeHidden();
      // Focus briefly lands on the button, then is lost when the close animation ends,
      // so check after the animation has finished rather than at the first moment.
      await page.waitForTimeout(1_000);
      const focusedId = await page.evaluate(() => document.activeElement?.id);
      expect(focusedId).toBe('react-burger-menu-btn');
    },
  );

  test('SR-1 form fields and controls have accessible names', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
    await expect(page.locator('form')).toMatchAriaSnapshot(`
      - form "Login":
        - textbox "Username"
        - textbox "Password"
        - button "Login"
    `);

    await loginToSaucedemo(page);
    await expect(page.getByRole('combobox', { name: 'Sort products' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open Menu' })).toBeVisible();
  });

  test('SR-2 login errors are announced (role="alert")', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
    await page.locator('[data-test="login-button"]').click();

    await expect(page.getByRole('alert')).toContainText('Username is required');
  });

  test(
    'CC-1 input boundaries meet 3:1 non-text contrast',
    { annotation: knownIssue('A-6', 'input border is 1.17:1 against white (WCAG 1.4.11)') },
    async ({ page }) => {
      test.fail();
      await page.goto('https://www.saucedemo.com/');
      const colors = await page.locator('[data-test="username"]').evaluate((el) => ({
        border: getComputedStyle(el).borderBottomColor,
        background: getComputedStyle(el.closest('form') ?? document.body).backgroundColor,
      }));
      const background =
        colors.background === 'rgba(0, 0, 0, 0)' ? 'rgb(255, 255, 255)' : colors.background;

      expect(contrastRatio(colors.border, background)).toBeGreaterThanOrEqual(3);
    },
  );

  test('CC-2 placeholder text (the only visible label) meets 4.5:1', async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
    const placeholder = await page
      .locator('[data-test="username"]')
      .evaluate((el) => getComputedStyle(el, '::placeholder').color);

    expect(contrastRatio(placeholder, 'rgb(255, 255, 255)')).toBeGreaterThanOrEqual(4.5);
  });

  test('ZM-1 at 200% zoom (640px) content fits and key controls stay visible', async ({ page }) => {
    await loginToSaucedemo(page);
    await page.setViewportSize({ width: 640, height: 400 });

    expect(await hasHorizontalScroll(page)).toBe(false);
    await expect(page.locator('[data-test="shopping-cart-link"]')).toBeVisible();
    await expect(page.locator('[data-test="product-sort-container"]')).toBeVisible();
  });

  test('ZM-2 content reflows at 320px (400% zoom)', async ({ page }) => {
    await loginToSaucedemo(page);
    await page.setViewportSize({ width: 320, height: 256 });

    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});

test.describe('the-internet', () => {
  test('KB-4 login can be completed with the keyboard only', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/login');
    await page.locator('#username').focus();
    await page.keyboard.type('tomsmith');
    await page.keyboard.press('Tab');
    await page.keyboard.type('SuperSecretPassword!');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/secure$/);
  });

  test('KB-5 checkboxes and dropdown work with the keyboard', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/checkboxes');
    const first = page.locator('#checkboxes input').first();
    await first.focus();
    await page.keyboard.press('Space');
    await expect(first).toBeChecked();

    await page.goto('https://the-internet.herokuapp.com/dropdown');
    await page.locator('#dropdown').focus();
    // Type-ahead selects an option on every platform (arrow keys open the list on macOS)
    await page.keyboard.type('Option 2');
    await expect(page.locator('#dropdown')).toHaveValue('2');
  });

  test('FO-4 skip link is the first tab stop and focus is visible', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/login');

    expect(await tabSequence(page, 1)).toEqual(['Skip to content']);
    expect(await hasVisibleFocus(page.locator('#username'))).toBe(true);
  });

  test(
    'FO-5 focus stays on the control after "Enable" is pressed',
    {
      annotation: knownIssue(
        'A-4',
        'focus drops to <body> when the button is re-rendered (WCAG 2.4.3)',
      ),
    },
    async ({ page }) => {
      test.fail();
      await page.goto('https://the-internet.herokuapp.com/dynamic_controls');
      const enable = page.getByRole('button', { name: 'Enable' });
      await enable.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#message')).toHaveText("It's enabled!", { timeout: 10_000 });

      const focused = await page.evaluate(() => document.activeElement?.tagName);
      expect(focused).not.toBe('BODY');
    },
  );

  test(
    'SR-3 checkboxes and dropdown have accessible names',
    { annotation: knownIssue('A-2', 'controls have no accessible name (WCAG 4.1.2)') },
    async ({ page }) => {
      test.fail();
      await page.goto('https://the-internet.herokuapp.com/checkboxes');
      await expect(page.getByRole('checkbox', { name: 'checkbox 1' })).toBeVisible({
        timeout: 2_000,
      });
    },
  );

  test(
    'SR-5 the "It\'s enabled!" status message is announced (live region)',
    { annotation: knownIssue('A-4', 'status message is not in a live region (WCAG 4.1.3)') },
    async ({ page }) => {
      test.fail();
      await page.goto('https://the-internet.herokuapp.com/dynamic_controls');
      await page.getByRole('button', { name: 'Enable' }).click();
      const message = page.locator('#message');
      await expect(message).toHaveText("It's enabled!", { timeout: 10_000 });

      const inLiveRegion = await message.evaluate(
        (el) => el.closest('[aria-live], [role="status"], [role="alert"]') !== null,
      );
      expect(inLiveRegion).toBe(true);
    },
  );

  test('SR-4 login form fields have accessible names', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/login');

    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
  });

  test('ZM-3 at 200% zoom (640px) the login page fits without horizontal scroll', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 640, height: 400 });
    await page.goto('https://the-internet.herokuapp.com/login');

    expect(await hasHorizontalScroll(page)).toBe(false);
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });
});

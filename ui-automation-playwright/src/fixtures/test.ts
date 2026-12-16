import { test as base, expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { InventoryPage } from '@pages/InventoryPage';
import { CartPage } from '@pages/CartPage';
import { CheckoutPage } from '@pages/CheckoutPage';
import { env } from '@utils/env';
import { AUTH_FILE } from '@utils/paths';
import loginData from '@data/login.json';
import productData from '@data/products.json';
import checkoutData from '@data/checkout.json';

const testData = {
  login: loginData,
  products: productData,
  checkout: checkoutData,
  credentials: env,
} as const;

export type TestData = typeof testData;

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  testData: TestData;
}

/** Base test: page objects and test data, no session (starts logged out). */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  // eslint-disable-next-line no-empty-pattern
  testData: async ({}, use) => {
    await use(testData);
  },
});

/**
 * Authenticated test: reuses the session saved by tests/setup/auth.setup.ts
 * (storageState) and opens the inventory page, so tests skip the UI login.
 */
export const authTest = test.extend({
  storageState: AUTH_FILE,
  page: async ({ page }, use) => {
    await page.goto('/inventory.html');
    await use(page);
  },
});

export { expect };

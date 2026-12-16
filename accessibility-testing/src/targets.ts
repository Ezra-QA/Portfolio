import type { Page } from '@playwright/test';

export interface ScanTarget {
  /** Stable id used for file names and the baseline, e.g. "saucedemo/cart". */
  id: string;
  site: 'saucedemo' | 'the-internet';
  name: string;
  url: string;
  /** Puts the page into the state to scan (log in, add an item, ...). */
  prepare?: (page: Page) => Promise<void>;
}

const SAUCEDEMO = 'https://www.saucedemo.com';
const THE_INTERNET = 'https://the-internet.herokuapp.com';

export async function loginToSaucedemo(page: Page): Promise<void> {
  await page.goto(SAUCEDEMO);
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  await page.locator('[data-test="inventory-list"]').waitFor();
}

export const targets: ScanTarget[] = [
  { id: 'saucedemo/login', site: 'saucedemo', name: 'Login', url: `${SAUCEDEMO}/` },
  {
    id: 'saucedemo/inventory',
    site: 'saucedemo',
    name: 'Product list',
    url: `${SAUCEDEMO}/inventory.html`,
    prepare: loginToSaucedemo,
  },
  {
    id: 'saucedemo/product',
    site: 'saucedemo',
    name: 'Product detail',
    url: `${SAUCEDEMO}/inventory-item.html?id=4`,
    prepare: loginToSaucedemo,
  },
  {
    id: 'saucedemo/cart',
    site: 'saucedemo',
    name: 'Cart (1 item)',
    url: `${SAUCEDEMO}/cart.html`,
    prepare: async (page) => {
      await loginToSaucedemo(page);
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    },
  },
  {
    id: 'saucedemo/checkout',
    site: 'saucedemo',
    name: 'Checkout: your information',
    url: `${SAUCEDEMO}/checkout-step-one.html`,
    prepare: loginToSaucedemo,
  },
  { id: 'the-internet/login', site: 'the-internet', name: 'Login', url: `${THE_INTERNET}/login` },
  {
    id: 'the-internet/checkboxes',
    site: 'the-internet',
    name: 'Checkboxes',
    url: `${THE_INTERNET}/checkboxes`,
  },
  {
    id: 'the-internet/dropdown',
    site: 'the-internet',
    name: 'Dropdown',
    url: `${THE_INTERNET}/dropdown`,
  },
  {
    id: 'the-internet/dynamic-controls',
    site: 'the-internet',
    name: 'Dynamic controls',
    url: `${THE_INTERNET}/dynamic_controls`,
  },
  {
    id: 'the-internet/inputs',
    site: 'the-internet',
    name: 'Number input',
    url: `${THE_INTERNET}/inputs`,
  },
];

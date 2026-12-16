import { test, expect } from '@fixtures/test';
import loginData from '@data/login.json';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'standard user can log in',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, inventoryPage, testData }) => {
      await loginPage.login(testData.credentials.standardUser, testData.credentials.password);

      await expect(page).toHaveURL(new RegExp(`${inventoryPage.path}$`));
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items).toHaveCount(testData.products.totalProductCount);
    },
  );

  test(
    'locked-out user sees an error and stays on the login page',
    { tag: '@regression' },
    async ({ page, loginPage, testData }) => {
      await loginPage.login(testData.credentials.lockedOutUser, testData.credentials.password);

      await expect(loginPage.errorMessage).toHaveText(testData.login.lockedOutError);
      await expect(page).toHaveURL(/saucedemo\.com\/$/);
    },
  );

  // Data-driven: one test per invalid-credential case in test-data/login.json
  for (const { title, username, password, error } of loginData.invalidCredentials) {
    test(`shows an error for ${title}`, { tag: '@regression' }, async ({ page, loginPage }) => {
      await loginPage.login(username, password);

      await expect(loginPage.errorMessage).toHaveText(error);
      await expect(page).toHaveURL(/saucedemo\.com\/$/);
    });
  }
});

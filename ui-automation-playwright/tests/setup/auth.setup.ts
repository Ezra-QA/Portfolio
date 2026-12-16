import { test as setup, expect } from '@fixtures/test';
import { AUTH_FILE } from '@utils/paths';

setup('authenticate as standard user', async ({ page, loginPage, inventoryPage, testData }) => {
  await loginPage.goto();
  await loginPage.login(testData.credentials.standardUser, testData.credentials.password);
  await expect(page).toHaveURL(new RegExp(`${inventoryPage.path}$`));
  await page.context().storageState({ path: AUTH_FILE });
});

import { authTest as test, expect } from '@fixtures/test';
import { CheckoutPage } from '@pages/CheckoutPage';
import checkoutData from '@data/checkout.json';

test.describe('Checkout', () => {
  test(
    'user can complete a full checkout',
    { tag: ['@smoke', '@regression'] },
    async ({ page, inventoryPage, cartPage, checkoutPage, testData }) => {
      const { backpack, bikeLight, taxRate } = testData.products;
      const items = [backpack, bikeLight];

      for (const item of items) {
        await inventoryPage.addToCart(item.name);
      }
      await inventoryPage.openCart();
      await expect(cartPage.itemNames).toHaveText(items.map((i) => i.name));
      await cartPage.checkout();

      await checkoutPage.submitCustomerInfo(testData.checkout.customer);
      await expect(page).toHaveURL(/checkout-step-two\.html$/);
      await expect(checkoutPage.itemNames).toHaveText(items.map((i) => i.name));

      // Verify totals: subtotal = sum of prices, tax = 8%, total = subtotal + tax
      const expectedSubtotal = items.reduce((sum, i) => sum + i.price, 0);
      const subtotal = CheckoutPage.parseAmount(await checkoutPage.subtotalLabel.innerText());
      const tax = CheckoutPage.parseAmount(await checkoutPage.taxLabel.innerText());
      const total = CheckoutPage.parseAmount(await checkoutPage.totalLabel.innerText());
      expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
      expect(tax).toBeCloseTo(Math.round(expectedSubtotal * taxRate * 100) / 100, 2);
      expect(total).toBeCloseTo(subtotal + tax, 2);

      await checkoutPage.finish();
      await expect(checkoutPage.completeHeader).toHaveText(testData.checkout.completeHeader);
      await expect(checkoutPage.cartBadge).toBeHidden();
    },
  );

  test(
    'cancelling checkout returns to the cart',
    { tag: '@regression' },
    async ({ page, inventoryPage, cartPage, testData }) => {
      await inventoryPage.addToCart(testData.products.backpack.name);
      await inventoryPage.openCart();
      await cartPage.checkout();

      await page.getByTestId('cancel').click();
      await expect(page).toHaveURL(new RegExp(`${cartPage.path}$`));
      await expect(cartPage.itemNames).toHaveText([testData.products.backpack.name]);
    },
  );

  test.describe('form validation', () => {
    test.beforeEach(async ({ inventoryPage, cartPage, testData }) => {
      await inventoryPage.addToCart(testData.products.backpack.name);
      await inventoryPage.openCart();
      await cartPage.checkout();
    });

    // Data-driven: one test per case in test-data/checkout.json
    for (const { title, error, ...info } of checkoutData.validationCases) {
      test(
        `shows an error for ${title}`,
        { tag: '@regression' },
        async ({ page, checkoutPage }) => {
          await checkoutPage.submitCustomerInfo(info);

          await expect(checkoutPage.errorMessage).toHaveText(error);
          await expect(page).toHaveURL(new RegExp(`${checkoutPage.path}$`));
        },
      );
    }
  });
});

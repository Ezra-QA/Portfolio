import { authTest as test, expect } from '@fixtures/test';

test.describe('Cart', () => {
  test(
    'adding a product updates the badge and the cart',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage, cartPage, testData }) => {
      const { backpack } = testData.products;

      await inventoryPage.addToCart(backpack.name);
      await expect(inventoryPage.cartBadge).toHaveText('1');

      await inventoryPage.openCart();
      await expect(cartPage.itemNames).toHaveText([backpack.name]);
    },
  );

  test(
    'adding multiple products shows them all in the cart',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage, testData }) => {
      const names = [testData.products.backpack.name, testData.products.bikeLight.name];

      for (const name of names) {
        await inventoryPage.addToCart(name);
      }
      await expect(inventoryPage.cartBadge).toHaveText(String(names.length));

      await inventoryPage.openCart();
      await expect(cartPage.itemNames).toHaveText(names);
    },
  );

  test(
    'removing a product from the inventory page clears the badge',
    { tag: '@regression' },
    async ({ inventoryPage, testData }) => {
      const { backpack } = testData.products;

      await inventoryPage.addToCart(backpack.name);
      await expect(inventoryPage.cartBadge).toHaveText('1');

      await inventoryPage.removeFromCart(backpack.name);
      await expect(inventoryPage.cartBadge).toBeHidden();
    },
  );

  test(
    'removing a product from the cart page leaves the others',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage, testData }) => {
      const { backpack, bikeLight } = testData.products;

      await inventoryPage.addToCart(backpack.name);
      await inventoryPage.addToCart(bikeLight.name);
      await inventoryPage.openCart();

      await cartPage.removeItem(backpack.name);
      await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
      await expect(cartPage.cartBadge).toHaveText('1');
    },
  );

  test(
    'cart contents persist after a page reload',
    { tag: '@regression' },
    async ({ page, inventoryPage, testData }) => {
      await inventoryPage.addToCart(testData.products.backpack.name);
      await page.reload();

      await expect(inventoryPage.cartBadge).toHaveText('1');
    },
  );
});

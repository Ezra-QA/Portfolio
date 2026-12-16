import { authTest as test, expect } from '@fixtures/test';
import type { SortOption } from '@pages/InventoryPage';

const byName = (a: string, b: string): number => a.localeCompare(b);
const byNumber = (a: number, b: number): number => a - b;

test.describe('Product sorting', () => {
  test(
    'products are sorted A to Z by default',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage }) => {
      const names = await inventoryPage.getNames();
      expect(names).toEqual([...names].sort(byName));
    },
  );

  const nameCases: { option: SortOption; label: string; reverse: boolean }[] = [
    { option: 'az', label: 'Name (A to Z)', reverse: false },
    { option: 'za', label: 'Name (Z to A)', reverse: true },
  ];

  for (const { option, label, reverse } of nameCases) {
    test(`sorts by ${label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      const names = await inventoryPage.getNames();
      const expected = [...names].sort(byName);
      expect(names).toEqual(reverse ? expected.reverse() : expected);
    });
  }

  const priceCases: { option: SortOption; label: string; reverse: boolean }[] = [
    { option: 'lohi', label: 'Price (low to high)', reverse: false },
    { option: 'hilo', label: 'Price (high to low)', reverse: true },
  ];

  for (const { option, label, reverse } of priceCases) {
    test(`sorts by ${label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      const prices = await inventoryPage.getPrices();
      const expected = [...prices].sort(byNumber);
      expect(prices).toEqual(reverse ? expected.reverse() : expected);
    });
  }
});

import type { Locator, Page } from '@playwright/test';

/** Shared header elements and helpers available on every authenticated page. */
export abstract class BasePage {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly title: Locator;

  protected constructor(protected readonly page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.title = page.getByTestId('title');
  }

  /** Path relative to baseURL, used by goto() and URL assertions. */
  abstract readonly path: string;

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}

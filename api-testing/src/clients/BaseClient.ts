import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ApiResult } from './types';

export abstract class BaseClient {
  constructor(protected readonly request: APIRequestContext) {}

  /** Runs a request and measures its wall-clock duration. */
  protected async timed(call: () => Promise<APIResponse>): Promise<ApiResult> {
    const start = performance.now();
    const response = await call();
    return { response, durationMs: Math.round(performance.now() - start) };
  }
}

import { BaseClient } from './BaseClient';
import type { ApiResult } from './types';

export class AuthClient extends BaseClient {
  async createToken(username: string, password: string): Promise<ApiResult> {
    return this.timed(() => this.request.post('/auth', { data: { username, password } }));
  }
}

import * as dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable "${name}". See .env.example.`);
  }
  return value;
}

export const env = {
  baseUrl: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
  username: required('API_USERNAME'),
  password: required('API_PASSWORD'),
  responseTimeThresholdMs: Number(process.env.RESPONSE_TIME_THRESHOLD_MS ?? 3000),
} as const;

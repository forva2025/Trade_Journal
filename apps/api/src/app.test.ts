import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { healthResponseSchema } from '@trade-journal/contracts';
import { buildApp } from './app.js';

let app: FastifyInstance | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe('API', () => {
  it('returns a contract-valid health response', async () => {
    app = buildApp();
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(healthResponseSchema.parse(response.json()).status).toBe('ok');
  });

  it('returns a request-correlated 404 envelope', async () => {
    app = buildApp();
    const response = await app.inject({ method: 'GET', url: '/missing', headers: { 'x-request-id': 'test-request' } });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ error: { requestId: 'test-request' } });
  });
});


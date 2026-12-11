import cors from '@fastify/cors';
import Fastify from 'fastify';
import { healthResponseSchema } from '@trade-journal/contracts';

const appVersion = '0.1.0';

export function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
    genReqId: (request) => request.headers['x-request-id']?.toString() ?? crypto.randomUUID(),
  });

  void app.register(cors, {
    origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:5173'],
    credentials: true,
  });

  app.get('/health', async () =>
    healthResponseSchema.parse({
      status: 'ok',
      service: 'trade-journal-api',
      version: appVersion,
      timestamp: new Date().toISOString(),
    }),
  );

  app.setNotFoundHandler(async (request, reply) => {
    await reply.status(404).send({
      error: {
        code: 'route_not_found',
        message: 'The requested route does not exist.',
        requestId: request.id,
      },
    });
  });

  return app;
}


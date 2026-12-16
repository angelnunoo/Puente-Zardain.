/**
 * Cableado de módulos y control de acceso, con la base de datos simulada.
 * No sustituye a una prueba contra PostgreSQL.
 */
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import request = require('supertest');
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';

process.env.JWT_SECRET = 'jest-only-0123456789abcdefghijklmnopqrstuv';
process.env.STRIPE_SECRET_KEY = 'sk_test_dummy';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_dummy';

/** prisma.<modelo>.<método> se crea al vuelo como jest.fn. */
function prismaMock() {
  const models: Record<string, any> = {};
  return new Proxy({} as any, {
    get(_t, model: string) {
      if (model === 'then' || model.startsWith('on') || model.startsWith('before')) return undefined;
      models[model] ??= new Proxy({} as Record<string, jest.Mock>, {
        get: (m, method: string) => (m[method] ??= jest.fn().mockResolvedValue(null)),
      });
      return models[model];
    },
  });
}

type Route = [method: 'get' | 'post' | 'put' | 'delete', path: string];

const ADMIN_ROUTES: Route[] = [
  ['put', '/orders/x/status'], ['post', '/products'], ['put', '/products/x'], ['put', '/products/x/stock'],
  ['put', '/products/x/toggle'], ['delete', '/products/x'], ['get', '/products/admin/stats'], ['get', '/products/admin/low-stock'],
  ['post', '/payments/refund'], ['get', '/payments/stats'],
  ['get', '/analytics/dashboard'], ['get', '/analytics/sales/daily'], ['get', '/analytics/customers'],
  ['get', '/analytics/products'], ['get', '/analytics/financial'], ['get', '/analytics/reports/export/sales'],
  ['get', '/incidents'], ['get', '/incidents/stats'], ['put', '/incidents/x/status'], ['post', '/incidents/x/response'],
  ['put', '/incidents/x/escalate'], ['post', '/incidents/auto-close'],
  ['get', '/schedule/admin'], ['post', '/schedule/window'], ['put', '/schedule/window/x'], ['delete', '/schedule/window/x'],
  ['post', '/schedule/special'], ['put', '/schedule/special/x'], ['delete', '/schedule/special/x'],
  ['get', '/kitchen/metrics'], ['put', '/kitchen/status'],
  ['post', '/notifications/broadcast'], ['post', '/notifications/order-update'], ['post', '/notifications/kitchen-status'],
  ['post', '/notifications/low-stock'],
  ['post', '/zardas/x/adjust'], ['post', '/gamification/award'], ['post', '/gamification/order-reward'],
  ['post', '/gamification/review-reward'], ['post', '/gamification/referral-reward'],
  ['put', '/reviews/x/respond'], ['put', '/reviews/x/hide'],
];

const USER_ROUTES: Route[] = [
  ['post', '/orders'], ['get', '/orders'], ['post', '/orders/preview'],
  ['get', '/cart'], ['put', '/cart'], ['delete', '/cart'], ['post', '/cart/items'], ['put', '/cart/items/x'],
  ['delete', '/cart/items/x'], ['post', '/cart/checkout'], ['get', '/cart/orders'], ['get', '/cart/orders/x'],
  ['get', '/payments/methods'], ['get', '/payments/methods/fees'], ['post', '/payments/stripe/intent'],
  ['post', '/payments/cash/process'], ['post', '/payments/invoices/generate/x'], ['get', '/payments/invoices'],
  ['get', '/payments/invoices/x'], ['post', '/incidents'], ['get', '/incidents/x'],
  ['get', '/chat/history/x'], ['get', '/chat/quick-replies'], ['get', '/notifications/history/x'],
  ['get', '/zardas/x/balance'], ['get', '/zardas/x/history'], ['post', '/zardas/x/redeem'],
  ['get', '/gamification/balance'], ['get', '/gamification/leaderboard'], ['get', '/gamification/rewards'],
  ['post', '/gamification/redeem'], ['post', '/gamification/daily-login'], ['post', '/gamification/birthday-reward'],
  ['post', '/reviews'], ['post', '/auth/profile'], ['post', '/auth/phone/request'], ['post', '/auth/phone/verify'],
];

describe('AppModule', () => {
  let app: INestApplication;
  let prisma: any;
  let userToken: string;

  beforeAll(async () => {
    prisma = prismaMock();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();
    app = moduleRef.createNestApplication({ rawBody: true, logger: false });
    await app.init();
    const jwt = moduleRef.get(JwtService, { strict: false });
    userToken = jwt.sign({ sub: 'user-1', email: 'u@example.com', role: 'USER' });
  });

  afterAll(async () => {
    await app.close();
  });

  const call = ([method, path]: Route) => request(app.getHttpServer())[method](path);
  const asUser = (route: Route) => call(route).set('Authorization', `Bearer ${userToken}`);

  it.each([...USER_ROUTES, ...ADMIN_ROUTES])('401 sin token: %s %s', async (method, path) => {
    await call([method, path]).expect(401);
  });

  it.each(ADMIN_ROUTES)('403 para un usuario normal: %s %s', async (method, path) => {
    await asUser([method, path]).expect(403);
  });

  it('rechaza un token firmado con otro secreto', async () => {
    const forged = new JwtService({ secret: 'otro-secreto' }).sign({ sub: 'x', role: 'ADMIN' });
    await call(['get', '/orders']).set('Authorization', `Bearer ${forged}`).expect(401);
  });

  it('un usuario solo lista sus pedidos y nunca se pide la contraseña', async () => {
    prisma.order.findMany.mockResolvedValue([]);
    await asUser(['get', '/orders']).expect(200);
    const query = prisma.order.findMany.mock.calls.at(-1)[0];
    expect(query.where).toEqual({ userId: 'user-1' });
    expect(query.include.user.select.password).toBeUndefined();
  });

  it('no deja ver las Zardas ni las incidencias de otro', async () => {
    await asUser(['get', '/zardas/user-2/balance']).expect(403);
    await asUser(['get', '/incidents/i1']).expect(404);
    expect(prisma.incidence.findFirst.mock.calls.at(-1)[0].where).toEqual({ id: 'i1', userId: 'user-1' });
  });

  it('el registro ignora role y no devuelve la contraseña', async () => {
    prisma.user.create.mockImplementation(({ data }: any) => Promise.resolve({ id: 'u9', ...data }));
    const res = await call(['post', '/auth/register'])
      .send({ email: 'A@Example.com', password: 'clave-larga-1', phone: '600000000', name: 'A', role: 'ADMIN', zardas: 999 })
      .expect(201);
    const { data } = prisma.user.create.mock.calls.at(-1)[0];
    expect(data.role).toBeUndefined();
    expect(data.zardas).toBeUndefined();
    expect(data.password).not.toBe('clave-larga-1');
    expect(res.body.password).toBeUndefined();
  });

  it('la recuperación de contraseña no devuelve el token', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({ id: 'u1' });
    const res = await call(['post', '/auth/password-reset/request']).send({ email: 'u@example.com' }).expect(200);
    expect(Object.keys(res.body)).toEqual(['message']);
  });

  it('el webhook de Stripe exige una firma válida sobre el cuerpo sin procesar', async () => {
    const payload = '{"id":"evt_1",  "type":"ping","data":{"object":{}}}';
    const send = (signature: string) =>
      call(['post', '/payments/webhook']).set('Content-Type', 'application/json').set('stripe-signature', signature).send(payload);
    await send('t=1,v1=bad').expect(400);
    const stripe = new Stripe('sk_test_dummy', {} as Stripe.StripeConfig);
    await send(stripe.webhooks.generateTestHeaderString({ payload, secret: 'whsec_dummy' })).expect(200);
  });

  it('las rutas públicas no piden token', async () => {
    prisma.product.findMany.mockResolvedValue([]);
    await call(['get', '/products']).expect(200);
    await call(['get', '/analytics/popular-products']).query({}).expect((r: { status: number }) => expect(r.status).not.toBe(401));
    await call(['get', '/notifications/banner']).expect(200);
    await call(['get', '/kitchen/status']).expect(200);
  });

  it('limita los intentos de login', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) {
      statuses.push((await call(['post', '/auth/login']).send({ email: 'u@example.com', password: 'mal' })).status);
    }
    expect(statuses[0]).toBe(401);
    expect(statuses.at(-1)).toBe(429);
  });
});

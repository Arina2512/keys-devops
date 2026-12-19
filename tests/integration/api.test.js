const request = require('supertest');
const app = require('../../src/app');
const { pool, init } = require('../../src/db');

beforeAll(async () => {
  await init();
  await pool.query('TRUNCATE key_orders RESTART IDENTITY');
});

afterAll(async () => {
  await pool.end();
});

test('GET /health - база доступна', async () => {
  const res = await request(app).get('/health');
  expect(res.status).toBe(200);
  expect(res.body.db).toBe('up');
});

test('POST создает запись и считает wait_minutes', async () => {
  const res = await request(app).post('/api/key-orders').send({
    client: 'Курбанов Рашид',
    item: 'ключ от сейфа',
    copies: 1,
    queue: 'priority',
  });
  expect(res.status).toBe(201);
  expect(res.body.wait_minutes).toBe(10);
});

test('GET возвращает созданную запись', async () => {
  const res = await request(app).get('/api/key-orders');
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(1);
});

test('POST с ошибками - 400', async () => {
  const res = await request(app).post('/api/key-orders').send({});
  expect(res.status).toBe(400);
});

test('/metrics отдает счетчик запросов', async () => {
  const res = await request(app).get('/metrics');
  expect(res.text).toContain('http_requests_total');
});

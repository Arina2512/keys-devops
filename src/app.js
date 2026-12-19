const express = require('express');
const { pool } = require('./db');
const { calcWaitMinutes, validate } = require('./rules');
const { log } = require('./log');
const m = require('./metrics');

const app = express();

app.use(express.json());


app.use((req, res, next) => {
   const end = m.httpDuration.startTimer();
   res.on('finish', () => {
      const labels = {
         method: req.method,
         route: req.route ? req.route.path : 'unknown',
         status: res.statusCode,
      };
      m.httpRequests.inc(labels);
      end(labels);
   });
   next();
});

app.get('/', (req, res) => {
   res.type('text/plain').send('КлючСервис — DevOps Final Project');
});

app.get('/health', async (req, res) => {
   try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok', db: 'up' });
   } catch {
      res.status(503).json({ status: 'error', db: 'down' });
   }
});

app.get('/metrics', async (req, res) => {
   res.set('Content-Type', m.register.contentType);
   res.end(await m.register.metrics());
});


app.get('/api/key-orders', async (req, res, next) => {
   try {
      const { rows } = await pool.query('SELECT * FROM key_orders ORDER BY id');
      res.json(rows);
   } catch (err) {
      next(err);
   }
});

app.get('/api/key-orders/:id', async (req, res, next) => {
   const id = Number(req.params.id);
   if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'id должен быть числом' });
   }
   try {
      const { rows } = await pool.query('SELECT * FROM key_orders WHERE id = $1', [id]);
      if (rows.length === 0) {
         return res.status(404).json({ error: 'заказ не найден' });
      }
      res.json(rows[0]);
   } catch (err) {
      next(err);
   }
});

app.post('/api/key-orders', async (req, res, next) => {
   const body = req.body || {};
   const errors = validate(body);
   if (errors.length > 0) {
      return res.status(400).json({ errors });
   }
   const wait_minutes = calcWaitMinutes(body.queue);
   try {
      const { rows } = await pool.query(
         `INSERT INTO key_orders (client, item, copies, queue, wait_minutes)
          VALUES ($1, $2, $3, $4, $5) RETURNING *`,
         [body.client, body.item, body.copies, body.queue, wait_minutes]
      );
      m.created.inc({ queue: body.queue });
      log('info', 'заказ создан', { id: rows[0].id, queue: body.queue });
      res.status(201).json(rows[0]);
   } catch (err) {
      next(err);
   }
});

app.delete('/api/key-orders/:id', async (req, res, next) => {
   const id = Number(req.params.id);
   try {
      const result = await pool.query('DELETE FROM key_orders WHERE id = $1', [id]);
      if (result.rowCount === 0) {
         return res.status(404).json({ error: 'заказ не найден' });
      }
      res.status(204).end();
   } catch (err) {
      next(err);
   }
});


app.use((err, req, res, _next) => {
   log('error', err.message);
   res.status(500).json({ error: 'внутренняя ошибка сервера' });
});

module.exports = app;

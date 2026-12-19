const { Pool } = require('pg');

const pool = new Pool({
   host: process.env.DB_HOST || 'localhost',
   port: Number(process.env.DB_PORT || 5432),
   database: process.env.DB_NAME || 'app',
   user: process.env.DB_USER || 'app',
   password: process.env.DB_PASSWORD,
});


async function init() {
   await pool.query(`
      CREATE TABLE IF NOT EXISTS key_orders (
         id            SERIAL PRIMARY KEY,
         client        TEXT NOT NULL,
         item          TEXT NOT NULL,
         copies        INTEGER NOT NULL CHECK (copies > 0),
         queue         TEXT NOT NULL,
         wait_minutes  INTEGER NOT NULL,
         created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
      )
   `);
}

module.exports = { pool, init };

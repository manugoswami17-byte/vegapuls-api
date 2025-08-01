const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.query(`
  CREATE TABLE IF NOT EXISTS sensor_data (
    id SERIAL PRIMARY KEY,
    timestamp TEXT,
    avg_voltage REAL,
    avg_current_mA REAL,
    avg_distance_m REAL
  );
`);

app.post('/api/data', async (req, res) => {
  const { timestamp, avg_voltage, avg_current_mA, avg_distance_m } = req.body;
  try {
    await pool.query(
      `INSERT INTO sensor_data (timestamp, avg_voltage, avg_current_mA, avg_distance_m)
       VALUES ($1, $2, $3, $4)`,
      [timestamp, avg_voltage, avg_current_mA, avg_distance_m]
    );
    res.status(200).send('Data received');
  } catch (err) {
    console.error(err);
    res.status(500).send('Database error');
  }
});

app.get('/api/data', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM sensor_data ORDER BY id DESC LIMIT 20`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Database error');
  }
});

app.listen(port, () => {
  console.log(`✅ Backend running on port ${port}`);
});

import { Pool } from 'pg';

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'beauty_inventory_db',
  password: process.env.DB_PASSWORD || '1234500',
  port: process.env.DB_PORT || 5432,
});

// Initialize database tables
export const initDB = async () => {
  try {
    // Services table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        category VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Service transactions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS service_transactions (
        id SERIAL PRIMARY KEY,
        service_id INTEGER REFERENCES services(id),
        amount_paid DECIMAL(10,2) NOT NULL,
        transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Database tables initialized');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

export default pool;
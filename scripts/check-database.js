const path = require('path');
require('../backend/node_modules/dotenv').config({ path: path.join(__dirname, '..', 'backend', '.env') });
const mysql = require('../backend/node_modules/mysql2/promise');

async function checkDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  });

  const database = process.env.DB_NAME || 'academic_project_management';
  await connection.query(
    'CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci',
    [database]
  );

  const [tables] = await connection.query(
    'SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = ?',
    [database]
  );

  await connection.end();
  return { database, tableCount: Number(tables[0].count) };
}

checkDatabase()
  .then(({ database, tableCount }) => {
    console.log(`MySQL connected: ${database} (${tableCount} tables)`);
  })
  .catch(error => {
    console.error(`MySQL connection failed: ${error.message}`);
    console.error('Check backend/.env and make sure the MySQL service is running.');
    process.exit(1);
  });

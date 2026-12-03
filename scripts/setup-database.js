const fs = require('fs');
const path = require('path');
require('../backend/node_modules/dotenv').config({ path: path.join(__dirname, '..', 'backend', '.env') });
const mysql = require('../backend/node_modules/mysql2/promise');

const database = process.env.DB_NAME || 'academic_project_management';

function splitSqlStatements(sql) {
  const statements = [];
  let current = '';
  let quote = null;
  let lineComment = false;
  let blockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const next = sql[i + 1];

    if (lineComment) {
      current += char;
      if (char === '\n') lineComment = false;
      continue;
    }

    if (blockComment) {
      current += char;
      if (char === '*' && next === '/') {
        current += next;
        i++;
        blockComment = false;
      }
      continue;
    }

    if (!quote && char === '-' && next === '-') {
      lineComment = true;
      current += char;
      continue;
    }

    if (!quote && char === '/' && next === '*') {
      blockComment = true;
      current += char;
      continue;
    }

    if (char === "'" || char === '"') {
      if (quote === char) {
        if (sql[i + 1] === char) {
          current += char + next;
          i++;
          continue;
        }
        quote = null;
      } else if (!quote) {
        quote = char;
      }
    }

    if (char === ';' && !quote) {
      const statement = current.trim();
      if (statement) statements.push(statement);
      current = '';
    } else {
      current += char;
    }
  }

  const finalStatement = current.trim();
  if (finalStatement) statements.push(finalStatement);
  return statements;
}

async function setupDatabase() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: false
  };

  const connection = await mysql.createConnection(config);
  await connection.query(
    'CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci',
    [database]
  );
  await connection.changeUser({ database });

  const [tables] = await connection.query(
    'SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = ?',
    [database]
  );

  if (Number(tables[0].count) === 0) {
    const sqlPath = path.join(__dirname, '..', 'academic_project_management.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    const statements = splitSqlStatements(sql);

    console.log(`Initializing MySQL database: ${database}`);
    for (const statement of statements) {
      await connection.query(statement);
    }
  }

  await connection.end();
  console.log(`MySQL ready: ${database}`);
}

setupDatabase().catch(error => {
  console.error(`MySQL setup failed: ${error.message}`);
  console.error('Check backend/.env and make sure the MySQL service is running.');
  process.exit(1);
});

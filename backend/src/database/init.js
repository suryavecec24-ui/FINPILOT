
import 'dotenv/config';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const required = ['DB_HOST', 'DB_USER', 'DB_NAME'];

for (const k of required) {
  if (!process.env[k]) {
    throw new Error(`Missing ${k} in backend/.env`);
  }
}

const dbName = process.env.DB_NAME;

if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
  throw new Error('DB_NAME may contain only letters, numbers and underscores.');
}

let conn;

try {
  conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    allowPublicKeyRetrieval: true
  });

  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );

  await conn.changeUser({ database: dbName });

  const ddl = [
    `CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB`,

    `CREATE TABLE IF NOT EXISTS accounts (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(100) NOT NULL,
      account_type ENUM('cash','bank','wallet','credit') DEFAULT 'bank',
      balance DECIMAL(14,2) NOT NULL DEFAULT 0,
      currency CHAR(3) NOT NULL DEFAULT 'INR',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_accounts_user(user_id),
      CONSTRAINT fk_accounts_user
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`,

    `CREATE TABLE IF NOT EXISTS transactions (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      account_id BIGINT UNSIGNED NOT NULL,
      type ENUM('income','expense') NOT NULL,
      category VARCHAR(80) NOT NULL,
      description VARCHAR(255),
      amount DECIMAL(14,2) NOT NULL,
      transaction_date DATE NOT NULL,
      status ENUM('completed','planned') NOT NULL DEFAULT 'completed',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_tx_user_date(user_id,transaction_date),
      INDEX idx_tx_user_category(user_id,category),
      CONSTRAINT fk_tx_user
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_tx_account
        FOREIGN KEY(account_id) REFERENCES accounts(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB`,

    `CREATE TABLE IF NOT EXISTS budgets (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      category VARCHAR(80) NOT NULL,
      amount_limit DECIMAL(14,2) NOT NULL,
      month_key CHAR(7) NOT NULL,
      UNIQUE KEY uq_budget(user_id,category,month_key),
      CONSTRAINT fk_budget_user
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`,

    `CREATE TABLE IF NOT EXISTS savings_goals (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(120) NOT NULL,
      target_amount DECIMAL(14,2) NOT NULL,
      current_amount DECIMAL(14,2) NOT NULL DEFAULT 0,
      target_date DATE NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_goal_user
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`,

    `CREATE TABLE IF NOT EXISTS recurring_payments (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      title VARCHAR(120) NOT NULL,
      category VARCHAR(80) NOT NULL,
      amount DECIMAL(14,2) NOT NULL,
      frequency ENUM('weekly','monthly','yearly') DEFAULT 'monthly',
      next_due_date DATE NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_recurring_due(user_id,next_due_date),
      CONSTRAINT fk_recurring_user
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`
  ];

  for (const sql of ddl) {
    await conn.query(sql);
  }

  console.log(
    `Database '${dbName}' and all tables are ready. Existing data was preserved.`
  );

  if (process.env.SEED_DEMO === 'true') {
    const email = 'demo@example.com';

    const [u] = await conn.query(
      'SELECT id FROM users WHERE email=?',
      [email]
    );

    let id = u[0]?.id;

    if (!id) {
      const hash = await bcrypt.hash('DemoPass123!', 12);

      const [r] = await conn.query(
        'INSERT INTO users(name,email,password_hash) VALUES(?,?,?)',
        ['Demo User', email, hash]
      );

      id = r.insertId;
    }

    const [[ac]] = await conn.query(
      'SELECT id FROM accounts WHERE user_id=? LIMIT 1',
      [id]
    );

    let accountId = ac?.id;

    if (!accountId) {
      const [r] = await conn.query(
        'INSERT INTO accounts(user_id,name,account_type,balance) VALUES(?,?,?,?)',
        [id, 'Primary Bank', 'bank', 45000]
      );

      accountId = r.insertId;
    }

    const [[tx]] = await conn.query(
      'SELECT id FROM transactions WHERE user_id=? LIMIT 1',
      [id]
    );

    if (!tx) {
      await conn.query(
        `INSERT INTO transactions
        (user_id,account_id,type,category,description,amount,transaction_date,status)
        VALUES ?`,
        [[
          [
            id,
            accountId,
            'income',
            'Salary',
            'Monthly salary',
            50000,
            new Date().toISOString().slice(0, 10),
            'completed'
          ],
          [
            id,
            accountId,
            'expense',
            'Food',
            'Groceries',
            3200,
            new Date().toISOString().slice(0, 10),
            'completed'
          ]
        ]]
      );
    }

    console.log('Demo account ready: demo@example.com / DemoPass123!');
  }

} catch (e) {
  console.error('Database initialization failed:', e.message);
  process.exitCode = 1;

} finally {
  if (conn) {
    await conn.end();
  }
}

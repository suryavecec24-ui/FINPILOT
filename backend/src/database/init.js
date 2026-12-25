const [columns] = await conn.query(
  "SHOW COLUMNS FROM users LIKE 'profile_picture'"
);

if (columns.length === 0) {
  await conn.query(
    'ALTER TABLE users ADD COLUMN profile_picture VARCHAR(255) NULL'
  );

  console.log('Added profile_picture column to users table.');
}
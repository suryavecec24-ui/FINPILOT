
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs/promises';
import path from 'path';
import { pool } from '../config/db.js';

const uploadDirectory = path.join(
  process.cwd(),
  'uploads',
  'profiles'
);

async function removeProfileFile(profilePicture) {
  if (!profilePicture) return;

  const filename = path.basename(profilePicture);

  if (
    !profilePicture.startsWith('/uploads/profiles/') ||
    !filename
  ) {
    return;
  }

  try {
    await fs.unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

export async function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({
      message: 'Name, valid email and password (at least 8 characters) are required.'
    });
  }

  try {
    const hash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      'INSERT INTO users(name,email,password_hash) VALUES(?,?,?)',
      [name.trim(), email.toLowerCase().trim(), hash]
    );

    const token = jwt.sign(
      { id: result.insertId, email: email.toLowerCase().trim() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.status(201).json({
      token,
      user: {
        id: result.insertId,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        profile_picture: null
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      });
    }

    throw error;
  }
}

export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: 'Email and password are required.'
    });
  }

  const [rows] = await pool.query(
    'SELECT id,name,email,password_hash,profile_picture FROM users WHERE email=?',
    [email.toLowerCase().trim()]
  );

  if (
    !rows.length ||
    !await bcrypt.compare(password, rows[0].password_hash)
  ) {
    return res.status(401).json({
      message: 'Incorrect email or password.'
    });
  }

  const user = rows[0];

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      profile_picture: user.profile_picture
    }
  });
}

export async function me(req, res) {
  const [rows] = await pool.query(
    'SELECT id,name,email,created_at,profile_picture FROM users WHERE id=?',
    [req.user.id]
  );

  if (!rows.length) {
    return res.status(404).json({
      message: 'User not found'
    });
  }

  res.json({ user: rows[0] });
}

export async function updateProfile(req, res) {
  const { name } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({
      message: 'Name is required'
    });
  }

  await pool.query(
    'UPDATE users SET name=? WHERE id=?',
    [name.trim(), req.user.id]
  );

  const [rows] = await pool.query(
    'SELECT id,name,email,profile_picture FROM users WHERE id=?',
    [req.user.id]
  );

  res.json({
    message: 'Profile updated',
    user: rows[0]
  });
}

export async function uploadProfilePicture(req, res) {
  if (!req.file) {
    return res.status(400).json({
      message: 'Please select a profile picture.'
    });
  }

  const [rows] = await pool.query(
    'SELECT profile_picture FROM users WHERE id=?',
    [req.user.id]
  );

  if (!rows.length) {
    await fs.unlink(req.file.path);

    return res.status(404).json({
      message: 'User not found.'
    });
  }

  const newPicture = `/uploads/profiles/${req.file.filename}`;
  const oldPicture = rows[0].profile_picture;

  await pool.query(
    'UPDATE users SET profile_picture=? WHERE id=?',
    [newPicture, req.user.id]
  );

  await removeProfileFile(oldPicture);

  const [updatedRows] = await pool.query(
    'SELECT id,name,email,profile_picture FROM users WHERE id=?',
    [req.user.id]
  );

  res.json({
    message: 'Profile picture uploaded successfully.',
    user: updatedRows[0]
  });
}

export async function deleteProfilePicture(req, res) {
  const [rows] = await pool.query(
    'SELECT profile_picture FROM users WHERE id=?',
    [req.user.id]
  );

  if (!rows.length) {
    return res.status(404).json({
      message: 'User not found.'
    });
  }

  const oldPicture = rows[0].profile_picture;

  await pool.query(
    'UPDATE users SET profile_picture=NULL WHERE id=?',
    [req.user.id]
  );

  await removeProfileFile(oldPicture);

  const [updatedRows] = await pool.query(
    'SELECT id,name,email,profile_picture FROM users WHERE id=?',
    [req.user.id]
  );

  res.json({
    message: 'Profile picture removed successfully.',
    user: updatedRows[0]
  });
}

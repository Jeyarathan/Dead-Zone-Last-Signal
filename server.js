'use strict';
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, 'users.json');

app.use(express.json());
app.use((_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.get('/users.json', (_req, res) => res.status(403).end());
app.use(express.static(__dirname));

function loadDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return { users: {}, sessions: {} }; }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function hashPw(pw) {
  return crypto.createHash('sha256').update('dz_' + pw + '_salt').digest('hex');
}

function newToken() {
  return crypto.randomBytes(32).toString('hex');
}

app.post('/api/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Missing fields' });
  if (username.length < 3) return res.status(400).json({ error: 'Username must be 3+ characters' });
  if (password.length < 4) return res.status(400).json({ error: 'Password must be 4+ characters' });
  const db = loadDB();
  if (db.users[username]) return res.status(400).json({ error: 'Username already taken' });
  const token = newToken();
  const defaultData = { coins: 0, purchased: {}, slots: [null, null, null, null, null] };
  db.users[username] = { password: hashPw(password), ...defaultData };
  db.sessions[token] = username;
  saveDB(db);
  res.json({ token, username, data: defaultData });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const db = loadDB();
  const user = db.users[username];
  if (!user || user.password !== hashPw(password))
    return res.status(401).json({ error: 'Invalid username or password' });
  const token = newToken();
  db.sessions[token] = username;
  saveDB(db);
  res.json({ token, username, data: { coins: user.coins, purchased: user.purchased, slots: user.slots } });
});

app.post('/api/save', (req, res) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const db = loadDB();
  const username = db.sessions[token];
  if (!username) return res.status(401).json({ error: 'Not authenticated' });
  const { coins, purchased, slots } = req.body || {};
  if (coins !== undefined) db.users[username].coins = coins;
  if (purchased !== undefined) db.users[username].purchased = purchased;
  if (slots !== undefined) db.users[username].slots = slots;
  saveDB(db);
  res.json({ ok: true });
});

app.get('/api/me', (req, res) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const db = loadDB();
  const username = db.sessions[token];
  if (!username) return res.status(401).json({ error: 'Not authenticated' });
  const user = db.users[username];
  res.json({ username, data: { coins: user.coins, purchased: user.purchased, slots: user.slots } });
});

app.post('/api/logout', (req, res) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (token) {
    const db = loadDB();
    delete db.sessions[token];
    saveDB(db);
  }
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Dead Zone running on http://localhost:${PORT}`));

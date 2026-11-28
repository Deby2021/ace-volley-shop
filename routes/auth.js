// routes/auth.js
// Routes for registration, login, logout and "who is logged in".

const express = require('express');           // import Express
const bcrypt = require('bcryptjs');           // import bcrypt to hash and check passwords
const db = require('../db/database');         // import our database connection

const router = express.Router();              // create a router (a small group of routes)

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // regular expression to check the email format (text@text.text)

// POST /api/register -> create a new user
router.post('/register', (req, res) => {
  const name = (req.body.name || '').trim();                   // read the name from the form and remove spaces
  const email = (req.body.email || '').trim().toLowerCase();   // read the email, remove spaces, make it lower case
  const password = req.body.password || '';                    // read the password

  if (name.length < 2) {                                       // validation: name too short?
    return res.status(400).json({ error: 'Name must have at least 2 characters.' }); // 400 = bad request
  }
  if (!emailPattern.test(email)) {                             // validation: email format wrong?
    return res.status(400).json({ error: 'Please enter a valid email.' }); // stop and send the error
  }
  if (password.length < 6) {                                   // validation: password too short?
    return res.status(400).json({ error: 'Password must have at least 6 characters.' }); // stop and send the error
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email); // SELECT: is this email already in the database?
  if (existing) {                                              // if yes...
    return res.status(409).json({ error: 'This email is already registered.' }); // 409 = conflict
  }

  const hash = bcrypt.hashSync(password, 10);                  // HASH the password (10 salt rounds)
  const result = db                                            // INSERT the new user into the database
    .prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)') // "?" placeholders stop SQL injection
    .run(name, email, hash);                                   // run it with the real values (hash, not password)

  res.status(201).json({ message: 'Account created! You can log in now.', id: Number(result.lastInsertRowid) }); // 201 = created; send the new user id
});

// POST /api/login -> check email + password
router.post('/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();   // read the email
  const password = req.body.password || '';                    // read the password

  if (!email || !password) {                                   // validation: both fields are required
    return res.status(400).json({ error: 'Email and password are required.' }); // stop and send the error
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email); // SELECT the user with this email

  if (!user || !bcrypt.compareSync(password, user.password)) { // user not found OR password does not match the hash
    return res.status(401).json({ error: 'Wrong email or password.' }); // 401 = unauthorised
  }

  req.session.user = { id: user.id, name: user.name, email: user.email }; // save the user in the session (browser gets a cookie)
  res.json({ message: `Welcome back, ${user.name}!`, user: req.session.user }); // send success message
});

// POST /api/logout -> end the session
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out.' })); // delete the session, then answer
});

// GET /api/me -> tell the website who is logged in
router.get('/me', (req, res) => {
  res.json({ user: req.session.user || null }); // send the user, or null if nobody is logged in
});

module.exports = router; // export the router so server.js can use it
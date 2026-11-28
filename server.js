// server.js
// The main file: it starts the Express server. Run it with: npm start

const express = require('express');          // import Express (web framework for Node.js)
const session = require('express-session');  // import sessions (to remember who is logged in)
const path = require('path');                // import Node's "path" tool
const authRoutes = require('./routes/auth');   // routes for register / login / logout
const productRoutes = require('./routes/products');   // routes for products
const orderRoutes = require('./routes/orders');   // routes for orders (checkout)
const app = express();   // create the Express application
const PORT = 3000;       // the server will run on port 3000

// ---------- Middleware (runs for every request) ----------
app.use(express.json());                                  // read JSON data sent by the browser
app.use(express.static(path.join(__dirname, 'public')));  // send the files in /public (HTML, CSS, JS, images)

app.use(session({                       // turn on sessions
  secret: 'ace-volley-shop-secret',     // secret key used to sign the session cookie
  resave: false,                        // do not save the session again if nothing changed
  saveUninitialized: false,             // do not create empty sessions
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 }  // JavaScript cannot read the cookie; it lasts 1 hour
}));

// ---------- API routes ----------
app.use('/api', authRoutes);                   // /api/register, /api/login, /api/logout, /api/me
app.use('/api/products', productRoutes);   // /api/products and /api/products/:id
app.use('/api/orders', orderRoutes);   // /api/orders
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));  // any other /api route -> 404

// ---------- Error handler ----------
app.use((err, req, res, next) => {   // Express calls this when something crashes
  console.error(err);                // show the error in the terminal
  res.status(500).json({ error: 'Something went wrong on the server.' });  // 500 = server error
});

app.listen(PORT, () => {             // start the server
  console.log(`Ace Volley Shop running at http://localhost:${PORT}`);  // message in the terminal
});
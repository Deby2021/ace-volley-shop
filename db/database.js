// db/database.js
// This file connects to the SQLite database, creates the tables and adds the products.
// SQLite keeps the whole database in ONE file: db/shop.db (it is created automatically).

const { DatabaseSync } = require('node:sqlite'); // import SQLite, which is built into Node.js (no install needed)
const path = require('path');                    // import Node's "path" tool to build file paths

const db = new DatabaseSync(path.join(__dirname, 'shop.db')); // open the database file (create it if it does not exist)
db.exec('PRAGMA foreign_keys = ON');                          // turn ON foreign keys so links between tables are checked

// ---------- 1. CREATE TABLES ----------
db.exec(`
  CREATE TABLE IF NOT EXISTS users (                      -- table for registered users
    id         INTEGER PRIMARY KEY AUTOINCREMENT,         -- unique number for each user (1, 2, 3...)
    name       TEXT NOT NULL,                             -- user's name (required)
    email      TEXT NOT NULL UNIQUE,                      -- user's email (required, cannot repeat)
    password   TEXT NOT NULL,                             -- bcrypt HASH of the password, never the real password
    created_at TEXT DEFAULT CURRENT_TIMESTAMP             -- date/time the account was created
  );

  CREATE TABLE IF NOT EXISTS products (                   -- table for the products in the shop
    id          INTEGER PRIMARY KEY AUTOINCREMENT,        -- unique number for each product
    name        TEXT NOT NULL,                            -- product name
    description TEXT NOT NULL,                            -- short description
    price       REAL NOT NULL,                            -- price in euro (REAL = decimal number)
    image       TEXT NOT NULL                             -- path to the product picture
  );

  CREATE TABLE IF NOT EXISTS orders (                     -- table for orders (one row per checkout)
    id         INTEGER PRIMARY KEY AUTOINCREMENT,         -- unique order number
    user_id    INTEGER NOT NULL,                          -- which user placed the order
    total      REAL NOT NULL,                             -- total price of the order
    address    TEXT NOT NULL,                             -- delivery address
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,            -- date/time of the order
    FOREIGN KEY (user_id) REFERENCES users(id)            -- user_id must exist in the users table
  );

  CREATE TABLE IF NOT EXISTS order_items (                -- table for the products inside each order
    id         INTEGER PRIMARY KEY AUTOINCREMENT,         -- unique number for each line
    order_id   INTEGER NOT NULL,                          -- which order this line belongs to
    product_id INTEGER NOT NULL,                          -- which product was bought
    quantity   INTEGER NOT NULL,                          -- how many units
    price      REAL NOT NULL,                             -- price of one unit at the time of the order
    FOREIGN KEY (order_id)   REFERENCES orders(id),       -- order_id must exist in the orders table
    FOREIGN KEY (product_id) REFERENCES products(id)      -- product_id must exist in the products table
  );
`);

// ---------- 2. INSERT PRODUCTS (only the first time) ----------
const count = db.prepare('SELECT COUNT(*) AS total FROM products').get().total; // count how many products already exist

if (count === 0) {                                        // if the table is empty (first time the app runs)...
  const insert = db.prepare(                              // prepare an INSERT query; "?" are safe placeholders
    'INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)'
  );

  const products = [                                      // list of products: [name, description, price, image]
    ['Pro Match Volleyball', 'Official size 5 ball with a soft touch cover. Great control for indoor matches.', 49.99, 'images/ball.svg'],
    ['Court Jump Shoes', 'Light indoor shoes with a gum sole for fast moves and strong jumps.', 89.90, 'images/shoes.svg'],
    ['Knee Pads (pair)', 'Soft foam knee pads that protect you when you dive for the ball.', 19.50, 'images/kneepads.svg'],
    ['Team Jersey', 'Breathable jersey in green and yellow. Dry-fit fabric.', 34.00, 'images/jersey.svg'],
    ['Sports Backpack', 'Big backpack with a ball net and a separate pocket for shoes.', 39.95, 'images/bag.svg'],
    ['Training Net', 'Portable net for training in the park or at the beach. Easy to set up.', 74.99, 'images/net.svg']
  ];

  products.forEach(p => insert.run(...p));                // run the INSERT once for each product
  console.log('Products added to the database.');         // show a message in the terminal
}

module.exports = db; // export the connection so other files can use it
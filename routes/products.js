// routes/products.js
// Routes that send product information from the database to the website.

const express = require('express');       // import Express
const db = require('../db/database');     // import our database connection

const router = express.Router();          // create a router

// GET /api/products -> all products
router.get('/', (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY id').all(); // SELECT every product from the database
  res.json(products);                                                      // send them to the browser as JSON
});

// GET /api/products/:id -> one product (":id" is a number in the URL, e.g. /api/products/2)
router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id); // SELECT one product by id
  if (!product) {                                                // if it does not exist...
    return res.status(404).json({ error: 'Product not found.' }); // 404 = not found
  }
  res.json(product);                                             // send the product
});

module.exports = router; // export the router
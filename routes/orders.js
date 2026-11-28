// routes/orders.js
// Checkout: saves the order in the database (simulated payment, no real money).

const express = require('express');       // import Express
const db = require('../db/database');     // import our database connection

const router = express.Router();          // create a router

// Middleware: a function that runs BEFORE the route. Only logged-in users can continue.
function requireLogin(req, res, next) {
    if (!req.session.user) {                                                    // no user in the session?
        return res.status(401).json({ error: 'Please log in to place an order.' }); // stop here with 401
    }
    next();                                                                     // user is logged in -> go to the route
}

// POST /api/orders -> place an order
// The browser sends: { items: [{ id, quantity }], address: "..." }
router.post('/', requireLogin, (req, res) => {
    const items = Array.isArray(req.body.items) ? req.body.items : []; // read the basket items (must be a list)
    const address = (req.body.address || '').trim();                   // read the delivery address

    if (items.length === 0) {                                          // validation: empty basket?
        return res.status(400).json({ error: 'Your basket is empty.' }); // stop and send the error (400)
    }
    if (address.length < 5) {                                          // validation: address too short?
        return res.status(400).json({ error: 'Please enter a delivery address.' }); // stop and send the error (400)
    }

    const getProduct = db.prepare('SELECT id, name, price FROM products WHERE id = ?'); // query to get the REAL price from the database
    let total = 0;                                                     // start the total at zero
    const lines = [];                                                  // list to keep each checked product

    for (const item of items) {
        const quantity = Number(item.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
            return res.status(400).json({ error: 'Quantity must be between 1 and 10.' });
        }
        const product = getProduct.get(item.id);
        if (!product) {
            return res.status(400).json({ error: 'Product not found.' });
        }
        total += product.price * quantity;
        lines.push({ product, quantity });
    }
    total = Math.round(total * 100) / 100;                             // round the total to 2 decimal places

    db.exec('BEGIN');                                                  // start a transaction = all inserts work, or none of them
    try {                                                              // try to save everything
        const order = db                                                 // INSERT the order
            .prepare('INSERT INTO orders (user_id, total, address) VALUES (?, ?, ?)') // "?" = safe placeholders
            .run(req.session.user.id, total, address);                     // use the id of the logged-in user
        const orderId = Number(order.lastInsertRowid);                   // the number of the new order

        const insertItem = db.prepare(                                   // prepare the INSERT for each product line
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)' // 4 values for each line
        );
        lines.forEach(l => insertItem.run(orderId, l.product.id, l.quantity, l.product.price)); // INSERT every line

        db.exec('COMMIT');                                               // everything worked -> save it for real
        res.status(201).json({ message: 'Order placed successfully!', orderId, total }); // send confirmation to the browser
    } catch (error) {                                                  // something failed...
        db.exec('ROLLBACK');                                             // undo everything from this order
        throw error;                                                     // send the error to the error handler in server.js
    }
});

// GET /api/orders -> list the orders of the logged-in user
router.get('/', requireLogin, (req, res) => {
    const orders = db                                                  // SELECT this user's orders, newest first
        .prepare('SELECT id, total, created_at FROM orders WHERE user_id = ? ORDER BY id DESC') // the SQL query
        .all(req.session.user.id);                                       // run it with the id of the logged-in user
    res.json(orders);                                                  // send them as JSON
});

module.exports = router; // export the router
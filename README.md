# Ace Volley Shop 🏐

A simple e-commerce website for volleyball gear, made for the **CA2 – Full Stack Website** assessment (Web Development, H.Dip. in Computing, CCT College Dublin).

**Student:** Debora Cristina Cabrera de Paula – 2026233
**Lecturer:** Taufique Ahmed

## Features

- **Register and login** – passwords are stored as **bcrypt hashes**, never as plain text. Validation in the browser **and** on the server.
- **Product catalogue** – 6 products (name, image, description, price) read from the **SQLite database**.
- **Shopping basket** – add, change quantity (1–10) and remove products. The total is calculated automatically. The basket is saved in the browser (`localStorage`).
- **Checkout** – only for logged-in users. Shows the products and the total, asks for the delivery address and shows a **confirmation message** with the order number. No real payment.
- **Security** – SQL queries use `?` placeholders (stops SQL injection); the server reads prices from the database and calculates the total itself (the browser only sends product id and quantity); each order is saved in a **transaction**.
- **Responsive and accessible** – mobile menu, semantic HTML, labels on every field, keyboard focus styles, good colour contrast and support for "reduce motion".

## Technologies

| Part | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (fetch API, localStorage) |
| Backend | Node.js, Express 5, express-session |
| Database | SQLite (built-in `node:sqlite` module) |
| Security | bcryptjs (password hashing) |

## How to run

Requirements: **Node.js 22.13 or newer**.

```bash
npm install
npm start
```

Then open **http://localhost:3000** in the browser.

The database file (`db/shop.db`) is created automatically the first time the server starts, with the tables and the 6 products.

## Project structure

```
ace-volley-shop/
├── server.js            Express server (middleware, sessions, routes, error handler)
├── db/database.js       SQLite connection, tables and product data
├── routes/
│   ├── auth.js          POST /api/register, POST /api/login, POST /api/logout, GET /api/me
│   ├── products.js      GET /api/products, GET /api/products/:id
│   └── orders.js        POST /api/orders (login required)
└── public/              Frontend (HTML pages, css/style.css, js/, images/)
```

## API

| Method | Route | Description |
|---|---|---|
| POST | `/api/register` | Create an account (name, email, password) |
| POST | `/api/login` | Log in and start a session |
| POST | `/api/logout` | End the session |
| GET | `/api/me` | Who is logged in (or `null`) |
| GET | `/api/products` | All products |
| GET | `/api/products/:id` | One product |
| POST | `/api/orders` | Place an order (address + items with id and quantity) |

## Database

- `users` – id, name, email (unique), password (bcrypt hash), created_at
- `products` – id, name, description, price, image
- `orders` – id, user_id → users, total, address, created_at
- `order_items` – id, order_id → orders, product_id → products, quantity, price

## Images

All product images and the logo are original SVG illustrations made for this project.
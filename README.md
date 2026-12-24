# Raj Collection's

Full-stack online clothing store (MERN) with Razorpay online payment, Cash on Delivery, and an admin panel.

**Live:** https://raj-collections.vercel.app/

## Features

**Customer**
- Product listing with category filter, search and sort
- Product page with size selection and live stock ("Sirf 2 bache hain", "Sold out")
- Cart (saved in localStorage), shipping and COD charges
- Signup / login (JWT), protected routes
- Checkout with address validation, online payment (Razorpay) or Cash on Delivery
- My Orders with progress tracker, pay-again for pending payments, cancel order

**Admin**
- Dashboard: revenue, today's orders, order counts by status, low-stock alerts
- Orders list with status updates (Confirmed → Shipped → Delivered), cancel with automatic restock
- Products: add / edit / delete, per-size stock, photo upload to Cloudinary

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Context API
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Payments:** Razorpay (server-side order creation, HMAC signature verification, webhook)
- **Images:** Cloudinary
- **Security:** bcrypt password hashing, JWT, role checks on the server, helmet, rate limiting, CORS allow-list, input validation

## Things I built carefully

- **Prices are never trusted from the browser.** The server recalculates every order total from the database.
- **Atomic stock reservation:** stock is reduced with a single conditional `$inc` update, so two customers cannot buy the last piece together. Cancelled and expired orders return stock.
- **Payment safety:** the Razorpay signature is verified on the server, and a webhook marks the order paid even if the customer closes the browser.
- **Admin routes are protected on the server** (the role is read from the database, not from the token).

## Run locally

Requirements: Node.js 20+, a MongoDB Atlas database, Razorpay test keys, a Cloudinary account.

```bash
# frontend
npm install
cp .env.example .env
npm run dev

# backend (new terminal)
cd server
npm install
cp .env.example .env     # fill in your values
npm run dev
```

Make yourself an admin: `npm run make-admin -- your@email.com` (inside `server/`).

## Scripts (server)

| Command | What it does |
|---|---|
| `npm run dev` | Start with nodemon |
| `npm start` | Start for production |
| `npm run make-admin -- email` | Give a user the admin role |
| `npm run test-webhook -- order_id` | Send a signed test webhook locally |

## Project structure

```
src/            React app (components, pages, context, hooks)
server/         Express API (models, routes, middleware)
```
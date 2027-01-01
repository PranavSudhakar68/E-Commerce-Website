# ShopEasy Backend

A simple Node.js backend for the ShopEasy e-commerce website.

## Features

- RESTful API for products and cart management
- In-memory cart storage (for demo purposes)
- Product search and filtering
- Static file serving for the frontend

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Server

Start the development server:
```bash
npm run dev
```

Or start the production server:
```bash
npm start
```

The server will run on `http://localhost:3000`.

## API Endpoints

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/category/:category` - Get products by category
- `GET /api/products/search/:query` - Search products

### Cart

- `GET /api/cart/:userId` - Get user's cart
- `POST /api/cart/:userId/add` - Add item to cart
  - Body: `{ "productId": "p1", "quantity": 1 }`
- `PUT /api/cart/:userId/update/:productId` - Update item quantity
  - Body: `{ "quantity": 2 }`
- `DELETE /api/cart/:userId/remove/:productId` - Remove item from cart
- `DELETE /api/cart/:userId` - Clear cart

### Checkout

- `POST /api/checkout/:userId` - Process checkout

## Notes

- This is a demo backend with in-memory storage. In production, use a proper database.
- Cart data is stored in memory and will be lost when the server restarts.
- For simplicity, all carts use a demo user ID. In a real app, implement authentication.
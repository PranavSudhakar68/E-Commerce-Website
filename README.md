# ShopEasy - E-Commerce Website

ShopEasy is a modern, lightweight, fully-featured demo e-commerce web application. It includes a responsive CSS-styled frontend and a Node.js/Express backend that handles product management, dynamic search/filters, cart actions, and checkout processing.

---

## 🏗️ Project Architecture

The project is split into the frontend client and the backend server:

```
Website/
├── css/
│   └── styles.css          # Frontend layout and design rules
├── js/
│   ├── main.js             # Main product list, filters, and add-to-cart logic
│   └── cart.js             # Cart management, updates, and checkout flow
├── backend/
│   ├── server.js           # Express API server serving products & cart endpoints
│   ├── package.json        # Node dependencies and execution scripts
│   └── README.md           # Backend-specific documentation
├── Images/                 # Media assets (product images, banners)
├── index.html              # Main homepage & product browser
├── cart.html               # Shopping cart details & checkout interface
└── README.md               # Main project overview (This file)
```

---

## ✨ Features

### Frontend (Client-side)
- **Responsive Web Design**: Clean, modern styling using semantic HTML5 and vanilla CSS.
- **Dynamic Product Loading**: Fetches products directly from the API and displays them dynamically.
- **Search & Filtering**: Search products by name/description and filter by category in real-time.
- **Interactive Shopping Cart**: Add, update, and remove items with persistent updates to the backend.
- **Interactive Toast Notifications**: Action feedback for users when items are added/modified.

### Backend (Server-side)
- **RESTful API**: Fast and modular endpoints for retrieving products, searching, and managing individual cart states.
- **In-Memory Storage**: Lightweight local memory state management for demonstration purposes.
- **Cross-Origin Resource Sharing (CORS)** enabled to allow development across frontend and backend environments.

---

## 🚀 Setup & Installation

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16.0.0 or higher recommended).

### Steps

1. **Clone the repository** (or open the project directory in your terminal):
   ```bash
   cd Website
   ```

2. **Navigate to the Backend Directory and Install Dependencies**:
   ```bash
   cd backend
   ```
   Install the Node packages:
   ```bash
   npm install
   ```

3. **Start the server**:
   - **Development mode** (runs with `nodemon` for auto-reloading):
     ```bash
     npm run dev
     ```
   - **Production mode**:
     ```bash
     npm start
     ```

4. **Launch the Frontend**:
   The server runs on `http://localhost:3000`. By default, the server serves static files, or you can open `index.html` directly in your browser.

---

## 🔌 API Endpoints Summary

For details, refer to the [Backend README](file:///c:/Users/prana/OneDrive/Desktop/Website/backend/README.md).

### Products
* `GET /api/products` - Retrieve all products.
* `GET /api/products/:id` - Retrieve a single product.
* `GET /api/products/category/:category` - Retrieve products by category.
* `GET /api/products/search/:query` - Search products by keyword.

### Cart
* `GET /api/cart/:userId` - Retrieve items in a user's cart.
* `POST /api/cart/:userId/add` - Add an item to the cart.
* `PUT /api/cart/:userId/update/:productId` - Update item quantity.
* `DELETE /api/cart/:userId/remove/:productId` - Remove an item from the cart.
* `DELETE /api/cart/:userId` - Empty the cart.

### Checkout
* `POST /api/checkout/:userId` - Complete checkout.

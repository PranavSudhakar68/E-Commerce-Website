const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from the root directory
app.use(express.static(path.join(__dirname, '..')));

// Product data (in a real app, this would come from a database)
const products = [
  { id: 'p1', name: 'Classic White T-Shirt', price: 299, image: 'Images/white.webp', category: 'Clothing' },
  { id: 'p2', name: 'Blue Denim Jeans', price: 1299, image: 'Images/denim-jeans.webp', category: 'Clothing' },
  { id: 'p3', name: 'Stylish Sneakers', price: 2499, image: 'Images/stylish-sneakers.webp', category: 'Footwear' },
  { id: 'p4', name: 'Leather Wallet', price: 799, image: 'Images/leather-wallet.webp', category: 'Accessories' },
  { id: 'p5', name: 'Sports Watch', price: 1999, image: 'Images/sports-watch.webp', category: 'Accessories' },
  { id: 'p6', name: 'Summer Dress', price: 1499, image: 'Images/Summer Dress.webp', category: 'Clothing' },
  { id: 'p7', name: 'Running Shoes', price: 2799, image: 'Images/Running Shoes.jpeg', category: 'Footwear' },
  { id: 'p8', name: 'Casual Cap', price: 399, image: 'Images/Casual Cap.webp', category: 'Accessories' }
];

// API Routes

// Get all products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// Get products by category
app.get('/api/products/category/:category', (req, res) => {
  const category = req.params.category;
  const filteredProducts = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  res.json(filteredProducts);
});

// Search products
app.get('/api/products/search/:query', (req, res) => {
  const query = req.params.query.toLowerCase();
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query)
  );
  res.json(filteredProducts);
});

// Cart management (simple in-memory storage for demo)
// In a real app, you'd use sessions or a database
let carts = {}; // userId -> cart array

// Get cart for a user (using a simple userId for demo)
app.get('/api/cart/:userId', (req, res) => {
  const userId = req.params.userId;
  const cart = carts[userId] || [];
  res.json(cart);
});

// Add item to cart
app.post('/api/cart/:userId/add', (req, res) => {
  const userId = req.params.userId;
  const { productId, quantity = 1 } = req.body;

  if (!carts[userId]) {
    carts[userId] = [];
  }

  const product = products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const existingItem = carts[userId].find(item => item.id === productId);
  if (existingItem) {
    existingItem.qty += quantity;
  } else {
    carts[userId].push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: quantity
    });
  }

  res.json({ message: 'Item added to cart', cart: carts[userId] });
});

// Update cart item quantity
app.put('/api/cart/:userId/update/:productId', (req, res) => {
  const { userId, productId } = req.params;
  const { quantity } = req.body;

  if (!carts[userId]) {
    return res.status(404).json({ error: 'Cart not found' });
  }

  const item = carts[userId].find(item => item.id === productId);
  if (!item) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  item.qty = quantity;
  if (item.qty <= 0) {
    carts[userId] = carts[userId].filter(item => item.id !== productId);
  }

  res.json({ message: 'Cart updated', cart: carts[userId] });
});

// Remove item from cart
app.delete('/api/cart/:userId/remove/:productId', (req, res) => {
  const { userId, productId } = req.params;

  if (!carts[userId]) {
    return res.status(404).json({ error: 'Cart not found' });
  }

  carts[userId] = carts[userId].filter(item => item.id !== productId);

  res.json({ message: 'Item removed from cart', cart: carts[userId] });
});

// Clear cart
app.delete('/api/cart/:userId', (req, res) => {
  const userId = req.params.userId;
  carts[userId] = [];
  res.json({ message: 'Cart cleared', cart: carts[userId] });
});

// Checkout (dummy implementation)
app.post('/api/checkout/:userId', (req, res) => {
  const userId = req.params.userId;
  const cart = carts[userId] || [];

  if (cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  // In a real app, process payment, create order, etc.
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Clear cart after checkout
  carts[userId] = [];

  res.json({
    message: 'Checkout successful',
    orderId: 'ORD-' + Date.now(),
    total: total,
    items: cart.length
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
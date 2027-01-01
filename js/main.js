// main.js — Home page interactions

// API base URL
const API_BASE = 'http://localhost:3000/api';
const USER_ID = 'demo-user'; // In a real app, this would be from authentication

// Keys (keeping localStorage as fallback)
const CART_KEY = 'shop_cart_v1';

// DOM Elements
const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const cartCountEl = document.getElementById('cartCount');
const toast = document.getElementById('toast');

// Global products array
let PRODUCTS = [];

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadProducts();
  populateCategories();
  renderProducts(PRODUCTS);
  updateCartCount();
  attachListeners();
});

async function loadProducts() {
  try {
    const response = await fetch(`${API_BASE}/products`);
    if (response.ok) {
      PRODUCTS = await response.json();
    } else {
      // Fallback to hardcoded products if API fails
      console.warn('API failed, using fallback products');
      PRODUCTS = [
        { id: 'p1', name: 'Classic White T-Shirt', price: 299, image: 'Images/white.webp', category: 'Clothing' },
        { id: 'p2', name: 'Blue Denim Jeans', price: 1299, image: 'Images/denim-jeans.webp', category: 'Clothing' },
        { id: 'p3', name: 'Stylish Sneakers', price: 2499, image: 'Images/stylish-sneakers.webp', category: 'Footwear' },
        { id: 'p4', name: 'Leather Wallet', price: 799, image: 'Images/leather-wallet.webp', category: 'Accessories' },
        { id: 'p5', name: 'Sports Watch', price: 1999, image: 'Images/sports-watch.webp', category: 'Accessories' },
        { id: 'p6', name: 'Summer Dress', price: 1499, image: 'Images/Summer Dress.webp', category: 'Clothing' },
        { id: 'p7', name: 'Running Shoes', price: 2799, image: 'Images/Running Shoes.jpeg', category: 'Footwear' },
        { id: 'p8', name: 'Casual Cap', price: 399, image: 'Images/Casual Cap.webp', category: 'Accessories' }
      ];
    }
  } catch (error) {
    console.error('Error loading products:', error);
    // Use fallback
    PRODUCTS = [
      { id: 'p1', name: 'Classic White T-Shirt', price: 299, image: 'Images/white.webp', category: 'Clothing' },
      { id: 'p2', name: 'Blue Denim Jeans', price: 1299, image: 'Images/denim-jeans.webp', category: 'Clothing' },
      { id: 'p3', name: 'Stylish Sneakers', price: 2499, image: 'Images/stylish-sneakers.webp', category: 'Footwear' },
      { id: 'p4', name: 'Leather Wallet', price: 799, image: 'Images/leather-wallet.webp', category: 'Accessories' },
      { id: 'p5', name: 'Sports Watch', price: 1999, image: 'Images/sports-watch.webp', category: 'Accessories' },
      { id: 'p6', name: 'Summer Dress', price: 1499, image: 'Images/Summer Dress.webp', category: 'Clothing' },
      { id: 'p7', name: 'Running Shoes', price: 2799, image: 'Images/Running Shoes.jpeg', category: 'Footwear' },
      { id: 'p8', name: 'Casual Cap', price: 399, image: 'Images/Casual Cap.webp', category: 'Accessories' }
    ];
  }
}

function attachListeners() {
  searchInput.addEventListener('input', onFilterChange);
  categorySelect.addEventListener('change', onFilterChange);
}

function populateCategories() {
  const categories = ['All', ...new Set(PRODUCTS.map(p => p.category))];
  categorySelect.innerHTML = categories.map(cat => {
    const val = cat === 'All' ? 'all' : cat;
    return `<option value="${val}">${cat}</option>`;
  }).join('');
}

function onFilterChange() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;
  const filtered = PRODUCTS.filter(p => {
    const matchesName = p.name.toLowerCase().includes(q);
    const matchesCat = (cat === 'all') || (p.category === cat);
    return matchesName && matchesCat;
  });
  renderProducts(filtered);
}

function renderProducts(list) {
  if (!list.length) {
    productGrid.innerHTML = `<div class="empty">No products found</div>`;
    return;
  }
  productGrid.innerHTML = list.map(p => productCardHTML(p)).join('');
  // attach add-to-cart listeners
  productGrid.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.dataset.id;
      addToCart(id, btn);
    });
  });
}

function productCardHTML(p){
  return `
    <article class="card">
      <div class="img-wrap"><img src="${p.image}" alt="${escapeHtml(p.name)}"></div>
      <div class="meta">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="muted">${escapeHtml(p.category)}</p>
        <div class="price-row">
          <strong>₹${p.price}</strong>
          <button class="btn add-to-cart" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>`;
}

function addToCart(productId, btnEl){
  // Try API first, fallback to localStorage
  fetch(`${API_BASE}/cart/${USER_ID}/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity: 1 })
  })
  .then(response => {
    if (response.ok) {
      return response.json();
    } else {
      throw new Error('API failed');
    }
  })
  .then(data => {
    updateCartCount();
    showToast('Added to cart');
    // Button visual feedback
    btnEl.textContent = 'Added ✓';
    btnEl.disabled = true;
    setTimeout(() => { btnEl.textContent = 'Add to Cart'; btnEl.disabled = false; }, 900);
  })
  .catch(error => {
    console.warn('API failed, using localStorage fallback:', error);
    // Fallback to localStorage
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return showToast('Product not found');

    const cart = getCart();
    const existing = cart.find(i => i.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
    }
    setCart(cart);
    updateCartCount();

    // Button visual feedback
    btnEl.textContent = 'Added ✓';
    btnEl.disabled = true;
    setTimeout(() => { btnEl.textContent = 'Add to Cart'; btnEl.disabled = false; }, 900);

    showToast('Added to cart');
  });
}

function getCart(){
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
}

function setCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount(){
  fetch(`${API_BASE}/cart/${USER_ID}`)
    .then(response => response.json())
    .then(cart => {
      const totalItems = cart.reduce((s,i) => s + i.qty, 0);
      cartCountEl.textContent = totalItems;
    })
    .catch(error => {
      console.warn('API failed, using localStorage fallback:', error);
      // Fallback to localStorage
      const cart = getCart();
      const totalItems = cart.reduce((s,i) => s + i.qty, 0);
      cartCountEl.textContent = totalItems;
    });
}

// Tiny toast helper
let toastTimer = null;
function showToast(msg){
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

// Utility to avoid XSS when injecting names in HTML
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]);
}

// Expose updateCount so cart page can notify (not strictly needed here but useful)
window.__updateCartCount = updateCartCount;
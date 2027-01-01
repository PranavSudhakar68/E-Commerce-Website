// cart.js — Cart page interactions
const API_BASE = 'http://localhost:3000/api';
const USER_ID = 'demo-user'; // In a real app, this would be from authentication
const CART_KEY = 'shop_cart_v1';
const cartContainer = document.getElementById('cartContainer');
const cartSummary = document.getElementById('cartSummary');
const toast = document.getElementById('toast');

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
});

function getCart(){
  try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }catch(e){return []}
}
function setCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); if (window.__updateCartCount) window.__updateCartCount(); }

function renderCart(){
  fetch(`${API_BASE}/cart/${USER_ID}`)
    .then(response => response.json())
    .then(cart => {
      if (!cart.length){
        cartContainer.innerHTML = `<div class="empty">Your cart is empty. <br><a href="index.html">Continue shopping</a></div>`;
        cartSummary.innerHTML = '';
        return;
      }

      cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${escapeHtml(item.name)}">
          <div style="flex:1">
            <h3 style="margin:0;font-size:1rem">${escapeHtml(item.name)}</h3>
            <p class="muted" style="margin:6px 0">Price: ₹${item.price}</p>
            <div style="display:flex;align-items:center;gap:1rem">
              <div class="qty-controls">
                <button class="qty-decrease" aria-label="Decrease">-</button>
                <span class="qty">${item.qty}</span>
                <button class="qty-increase" aria-label="Increase">+</button>
              </div>
              <button class="btn secondary remove-item">Remove</button>
            </div>
          </div>
          <div style="margin-left:12px;font-weight:700">₹${item.qty * item.price}</div>
        </div>
      `).join('');

      attachCartItemListeners();
      renderSummary(cart);
    })
    .catch(error => {
      console.warn('API failed, using localStorage fallback:', error);
      // Fallback to localStorage
      const cart = getCart();
      if (!cart.length){
        cartContainer.innerHTML = `<div class="empty">Your cart is empty. <br><a href="index.html">Continue shopping</a></div>`;
        cartSummary.innerHTML = '';
        return;
      }

      cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${escapeHtml(item.name)}">
          <div style="flex:1">
            <h3 style="margin:0;font-size:1rem">${escapeHtml(item.name)}</h3>
            <p class="muted" style="margin:6px 0">Price: ₹${item.price}</p>
            <div style="display:flex;align-items:center;gap:1rem">
              <div class="qty-controls">
                <button class="qty-decrease" aria-label="Decrease">-</button>
                <span class="qty">${item.qty}</span>
                <button class="qty-increase" aria-label="Increase">+</button>
              </div>
              <button class="btn secondary remove-item">Remove</button>
            </div>
          </div>
          <div style="margin-left:12px;font-weight:700">₹${item.qty * item.price}</div>
        </div>
      `).join('');

      attachCartItemListeners();
      renderSummary(cart);
    });
}

function attachCartItemListeners(){
  cartContainer.querySelectorAll('.cart-item').forEach(el => {
    const id = el.dataset.id;
    el.querySelector('.qty-increase').addEventListener('click', () => changeQty(id, 1));
    el.querySelector('.qty-decrease').addEventListener('click', () => changeQty(id, -1));
    el.querySelector('.remove-item').addEventListener('click', () => removeItem(id));
  });
}

function changeQty(id, delta){
  fetch(`${API_BASE}/cart/${USER_ID}`)
    .then(response => response.json())
    .then(cart => {
      const item = cart.find(i => i.id === id);
      if (!item) return;
      item.qty += delta;
      if (item.qty < 1) item.qty = 1;

      // Update via API
      return fetch(`${API_BASE}/cart/${USER_ID}/update/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: item.qty })
      });
    })
    .then(() => {
      renderCart();
      showToast('Cart updated');
    })
    .catch(error => {
      console.warn('API failed, using localStorage fallback:', error);
      // Fallback
      const cart = getCart();
      const item = cart.find(i => i.id === id);
      if (!item) return;
      item.qty += delta;
      if (item.qty < 1) item.qty = 1;
      setCart(cart);
      renderCart();
      showToast('Cart updated');
    });
}

function removeItem(id){
  fetch(`${API_BASE}/cart/${USER_ID}/remove/${id}`, {
    method: 'DELETE'
  })
  .then(() => {
    renderCart();
    showToast('Item removed');
  })
  .catch(error => {
    console.warn('API failed, using localStorage fallback:', error);
    // Fallback
    let cart = getCart();
    cart = cart.filter(i => i.id !== id);
    setCart(cart);
    renderCart();
    showToast('Item removed');
  });
}

function renderSummary(cart){
  const subtotal = cart.reduce((s,i) => s + i.price * i.qty, 0);
  const itemCount = cart.reduce((s,i) => s + i.qty, 0);
  cartSummary.innerHTML = `
    <h3>Order Summary</h3>
    <p class="muted">Items: ${itemCount}</p>
    <p style="font-size:1.25rem;font-weight:700">Total: ₹${subtotal}</p>
    <button class="btn" id="checkoutBtn">Proceed to Checkout</button>
  `;
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    fetch(`${API_BASE}/checkout/${USER_ID}`, {
      method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
      showToast(`Checkout successful! Order ID: ${data.orderId}`);
      renderCart(); // Refresh cart
    })
    .catch(error => {
      console.error('Checkout failed:', error);
      showToast('Checkout failed — demo only');
    });
  });
}

let toastTimer = null;
function showToast(msg){
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]);
}
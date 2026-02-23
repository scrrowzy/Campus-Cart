/* ==================== CART STATE ==================== */
let cart = [];

/* ==================== CART FUNCTIONS ==================== */
function loadCart() {
  cart = safeJSONParse(CONFIG.STORAGE_KEYS.CART, []);
  updateCartDisplay();
}

function addToCart(encodedName) {
  const productName = decodeProductName(encodedName);
  const product = products.find(p => p.name === productName);
  
  if (!product) {
    alert('Error: Product not found.');
    return;
  }

  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);

  if (product.sellerEmail === currentUserEmail) {
    alert('You cannot add your own product to the cart.');
    return;
  }

  if (product.status === 'sold') {
    alert('This product has already been sold.');
    return;
  }

  if (cart.some(item => item.name === productName)) {
    alert('This product is already in your cart!');
    return;
  }

  cart.push({ name: productName });
  
  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    updateCartDisplay();
  } catch (e) {
    alertStorageError('Try removing items from cart.');
    cart.pop();
    updateCartDisplay();
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  
  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    updateCartDisplay();
  } catch (e) {
    alert('Failed to save cart changes.');
  }
}

function updateCartDisplay() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const cartCount = document.getElementById('cartCount');
  
  if (!cartItems || !cartTotal || !cartCount) return;

  let html = '';
  let total = 0;

  if (cart.length === 0) {
    html = '<p style="text-align:center; color:#999; padding:20px;">Your cart is empty</p>';
  } else {
    cart.forEach((item, index) => {
      const product = products.find(p => p.name === item.name);
      if (!product) return;

      total += product.price;
      const encodedName = encodeProductName(product.name);

      html += `
        <div class="cart-item" onclick="openProduct('${encodedName}')">
          <img src="${product.image}" class="cart-img" alt="${product.name}" onerror="handleImageError(this, '${product.category}')">
          <div class="cart-info"> 
            <div class="cart-name">${product.name}</div>
            <div>₱${product.price}</div>
          </div>
          <button class="delete-btn" onclick="event.stopPropagation(); removeFromCart(${index})">Delete</button>
        </div>
      `;
    });
  }

  cartItems.innerHTML = html;
  cartTotal.innerText = `Total: ₱${total}`;
  cartCount.innerText = cart.length;

  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
  } catch (e) {
    alert('Failed to save cart.');
  }

  updateProductButtons();
}

function updateProductButtons() {
  if (!products || !cart) return;
  
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  
  document.querySelectorAll('.card').forEach(card => {
    const name = card.querySelector('h3')?.innerText;
    if (!name) return;
    
    const btn = card.querySelector('button');
    if (!btn) return;
    
    const product = products.find(p => p.name === name);
    if (!product) return;
    
    if (product.sellerEmail === currentUserEmail) {
      btn.innerText = 'Edit Product';
      btn.disabled = false;
      btn.style.background = '#1e88e5';
      btn.style.cursor = 'pointer';
    } else if (product.status === 'sold') {
      btn.innerText = 'Sold';
      btn.disabled = true;
      btn.style.background = '#dc3545';
      btn.style.cursor = 'not-allowed';
    } else if (cart.some(item => item.name === name)) {
      btn.innerText = 'Already in Cart';
      btn.disabled = true;
      btn.style.background = '#999';
      btn.style.cursor = 'not-allowed';
    } else {
      btn.innerText = 'Add to Cart';
      btn.disabled = false;
      btn.style.background = '#ff6f4f';
      btn.style.cursor = 'pointer';
    }
  });
}

function buySingleProduct(encodedName) {
  const productName = decodeProductName(encodedName);
  const product = products.find(p => p.name === productName);
  
  if (!product) {
    alert('Error: Product not found.');
    return;
  }

  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const currentUsername = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME);

  if (product.sellerEmail === currentUserEmail) {
    alert('You cannot buy your own product.');
    return;
  }

  if (product.status === 'sold') {
    alert('This product has already been sold.');
    return;
  }

  if (!confirm(`Are you sure you want to buy "${product.name}" for ₱${product.price}?`)) {
    return;
  }

  const productIndex = products.findIndex(p => p.name === productName);
  if (productIndex !== -1) {
    products[productIndex].status = 'sold';
    products[productIndex].buyerEmail = currentUserEmail;
    products[productIndex].buyerName = currentUsername;
    products[productIndex].soldDate = new Date().toISOString();
    
    if (typeof addOrderToHistory === 'function') {
      addOrderToHistory([product], product.price);
    }
    
    const cartIndex = cart.findIndex(item => item.name === productName);
    if (cartIndex !== -1) {
      cart.splice(cartIndex, 1);
      localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    }
    
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    
    if (typeof closeProduct === 'function') closeProduct();
    
    updateCartDisplay();
    display(products);
    if (typeof loadUserProducts === 'function') loadUserProducts();
    if (typeof displayOrderHistory === 'function') displayOrderHistory();
    
    alert('Purchase successful! Thank you for shopping on Campus Cart.');
  }
}

window.cart = cart;
window.loadCart = loadCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.buySingleProduct = buySingleProduct;
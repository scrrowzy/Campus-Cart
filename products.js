/* ==================== PRODUCT STATE ==================== */
let products = [];
let currentCategory = 'all';

/* ==================== PRODUCT FUNCTIONS ==================== */
function loadProducts() {
  products = safeJSONParse(CONFIG.STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
  
  // Add status field to existing products if not present
  products.forEach(product => {
    if (!product.status) {
      product.status = 'available';
    }
  });
  
  migrateProductsToEmail();
  display(products);
  loadUserProducts();
}

function display(productList) {
  const productsContainer = document.getElementById('products');
  if (!productsContainer) return;

  if (!productList || productList.length === 0) {
    productsContainer.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 50px; color: #999;">No products found</div>';
    return;
  }

  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const cartItems = window.cart || [];

  let html = '';

  productList.forEach(product => {
    const isInCart = cartItems.some(item => item.name === product.name);
    const isOwnProduct = product.sellerEmail === currentUserEmail;
    const isSold = product.status === 'sold';
    const encodedName = encodeProductName(product.name);

    let buttonText = 'Add to Cart';
    let buttonStyle = 'background:#ff6f4f; cursor:pointer;';
    let disabled = '';
    
    if (isOwnProduct) {
      buttonText = 'Edit Product';
      buttonStyle = 'background:#1e88e5; cursor:pointer;';
      // Not disabled - they can click to edit
    } else if (isSold) {
      buttonText = 'Sold';
      buttonStyle = 'background:#dc3545; cursor:not-allowed;';
      disabled = 'disabled';
    } else if (isInCart) {
      buttonText = 'Already in Cart';
      buttonStyle = 'background:#999; cursor:not-allowed;';
      disabled = 'disabled';
    }

    // Add sold badge if product is sold
    const soldBadge = isSold ? '<span style="position:absolute; top:10px; right:10px; background:#dc3545; color:white; padding:4px 8px; border-radius:20px; font-size:12px; font-weight:600;">SOLD</span>' : '';

    html += `
      <div class="card" onclick="openProduct('${encodedName}')" style="position:relative; ${isSold ? 'opacity:0.9;' : ''}">
        ${soldBadge}
        <img src="${product.image}" alt="${product.name}" onerror="this.src='${getCategoryPlaceholder(product.category)}'">
        <h3>${product.name}</h3>
        <p>₱${product.price}</p>
        <p style="font-size:12px;color:#666;">Seller: ${product.seller}</p>
        ${isSold && product.buyerName ? `<p style="font-size:11px; color:#dc3545;">Sold to: ${product.buyerName}</p>` : ''}
        <button 
          onclick="event.stopPropagation(); ${isOwnProduct ? `editProduct('${encodedName}')` : `addToCart('${encodedName}')`};"
          ${disabled} style="${buttonStyle}">
          ${buttonText}
        </button>
      </div>
    `;
  });

  productsContainer.innerHTML = html;
}

function filter(event, category) {
  currentCategory = category.toLowerCase();
  
  document.querySelectorAll('.categories span').forEach(span => {
    span.classList.remove('active');
  });
  event.target.classList.add('active');
  
  applyFilters();
}

function applyFilters() {
  let filtered = [...products];
  
  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category.toLowerCase() === currentCategory);
  }
  
  const searchInput = document.getElementById('search');
  if (searchInput) {
    const searchValue = searchInput.value.toLowerCase().trim();
    if (searchValue) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(searchValue));
    }
  }
  
  display(filtered);
}

function loadUserProducts() {
  const userProductsList = document.getElementById('userProductsList');
  if (!userProductsList) return;

  const currentEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  
  const userProducts = products.filter(p => p.userAdded && p.sellerEmail === currentEmail);
  
  let html = '';
  
  if (userProducts.length === 0) {
    html = '<p style="text-align:center; color:#999; padding:20px;">You haven\'t added any products.</p>';
  } else {
    userProducts.forEach(product => {
      const encodedName = encodeProductName(product.name);
      const statusColor = product.status === 'sold' ? '#dc3545' : '#10b981';
      const statusText = product.status === 'sold' ? 'Sold' : 'Available';
      const soldInfo = product.status === 'sold' && product.buyerName ? ` - to ${product.buyerName}` : '';
      
      html += `
        <div class="user-product" onclick="openProduct('${encodedName}')">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='${getCategoryPlaceholder(product.category)}'">
          <div class="user-product-info">
            <h4>${product.name}</h4>
            <p>₱${product.price}</p>
            <p style="font-size:11px; color:${statusColor};">${statusText}${soldInfo}</p>
          </div>
        </div>
      `;
    });
  }
  
  userProductsList.innerHTML = html;
}

function saveProducts() {
  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    return true;
  } catch (e) {
    alertStorageError('Could not save products.');
    return false;
  }
}

// Add function to get sold products for a user
function getUserSoldProducts() {
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  return products.filter(p => p.sellerEmail === currentUserEmail && p.status === 'sold');
}

window.products = products;
window.loadProducts = loadProducts;
window.display = display;
window.filter = filter;
window.applyFilters = applyFilters;
window.loadUserProducts = loadUserProducts;
window.saveProducts = saveProducts;
window.getUserSoldProducts = getUserSoldProducts;
/* ==================== PRODUCT MODAL FUNCTIONS ==================== */

function openProduct(encodedName) {
  console.log('Opening product:', encodedName);
  
  const productName = decodeProductName(encodedName);
  const product = products.find(p => p.name === productName);
  
  if (!product) {
    console.error('Product not found:', productName);
    return;
  }

  const modalImg = document.getElementById('modalImg');
  const modalName = document.getElementById('modalName');
  const modalCategory = document.getElementById('modalCategory');
  const modalCondition = document.getElementById('modalCondition');
  const modalPrice = document.getElementById('modalPrice');
  const modalDescription = document.getElementById('modalDescription');
  const modalSeller = document.getElementById('modalSeller');
  const modalCartBtn = document.getElementById('modalCartBtn');
  
  // Create or get Buy button
  let modalBuyBtn = document.getElementById('modalBuyBtn');
  if (!modalBuyBtn) {
    // Create buy button if it doesn't exist
    modalBuyBtn = document.createElement('button');
    modalBuyBtn.id = 'modalBuyBtn';
    modalBuyBtn.style.cssText = 'width:100%; padding:14px; border:none; border-radius:40px; font-weight:600; font-size:15px; cursor:pointer; margin-top:12px; color:white; transition:all 0.2s; background:#10b981;';
    modalBuyBtn.innerText = 'Buy Now';
    
    // Insert after cart button
    if (modalCartBtn) {
      modalCartBtn.insertAdjacentElement('afterend', modalBuyBtn);
    } else {
      document.querySelector('.product-box').appendChild(modalBuyBtn);
    }
  }

  if (modalImg) {
    modalImg.src = product.image;
    modalImg.onerror = function() {
      this.src = getCategoryPlaceholder(product.category);
    };
  }
  if (modalName) modalName.innerText = product.name;
  // FIXED: Capitalize first letter of category
  if (modalCategory) modalCategory.innerText = 'Category: ' + product.category.charAt(0).toUpperCase() + product.category.slice(1);
  if (modalCondition) modalCondition.innerText = 'Condition: ' + product.condition;
  if (modalPrice) modalPrice.innerText = 'Price: ₱' + product.price;
  if (modalDescription) modalDescription.innerText = product.description;
  if (modalSeller) modalSeller.innerText = 'Seller: ' + product.seller;

  // Add sold info if product is sold
  if (product.status === 'sold' && product.buyerName) {
    const soldInfo = document.createElement('p');
    soldInfo.id = 'modalSoldInfo';
    soldInfo.style.color = '#dc3545';
    soldInfo.style.fontSize = '14px';
    soldInfo.style.marginTop = '10px';
    soldInfo.style.fontWeight = '500';
    soldInfo.innerHTML = `Sold to: <strong>${product.buyerName}</strong> on ${new Date(product.soldDate).toLocaleDateString()}`;
    
    // Remove existing sold info if any
    const existingSoldInfo = document.getElementById('modalSoldInfo');
    if (existingSoldInfo) {
      existingSoldInfo.remove();
    }
    
    modalSeller.insertAdjacentElement('afterend', soldInfo);
  } else {
    const existingSoldInfo = document.getElementById('modalSoldInfo');
    if (existingSoldInfo) {
      existingSoldInfo.remove();
    }
  }

  // CHECK BY EMAIL
  const userEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const isInCart = cart.some(item => item.name === product.name);

  console.log('Product seller email:', product.sellerEmail);
  console.log('Your email:', userEmail);
  console.log('Is owner?', product.sellerEmail === userEmail);
  console.log('Product status:', product.status);

  // Configure buttons based on product state
  if (product.sellerEmail === userEmail) {
    // Seller view
    if (modalCartBtn) {
      modalCartBtn.innerText = 'Edit Product';
      modalCartBtn.style.display = 'block';
      modalCartBtn.disabled = false;
      modalCartBtn.style.background = '#1e88e5';
      modalCartBtn.onclick = function() {
        if (typeof window.editProduct === 'function') {
          window.editProduct(encodedName);
        }
      };
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'none';
    }
  } else if (product.status === 'sold') {
    // Sold product view
    if (modalCartBtn) {
      modalCartBtn.style.display = 'none';
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'none';
    }
  } else if (isInCart) {
    // In cart but not sold
    if (modalCartBtn) {
      modalCartBtn.innerText = 'Already in Cart';
      modalCartBtn.style.display = 'block';
      modalCartBtn.disabled = true;
      modalCartBtn.style.background = '#999';
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'block';
      modalBuyBtn.disabled = false;
      modalBuyBtn.style.background = '#10b981';
      modalBuyBtn.onclick = function() {
        if (typeof window.buySingleProduct === 'function') {
          window.buySingleProduct(encodedName);
        }
      };
    }
  } else {
    // Available product - show both Add to Cart and Buy Now
    if (modalCartBtn) {
      modalCartBtn.style.display = 'block';
      modalCartBtn.innerText = 'Add to Cart';
      modalCartBtn.disabled = false;
      modalCartBtn.style.background = '#ff6f4f';
      modalCartBtn.onclick = function() {
        if (typeof window.addToCart === 'function') {
          window.addToCart(encodedName);
          setTimeout(() => openProduct(encodedName), 100);
        }
      };
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'block';
      modalBuyBtn.disabled = false;
      modalBuyBtn.style.background = '#10b981';
      modalBuyBtn.onclick = function() {
        if (typeof window.buySingleProduct === 'function') {
          window.buySingleProduct(encodedName);
        }
      };
    }
  }

  const modal = document.getElementById('productModal');
  if (modal) {
    modal.classList.add('show');
  }
}

function closeProduct() {
  console.log('Closing product modal');
  const modal = document.getElementById('productModal');
  if (modal) {
    modal.classList.remove('show');
  }
}

function toggleSellModal(addMode = true) {
  console.log('Toggling sell modal, addMode:', addMode);
  
  const sellModal = document.getElementById('sellModal');
  if (!sellModal) {
    console.error('Sell modal not found');
    return;
  }

  sellModal.classList.add('show');

  const deleteBtn = document.getElementById('sellDeleteBtn');
  const imageInput = document.getElementById('sellImage');
  const submitBtn = document.querySelector('#sellForm button[type="submit"]');
  const form = document.getElementById('sellForm');
  const preview = document.getElementById('sellImagePreview');
  const formTitle = document.querySelector('#sellModal h2');

  if (addMode) {
    if (formTitle) {
      formTitle.innerText = 'Sell a New Product';
    }
    if (imageInput) {
      imageInput.required = true;
      imageInput.removeAttribute('data-edit-mode');
    }
    if (deleteBtn) deleteBtn.style.display = 'none';
    if (submitBtn) submitBtn.innerText = 'Add Product';
    
    if (form) form.reset();
    if (preview) {
      preview.src = '';
      preview.style.display = 'none';
    }
  }
}

function closeSellModal() {
  console.log('Closing sell modal');
  
  const sellModal = document.getElementById('sellModal');
  if (sellModal) {
    sellModal.classList.remove('show');
  }
  
  const form = document.getElementById('sellForm');
  if (form) form.reset();
  
  const preview = document.getElementById('sellImagePreview');
  if (preview) {
    preview.src = '';
    preview.style.display = 'none';
  }
  
  const deleteBtn = document.getElementById('sellDeleteBtn');
  if (deleteBtn) {
    deleteBtn.style.display = 'none';
  }
  
  const imageInput = document.getElementById('sellImage');
  if (imageInput) {
    imageInput.required = true;
    imageInput.removeAttribute('data-edit-mode');
  }
  
  const submitBtn = document.querySelector('#sellForm button[type="submit"]');
  if (submitBtn) {
    submitBtn.innerText = 'Add Product';
  }
  
  const formTitle = document.querySelector('#sellModal h2');
  if (formTitle) {
    formTitle.innerText = 'Sell a New Product';
  }
}

function previewSellImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const validation = validateImage(file);
  if (!validation.valid) {
    alert(validation.error);
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const preview = document.getElementById('sellImagePreview');
    if (preview) {
      preview.src = e.target.result;
      preview.style.display = 'block';
      preview.style.maxWidth = '200px';
      preview.style.maxHeight = '200px';
      preview.style.margin = '10px auto';
      preview.style.borderRadius = '10px';
    }
  };
  reader.readAsDataURL(file);
}

window.openProduct = openProduct;
window.closeProduct = closeProduct;
window.toggleSellModal = toggleSellModal;
window.closeSellModal = closeSellModal;
window.previewSellImage = previewSellImage;
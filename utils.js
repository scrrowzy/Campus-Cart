/* ==================== UTILITY FUNCTIONS ==================== */
function alertStorageError(context = '') {
  const fullMsg = context ? `${CONFIG.STORAGE_QUOTA_ERROR_MSG} ${context}` : CONFIG.STORAGE_QUOTA_ERROR_MSG;
  alert(fullMsg);
}

function encodeProductName(name) {
  return encodeURIComponent(name);
}

function decodeProductName(encoded) {
  return decodeURIComponent(encoded);
}

function isProductOwner(product) {
  if (!product) return false;
  const userEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  return product.sellerEmail === userEmail;
}

function safeJSONParse(item, defaultValue = null) {
  try {
    const stored = localStorage.getItem(item);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (e) {
    console.error(`Error parsing ${item}:`, e);
    return defaultValue;
  }
}

function migrateProductsToEmail() {
  if (!products || !Array.isArray(products)) return;
  
  let migrated = false;
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  
  products.forEach(product => {
    if (!product.sellerEmail && product.seller) {
      if (product.seller === 'System') {
        product.sellerEmail = 'system@campuscart.com';
      } else {
        const user = users.find(u => u.username === product.seller);
        if (user) {
          product.sellerEmail = user.email;
        } else {
          product.sellerEmail = product.seller + '@temp.com';
        }
      }
      migrated = true;
    }
  });
  
  if (migrated && typeof saveProducts === 'function') {
    saveProducts();
    console.log('Products migrated to use email');
  }
}

function getCategoryPlaceholder(category) {
  return CONFIG.IMAGE_PLACEHOLDERS[category] || CONFIG.IMAGE_PLACEHOLDERS.default;
}

function validateImage(file) {
  if (!file) return { valid: false, error: 'No file selected' };
  
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'Please select an image file (JPEG, PNG)' };
  }
  
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `Image is too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Maximum allowed: 5MB` 
    };
  }
  
  return { valid: true };
}

// Image error handling
function handleImageError(img, category = 'default') {
  if (img.classList.contains('profile-pic')) {
    img.src = 'https://via.placeholder.com/140x140?text=User';
  } else if (img.classList.contains('team-member-circle') || img.closest('.team-member-circle')) {
    img.src = 'https://via.placeholder.com/180?text=Team';
  } else if (img.classList.contains('hero-img')) {
    img.src = 'https://via.placeholder.com/280x200?text=Campus+Cart';
  } else {
    img.src = getCategoryPlaceholder(category);
  }
  img.onerror = null;
}

// Make functions globally available
window.validateImage = validateImage;
window.getCategoryPlaceholder = getCategoryPlaceholder;
window.isProductOwner = isProductOwner;
window.handleImageError = handleImageError;
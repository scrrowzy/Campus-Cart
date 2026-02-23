/* ==================== AUTHENTICATION ==================== */
// Initialize email history on load
initEmailHistory();

// Login protection - runs on page load
(function checkAuth() {
  const publicPages = ['index.html', 'signup.html', 'success.html', 'forgot-password.html'];
  const currentPage = window.location.pathname.split('/').pop() || 'home.html';
  
  // Check both Firebase and localStorage for auth state
  const isLoggedIn = localStorage.getItem(CONFIG.STORAGE_KEYS.LOGGED_IN) === "true";
  
  if (!isLoggedIn && !publicPages.includes(currentPage)) {
    window.location.href = "index.html";
  }
  
  if (isLoggedIn && publicPages.includes(currentPage)) {
    if (currentPage !== 'success.html') {
      window.location.href = "home.html";
    }
  }
})();

function loadProfile() {
  const usernameEl = document.getElementById('username');
  const emailEl = document.getElementById('email');
  const profilePicEl = document.getElementById('profilePic');
  
  if (usernameEl) {
    usernameEl.innerText = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME) || "Username";
  }
  
  if (emailEl) {
    emailEl.innerText = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL) || "email@example.com";
  }
  
  if (profilePicEl) {
    const savedPic = localStorage.getItem(CONFIG.STORAGE_KEYS.PROFILE_PIC);
    profilePicEl.src = savedPic || CONFIG.DEFAULT_PROFILE_PIC;
  }
}

function toggleProfile() {
  const profile = document.getElementById('profile');
  if (profile) {
    profile.classList.toggle('active');
    if (profile.classList.contains('active') && typeof loadUserProducts === 'function') {
      loadUserProducts();
    }
  }
}

function toggleCart() {
  document.getElementById('cart')?.classList.toggle('active');
}

// Main enterEditMode function - SIMPLIFIED
function enterEditMode() {
  console.log('Entering edit mode');
  
  // Hide view mode elements
  document.getElementById('viewMode').style.display = 'none';
  document.getElementById('editMode').style.display = 'block';
  document.querySelector('.edit-btn-top').style.display = 'none';
  document.getElementById('myProducts').style.display = 'none';
  
  // Set current values
  document.getElementById('editUsername').value = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME) || '';
  document.getElementById('editEmail').value = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL) || '';
  
  // Make email field readonly (not changeable)
  const emailField = document.getElementById('editEmail');
  if (emailField) {
    emailField.readOnly = true;
    emailField.style.backgroundColor = '#f0f0f0';
    emailField.style.cursor = 'not-allowed';
  }
  
  // NO PASSWORD CODE - COMPLETELY REMOVED
}

function cancelEdit() {
  const viewMode = document.getElementById('viewMode');
  const editMode = document.getElementById('editMode');
  const editBtn = document.querySelector('.edit-btn-top');
  const myProducts = document.getElementById('myProducts');
  
  if (viewMode) viewMode.style.display = 'block';
  if (editMode) editMode.style.display = 'none';
  if (editBtn) editBtn.style.display = 'block';
  if (myProducts) myProducts.style.display = 'block';
}

function saveProfile() {
  const newUsername = document.getElementById('editUsername').value.trim();
  const currentEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  
  if (!newUsername) {
    alert('Please enter a username.');
    return;
  }
  
  console.log('Saving profile - New username:', newUsername);
  console.log('Current email:', currentEmail);
  
  // Update users array in localStorage
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  const userIndex = users.findIndex(u => u.email === currentEmail);
  
  if (userIndex !== -1) {
    // Update username in users array
    users[userIndex].username = newUsername;
    localStorage.setItem(CONFIG.STORAGE_KEYS.USERS, JSON.stringify(users));
    console.log('Updated users array:', users[userIndex]);
  } else {
    console.log('User not found in users array, creating entry');
    // If user not found, create new entry
    users.push({
      username: newUsername,
      email: currentEmail,
      password: 'placeholder',
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(CONFIG.STORAGE_KEYS.USERS, JSON.stringify(users));
  }
  
  // Update session username
  localStorage.setItem(CONFIG.STORAGE_KEYS.USERNAME, newUsername);
  
  // Update any products this user has listed
  updateUserProductsUsername(currentEmail, newUsername);
  
  // Reload profile display
  loadProfile();
  
  // Exit edit mode
  cancelEdit();
  
  // Refresh displays
  if (typeof loadUserProducts === 'function') {
    loadUserProducts();
  }
  if (typeof display === 'function') {
    display(products);
  }
  if (typeof updateCartDisplay === 'function') {
    updateCartDisplay();
  }
  
  alert('Profile updated successfully!');
  console.log('New username set to:', localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME));
}

// Helper function to update username in user's products
function updateUserProductsUsername(email, newUsername) {
  if (typeof products !== 'undefined' && products) {
    let updated = false;
    products.forEach(product => {
      if (product.sellerEmail === email) {
        product.seller = newUsername;
        updated = true;
      }
    });
    if (updated && typeof saveProducts === 'function') {
      saveProducts();
      console.log('Updated products with new username');
    }
  }
}

function previewImage(event) {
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
    localStorage.setItem(CONFIG.STORAGE_KEYS.PROFILE_PIC, e.target.result);
    document.getElementById('profilePic').src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/*This function handles both Firebase and local storage logout*/
async function logout() {
  try {
    // Try to sign out from Firebase
    try {
      const { auth } = await import('./firebase-config.js');
      const { signOut } = await import("https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js");
      await signOut(auth);
      console.log('Firebase logout successful');
    } catch (firebaseError) {
      console.log('Firebase logout not needed or not available');
    }
    
    // DO NOT clear cart - keep it for next login
    // cart is stored separately in localStorage with key 'cart'
    
    // Clear all auth-related localStorage but KEEP CART
    localStorage.removeItem(CONFIG.STORAGE_KEYS.LOGGED_IN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USERNAME);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.EMAIL);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.PROFILE_PIC);
    localStorage.removeItem('userId');
    
    // Redirect to login page
    window.location.href = "index.html";
  } catch (error) {
    console.error('Logout error:', error);
    // Clear only auth items, keep cart
    localStorage.removeItem(CONFIG.STORAGE_KEYS.LOGGED_IN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USERNAME);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.EMAIL);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.PROFILE_PIC);
    localStorage.removeItem('userId');
    window.location.href = "index.html";
  }
}

function viewAllUsers() {
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  console.log("=== REGISTERED USERS ===");
  users.forEach((user, index) => {
    console.log(`${index + 1}. ${user.username} | ${user.email}`);
  });
  return users;
}

// Debug function to check current state
function checkProfileState() {
  console.log('=== PROFILE STATE ===');
  console.log('localStorage username:', localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME));
  console.log('localStorage email:', localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL));
  
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  const currentEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const user = users.find(u => u.email === currentEmail);
  console.log('User in users array:', user);
  
  return { currentUser: user, username: localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME) };
}

// Make functions globally available
window.loadProfile = loadProfile;
window.toggleProfile = toggleProfile;
window.toggleCart = toggleCart;
window.enterEditMode = enterEditMode;
window.cancelEdit = cancelEdit;
window.saveProfile = saveProfile;
window.previewImage = previewImage;
window.logout = logout;
window.viewAllUsers = viewAllUsers;
window.checkProfileState = checkProfileState;
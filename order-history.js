/* ==================== ORDER HISTORY ==================== */

// Order history state
let orderHistory = [];

// Load order history from localStorage
function loadOrderHistory() {
  orderHistory = safeJSONParse('orderHistory', []);
  console.log('Order history loaded:', orderHistory.length, 'orders');
}

// Save order history to localStorage
function saveOrderHistory() {
  try {
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
    return true;
  } catch (e) {
    console.error('Error saving order history:', e);
    return false;
  }
}

// Add order to history
function addOrderToHistory(items, total) {
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const currentUsername = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME);
  
  if (!currentUserEmail) {
    console.error('Cannot add order: User not logged in');
    return false;
  }
  
  const order = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    items: items.map(item => ({
      name: item.name,
      price: item.price,
      seller: item.seller,
      sellerEmail: item.sellerEmail,
      category: item.category,
      image: item.image
    })),
    total: total,
    buyerEmail: currentUserEmail,
    buyerName: currentUsername || currentUserEmail.split('@')[0]
  };
  
  orderHistory.push(order);
  
  if (saveOrderHistory()) {
    console.log('Order added to history');
    return true;
  }
  
  return false;
}

// Get order history for current user
function getCurrentUserOrderHistory() {
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  return orderHistory.filter(order => order.buyerEmail === currentUserEmail);
}

// Clear entire order history
function clearOrderHistory() {
  if (!confirm('Clear your entire order history?')) return;
  
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  orderHistory = orderHistory.filter(order => order.buyerEmail !== currentUserEmail);
  
  if (saveOrderHistory()) {
    displayOrderHistory();
  }
}

// Display order history
function displayOrderHistory() {
  const ordersList = document.getElementById('orderHistoryList');
  const ordersCount = document.getElementById('orderHistoryCount');
  
  if (!ordersList) return;
  
  const userOrders = getCurrentUserOrderHistory();
  
  if (ordersCount) {
    ordersCount.innerText = `(${userOrders.length})`;
  }
  
  if (userOrders.length === 0) {
    ordersList.innerHTML = '<div style="text-align:center; color:#999; padding:40px;">No purchase history yet</div>';
    return;
  }

  let html = '';
  
  // Sort by date (newest first)
  const sortedOrders = [...userOrders].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  sortedOrders.forEach(order => {
    const orderDate = new Date(order.date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    
    let itemsHtml = '';
    order.items.forEach(item => {
      // Check if product still exists
      const productExists = products.some(p => 
        p.name === item.name && p.sellerEmail === item.sellerEmail
      );
      
      // Add deleted tag if product no longer exists
      const deletedTag = !productExists ? 
        '<span style="background:#fee2e2; color:#ef4444; font-size:10px; padding:2px 6px; border-radius:10px; margin-left:8px;">deleted</span>' : '';
      
      itemsHtml += `
        <div style="display:flex; align-items:center; gap:10px; padding:10px; background:white; border-radius:8px; margin-bottom:5px;">
          <img src="${item.image}" style="width:35px; height:35px; object-fit:contain;" 
               onerror="this.src='${getCategoryPlaceholder(item.category)}'">
          <div style="flex:1;">
            <div style="font-weight:500; font-size:13px; display:flex; align-items:center; flex-wrap:wrap;">
              ${item.name} ${deletedTag}
            </div>
            <div style="font-size:11px; color:#666;">${item.seller} • ₱${item.price}</div>
          </div>
        </div>
      `;
    });
    
    // Add hover effect on the entire order box
    html += `
      <div style="background:#f8fafc; border-radius:12px; padding:15px; margin-bottom:15px; transition:all 0.2s; border:1px solid transparent; cursor:pointer;"
           onmouseover="this.style.background='#f1f5f9'; this.style.borderColor='#ff6f4f'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 8px rgba(0,0,0,0.05)';"
           onmouseout="this.style.background='#f8fafc'; this.style.borderColor='transparent'; this.style.transform='translateY(0)'; this.style.boxShadow='none';">
        <div style="font-size:12px; color:#666; margin-bottom:10px;">${orderDate}</div>
        ${itemsHtml}
        <div style="text-align:right; font-weight:600; margin-top:10px; color:#ff6f4f;">Total: ₱${order.total}</div>
      </div>
    `;
  });
  
  // Add Clear History button at the bottom with dark gray hover
  html += `
    <div style="display:flex; justify-content:center; margin-top:20px; padding-top:15px; border-top:1px solid #e2e8f0;">
      <button onclick="clearOrderHistory()" 
              style="background:transparent; color:#9ca3af; border:none; padding:8px 16px; border-radius:20px; font-size:13px; cursor:pointer; transition:all 0.2s; display:flex; align-items:center; gap:5px;"
              onmouseover="this.style.color='#1f2937'; this.style.background='#e5e7eb';"
              onmouseout="this.style.color='#9ca3af'; this.style.background='transparent';">
        <span style="font-size:14px;">Clear History
      </button>
    </div>
  `;
  
  ordersList.innerHTML = html;
}

// Toggle order history popup
function toggleOrderHistory() {
  const popup = document.getElementById('orderHistoryPopup');
  if (popup) {
    popup.classList.toggle('active');
    if (popup.classList.contains('active')) {
      displayOrderHistory();
    }
  }
}

function closeOrderHistory() {
  document.getElementById('orderHistoryPopup')?.classList.remove('active');
}

function initOrderHistory() {
  loadOrderHistory();
}

// Export functions
window.orderHistory = orderHistory;
window.toggleOrderHistory = toggleOrderHistory;
window.closeOrderHistory = closeOrderHistory;
window.displayOrderHistory = displayOrderHistory;
window.initOrderHistory = initOrderHistory;
window.clearOrderHistory = clearOrderHistory;
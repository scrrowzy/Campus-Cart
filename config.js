/* ==================== CONFIGURATION ==================== */
const CONFIG = {
  STORAGE_KEYS: {
    LOGGED_IN: 'loggedIn',
    USERNAME: 'username',
    EMAIL: 'email',
    PROFILE_PIC: 'profilePic',
    PRODUCTS: 'products',
    CART: 'cart',
    USERS: 'users'
  },
  DEFAULT_PROFILE_PIC: './illustration/profile.png',
  MAX_IMAGE_SIZE_KB: 5000,
  STORAGE_QUOTA_ERROR_MSG: 'Failed to save. Storage quota may be exceeded. Try a smaller image.',
  IMAGE_PLACEHOLDERS: {
    clothing: './illustration/tshirt.png',
    shoes: './illustration/shoes.png',
    uniform: './illustration/uniform.png',
    gadgets: './illustration/laptop.png',
    default: './illustration/logo.png'
  }
};

const DEFAULT_PRODUCTS = [
  {
    name: 'iPhone',
    category: 'gadgets',
    image: './illustration/laptop.png',
    condition: 'Brand New',
    description: 'A high-quality smartphone with great features.',
    price: 5000,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  },
  {
    name: 'Black Tshirt',
    category: 'clothing',
    image: './illustration/tshirt.png',
    condition: 'Brand New',
    description: 'Classic black t-shirt, comfortable cotton fabric.',
    price: 600,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  },
  {
    name: 'Black Shoes',
    category: 'shoes',
    image: './illustration/shoes.png',
    condition: 'Brand New',
    description: 'Stylish black shoes for everyday wear.',
    price: 1000,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  },
  {
    name: 'ICCT Uniform',
    category: 'uniform',
    image: './illustration/uniform.png',
    condition: 'Brand New',
    description: 'Complete ICCT school uniform, perfect condition.',
    price: 700,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  }
];
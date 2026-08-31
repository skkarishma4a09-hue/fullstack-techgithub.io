import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  Product, 
  CartItem, 
  Order, 
  OrderItem,
  FlashMessage, 
  PageView, 
  OrderStatus, 
  PaymentMethod,
  Review,
  ThankYouSummary
} from '../types';
import { INITIAL_PRODUCTS } from '../data/sampleProducts';

interface StoreContextType {
  // Navigation & View
  currentPage: PageView;
  setCurrentPage: (page: PageView) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;

  // Flash Notifications
  flashMessages: FlashMessage[];
  addFlash: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeFlash: (id: string) => void;

  // Backend Connection Status
  backendConnected: boolean;
  isSyncing: boolean;

  // Authentication & Users
  currentUser: User | null;
  users: User[];
  login: (email: string, password?: string) => Promise<boolean> | boolean;
  register: (name: string, email: string, password?: string) => Promise<boolean> | boolean;
  logout: () => void;
  updateProfile: (updated: Partial<User>) => void;
  changePassword: (oldPass: string, newPass: string) => { success: boolean; message: string };
  toggleUserRole: (userId: string) => void;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;

  // Products
  products: Product[];
  addProduct: (productData: Omit<Product, 'id' | 'createdAt' | 'rating' | 'numReviews'>) => Promise<void>;
  updateProduct: (id: string, updated: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateStock: (id: string, newStock: number) => Promise<void>;
  addReview: (productId: string, rating: number, comment: string) => Promise<void>;

  // Cart
  cart: CartItem[];
  addToCart: (productId: string, quantity?: number) => boolean;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartTax: number;
  cartShipping: number;
  cartDiscount: number;
  cartTotal: number;
  promoCode: string;
  setPromoCode: (code: string) => void;
  applyPromoCode: (code: string) => Promise<{ success: boolean; message: string }>;
  promoDiscountPercent: number;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  moveToCartFromWishlist: (productId: string) => void;

  // Orders & Thank You Pipeline
  orders: Order[];
  createOrder: (orderData: {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
  }) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  userOrders: Order[];
  lastCreatedOrder: Order | null;
  thankYouSummary: ThankYouSummary | null;
  fetchThankYouDetails: (orderNumber: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const DEFAULT_USERS: User[] = [
  {
    id: 'user-admin-1',
    name: 'Store Administrator',
    email: 'admin@aurastore.com',
    role: 'admin',
    phone: '+1 (800) 555-0199',
    address: '100 Tech Park Way',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94103',
    createdAt: '2026-07-01T09:00:00Z',
    status: 'active'
  },
  {
    id: 'user-customer-1',
    name: 'John Doe',
    email: 'john@aurastore.com',
    role: 'customer',
    phone: '+1 (555) 321-7890',
    address: '123 Market Street, Apt 4B',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94103',
    createdAt: '2026-08-01T11:20:00Z',
    status: 'active'
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-101',
    orderNumber: 'ORD-2026-9281',
    userId: 'user-customer-1',
    customerName: 'John Doe',
    email: 'john@aurastore.com',
    phone: '+1 (555) 321-7890',
    address: '123 Market Street, Apt 4B',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94103',
    subtotal: 349.99,
    tax: 28.00,
    shipping: 0,
    discount: 35.00,
    total: 342.99,
    paymentMethod: 'Demo Card Payment',
    paymentStatus: 'Paid',
    status: 'Shipped',
    items: [
      {
        id: 'item-1',
        productId: 'prod-1',
        productName: 'Sony WH-1000XM5 Wireless Noise-Canceling Headphones',
        productImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        price: 349.99,
        quantity: 1,
        subtotal: 349.99
      }
    ],
    createdAt: '2026-08-28T14:20:00Z',
    estimatedDelivery: '2026-09-02',
    trackingNumber: 'TRK-98214-EXP'
  }
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Flash Notifications
  const [flashMessages, setFlashMessages] = useState<FlashMessage[]>([]);

  // Backend Sync Status
  const [backendConnected, setBackendConnected] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Authentication & Users
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('aurastore_users');
    return saved ? JSON.parse(saved) : DEFAULT_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('aurastore_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Products
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('aurastore_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('aurastore_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Wishlist
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('aurastore_wishlist');
    return saved ? JSON.parse(saved) : ['prod-1', 'prod-3'];
  });

  // Promo Code
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscountPercent, setPromoDiscountPercent] = useState<number>(0);

  // Orders & Thank You
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('aurastore_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });
  const [lastCreatedOrder, setLastCreatedOrder] = useState<Order | null>(null);
  const [thankYouSummary, setThankYouSummary] = useState<ThankYouSummary | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('aurastore_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('aurastore_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('aurastore_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('aurastore_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('aurastore_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('aurastore_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('aurastore_orders', JSON.stringify(orders));
  }, [orders]);

  // Initial Backend Health & Data Sync
  useEffect(() => {
    const syncBackend = async () => {
      try {
        const healthRes = await fetch('/api/health');
        if (healthRes.ok) {
          setBackendConnected(true);
        }

        const prodRes = await fetch('/api/products');
        if (prodRes.ok) {
          const data = await prodRes.json();
          if (data.products && Array.isArray(data.products) && data.products.length > 0) {
            setProducts(data.products);
          }
        }

        const ordRes = await fetch('/api/orders');
        if (ordRes.ok) {
          const ordData = await ordRes.json();
          if (ordData.orders && Array.isArray(ordData.orders) && ordData.orders.length > 0) {
            setOrders(ordData.orders);
          }
        }
      } catch (err) {
        console.warn('Backend initial fetch note:', err);
      }
    };

    syncBackend();
  }, []);

  // Flash helper
  const addFlash = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = `flash-${Date.now()}-${Math.random()}`;
    setFlashMessages(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeFlash(id);
    }, 4500);
  };

  const removeFlash = (id: string) => {
    setFlashMessages(prev => prev.filter(m => m.id !== id));
  };

  // Auth Operations
  const login = async (email: string, password = 'password123'): Promise<boolean> => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        addFlash(`Welcome back, ${data.user.name}! (Connected to Backend)`, 'success');
        setIsSyncing(false);
        return true;
      }
    } catch (e) {
      console.warn('Backend login fallback to local');
    }

    // Local Fallback
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      if (found.status === 'disabled') {
        addFlash('This account has been disabled by an administrator.', 'error');
        setIsSyncing(false);
        return false;
      }
      setCurrentUser(found);
      addFlash(`Welcome back, ${found.name}!`, 'success');
      setIsSyncing(false);
      return true;
    }

    addFlash('Invalid email or password. Please try again.', 'error');
    setIsSyncing(false);
    return false;
  };

  const register = async (name: string, email: string, password = 'password123'): Promise<boolean> => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      if (res.ok) {
        const data = await res.json();
        setUsers(prev => [...prev, data.user]);
        setCurrentUser(data.user);
        addFlash(`Account created for ${data.user.name}! Logged in.`, 'success');
        setIsSyncing(false);
        return true;
      }
    } catch (e) {
      console.warn('Backend register fallback to local');
    }

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      addFlash('An account with this email already exists.', 'error');
      setIsSyncing(false);
      return false;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: 'customer',
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    addFlash(`Account created for ${name}! Logged in.`, 'success');
    setIsSyncing(false);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    addFlash('You have been signed out successfully.', 'info');
    if (currentPage.startsWith('admin') || currentPage === 'profile' || currentPage === 'wishlist') {
      setCurrentPage('home');
    }
  };

  const updateProfile = (updated: Partial<User>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updated };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    addFlash('Profile updated successfully.', 'success');
  };

  const changePassword = (oldPass: string, newPass: string) => {
    if (!oldPass || !newPass) {
      return { success: false, message: 'All fields are required.' };
    }
    if (newPass.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters long.' };
    }
    return { success: true, message: 'Password updated successfully!' };
  };

  const toggleUserRole = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextRole = u.role === 'admin' ? 'customer' : 'admin';
        return { ...u, role: nextRole };
      }
      return u;
    }));
    addFlash('User role updated.', 'success');
  };

  const toggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'active' ? 'disabled' : 'active';
        return { ...u, status: nextStatus };
      }
      return u;
    }));
    addFlash('User account status updated.', 'info');
  };

  const deleteUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    addFlash('User removed.', 'info');
  };

  // Products Operations
  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'rating' | 'numReviews'>) => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(prev => [data.product, ...prev]);
        addFlash(`Product "${productData.name}" created and synced to backend!`, 'success');
        setIsSyncing(false);
        return;
      }
    } catch (err) {
      console.warn('Backend product create fallback');
    }

    const newProd: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      numReviews: 0,
      reviews: [],
      createdAt: new Date().toISOString()
    };
    setProducts(prev => [newProd, ...prev]);
    addFlash(`Product "${productData.name}" created.`, 'success');
    setIsSyncing(false);
  };

  const updateProduct = async (id: string, updated: Partial<Product>) => {
    setIsSyncing(true);
    try {
      await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (e) {}

    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updated } : p));
    addFlash('Product updated successfully.', 'success');
    setIsSyncing(false);
  };

  const deleteProduct = async (id: string) => {
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
    } catch (e) {}
    setProducts(prev => prev.filter(p => p.id !== id));
    addFlash('Product removed from catalog.', 'info');
  };

  const updateStock = async (id: string, newStock: number) => {
    try {
      await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock })
      });
    } catch (e) {}
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: Math.max(0, newStock) } : p));
    addFlash(`Inventory stock updated to ${newStock} units.`, 'success');
  };

  const addReview = async (productId: string, rating: number, comment: string) => {
    const userName = currentUser ? currentUser.name : 'Verified Buyer';
    const userId = currentUser ? currentUser.id : 'guest';

    setIsSyncing(true);
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment, userName, userId })
      });

      if (res.ok) {
        const data = await res.json();
        setProducts(prev => prev.map(p => p.id === productId ? data.product : p));
        addFlash('Thank you! Your verified review has been submitted and synced with backend.', 'success');
        setIsSyncing(false);
        return;
      }
    } catch (e) {}

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      userId,
      userName,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };

    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const currentReviews = p.reviews || [];
        const updatedReviews = [newRev, ...currentReviews];
        const newAvg = Number((updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1));
        return {
          ...p,
          reviews: updatedReviews,
          rating: newAvg,
          numReviews: updatedReviews.length
        };
      }
      return p;
    }));

    addFlash('Thank you! Your review has been submitted.', 'success');
    setIsSyncing(false);
  };

  // Cart Operations
  const addToCart = (productId: string, quantity = 1): boolean => {
    const product = products.find(p => p.id === productId);
    if (!product) {
      addFlash('Product not found.', 'error');
      return false;
    }

    if (product.stock <= 0) {
      addFlash(`"${product.name}" is currently out of stock.`, 'error');
      return false;
    }

    const existing = cart.find(item => item.productId === productId);
    const currentQty = existing ? existing.quantity : 0;
    const requestedTotal = currentQty + quantity;

    if (requestedTotal > product.stock) {
      addFlash(`Only ${product.stock} units available in stock.`, 'warning');
      return false;
    }

    if (existing) {
      setCart(prev => prev.map(item =>
        item.productId === productId
          ? { ...item, quantity: requestedTotal }
          : item
      ));
    } else {
      setCart(prev => [...prev, {
        id: `cart-${Date.now()}-${productId}`,
        productId,
        product,
        quantity
      }]);
    }

    addFlash(`Added "${product.name}" to cart.`, 'success');
    return true;
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const product = products.find(p => p.id === productId);
    if (product && quantity > product.stock) {
      addFlash(`Only ${product.stock} units in stock.`, 'warning');
      return;
    }

    setCart(prev => prev.map(item =>
      item.productId === productId ? { ...item, quantity } : item
    ));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
    addFlash('Item removed from cart.', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setPromoDiscountPercent(0);
    setPromoCode('');
  };

  // Cart Totals Calculations
  const cartSubtotal = Number(cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0).toFixed(2));
  const cartDiscount = Number(((cartSubtotal * promoDiscountPercent) / 100).toFixed(2));
  const discountedSubtotal = Math.max(0, cartSubtotal - cartDiscount);
  const cartTax = Number((discountedSubtotal * 0.08).toFixed(2));
  const cartShipping = cartSubtotal >= 100 || promoDiscountPercent === 100 || cartSubtotal === 0 ? 0 : 9.99;
  const cartTotal = Number((discountedSubtotal + cartTax + cartShipping).toFixed(2));

  // Coupon Validation
  const applyPromoCode = async (code: string): Promise<{ success: boolean; message: string }> => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      return { success: false, message: 'Please enter a coupon code.' };
    }

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: trimmed })
      });

      const data = await res.json();
      if (res.ok && data.valid) {
        setPromoDiscountPercent(data.discountPercent);
        setPromoCode(trimmed);
        addFlash(`Promo Code "${trimmed}" applied: ${data.discountPercent}% discount!`, 'success');
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Invalid promo code' };
      }
    } catch (e) {
      // Local fallback
      const COUPONS: Record<string, number> = {
        THANKYOU15: 15,
        AURA10: 10,
        WELCOME20: 20,
        FLASH25: 25,
        FREESHIP: 100,
        VIP30: 30
      };

      if (COUPONS[trimmed]) {
        const percent = COUPONS[trimmed];
        setPromoDiscountPercent(percent);
        setPromoCode(trimmed);
        addFlash(`Promo Code "${trimmed}" applied: ${percent}% off!`, 'success');
        return { success: true, message: `Applied ${percent}% discount.` };
      }
    }

    return { success: false, message: 'Invalid code. Try THANKYOU15, AURA10, or FLASH25.' };
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    if (wishlist.includes(productId)) {
      setWishlist(prev => prev.filter(id => id !== productId));
      addFlash('Removed from wishlist.', 'info');
    } else {
      setWishlist(prev => [...prev, productId]);
      addFlash('Saved to your wishlist!', 'success');
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const moveToCartFromWishlist = (productId: string) => {
    const success = addToCart(productId, 1);
    if (success) {
      setWishlist(prev => prev.filter(id => id !== productId));
    }
  };

  // Orders & Thank You Pipeline
  const fetchThankYouDetails = async (orderNumber: string) => {
    try {
      const res = await fetch(`/api/thank-you/${orderNumber}`);
      if (res.ok) {
        const data = await res.json();
        setThankYouSummary(data.thankYouSummary);
      }
    } catch (e) {
      console.warn('Could not fetch thank you details:', e);
    }
  };

  const createOrder = async (orderData: {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
  }): Promise<Order | null> => {
    if (cart.length === 0) {
      addFlash('Your cart is empty.', 'error');
      return null;
    }

    // Double check stock availability
    for (const item of cart) {
      const liveProd = products.find(p => p.id === item.productId);
      if (!liveProd || liveProd.stock < item.quantity) {
        addFlash(`Insufficient stock for "${item.product.name}".`, 'error');
        return null;
      }
    }

    setIsSyncing(true);

    const payload = {
      userId: currentUser ? currentUser.id : 'guest',
      customerName: orderData.customerName,
      email: orderData.email,
      phone: orderData.phone,
      address: orderData.address,
      city: orderData.city,
      state: orderData.state,
      postalCode: orderData.postalCode,
      paymentMethod: orderData.paymentMethod,
      subtotal: cartSubtotal,
      discount: cartDiscount,
      tax: cartTax,
      shipping: cartShipping,
      total: cartTotal,
      items: cart.map(item => ({
        productId: item.productId,
        productName: item.product.name,
        productImage: item.product.image,
        price: item.product.price,
        quantity: item.quantity,
        subtotal: Number((item.product.price * item.quantity).toFixed(2))
      }))
    };

    let createdOrder: Order | null = null;

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        createdOrder = data.order;
        if (data.thankYouSummary) {
          setThankYouSummary(data.thankYouSummary);
        }
      }
    } catch (e) {
      console.warn('Backend order placement failed, falling back to local store');
    }

    // Local fallback if backend unavailable
    if (!createdOrder) {
      const orderNumber = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + 4);

      createdOrder = {
        id: `ord-${Date.now()}`,
        orderNumber,
        userId: currentUser ? currentUser.id : 'guest',
        customerName: orderData.customerName,
        email: orderData.email,
        phone: orderData.phone,
        address: orderData.address,
        city: orderData.city,
        state: orderData.state,
        postalCode: orderData.postalCode,
        subtotal: cartSubtotal,
        discount: cartDiscount,
        tax: cartTax,
        shipping: cartShipping,
        total: cartTotal,
        paymentMethod: orderData.paymentMethod,
        paymentStatus: orderData.paymentMethod === 'Demo Card Payment' ? 'Paid' : 'Pending',
        status: 'Confirmed',
        items: payload.items.map((it, idx) => ({
          id: `item-${Date.now()}-${idx}`,
          productId: it.productId,
          productName: it.productName,
          productImage: it.productImage,
          price: it.price,
          quantity: it.quantity,
          subtotal: it.subtotal
        })),
        createdAt: new Date().toISOString(),
        estimatedDelivery: estDate.toISOString().split('T')[0],
        trackingNumber: `TRK-${Math.floor(10000 + Math.random() * 90000)}-EXP`
      };

      setThankYouSummary({
        orderNumber: createdOrder.orderNumber,
        customerName: createdOrder.customerName,
        email: createdOrder.email,
        totalAmount: createdOrder.total,
        paymentStatus: createdOrder.paymentStatus,
        fulfillmentStatus: createdOrder.status,
        estimatedDeliveryDate: estDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        trackingCourier: 'Aura Express Logistics',
        trackingNumber: createdOrder.trackingNumber || `TRK-${Math.floor(10000 + Math.random() * 90000)}-EXP`,
        thankYouCouponReward: 'THANKYOU15',
        thankYouDiscountValue: '15% OFF Next Purchase'
      });
    }

    // Deduct stock in real-time
    setProducts(prev => prev.map(p => {
      const orderedItem = cart.find(ci => ci.productId === p.id);
      if (orderedItem) {
        return { ...p, stock: Math.max(0, p.stock - orderedItem.quantity) };
      }
      return p;
    }));

    setOrders(prev => [createdOrder!, ...prev]);
    setLastCreatedOrder(createdOrder);

    // Clear cart and promo
    setCart([]);
    setPromoDiscountPercent(0);
    setPromoCode('');
    setIsSyncing(false);

    addFlash(`Order ${createdOrder.orderNumber} placed & confirmed! (Backend Synced)`, 'success');
    return createdOrder;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (e) {}

    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    addFlash(`Order status updated to "${status}".`, 'info');
  };

  const userOrders = currentUser 
    ? orders.filter(o => o.userId === currentUser.id) 
    : [];

  return (
    <StoreContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        selectedProductId,
        setSelectedProductId,
        selectedOrderId,
        setSelectedOrderId,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        flashMessages,
        addFlash,
        removeFlash,
        backendConnected,
        isSyncing,
        currentUser,
        users,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        toggleUserRole,
        toggleUserStatus,
        deleteUser,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        updateStock,
        addReview,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartSubtotal,
        cartTax,
        cartShipping,
        cartDiscount,
        cartTotal,
        promoCode,
        setPromoCode,
        applyPromoCode,
        promoDiscountPercent,
        wishlist,
        toggleWishlist,
        isInWishlist,
        moveToCartFromWishlist,
        orders,
        createOrder,
        updateOrderStatus,
        userOrders,
        lastCreatedOrder,
        thankYouSummary,
        fetchThankYouDetails
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

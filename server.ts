import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const app技巧 = express();
const app = app技巧;
const PORT = 3000;

app.use(express.json());

// In-Memory Seed Data Store (persists for the life of the server process)
interface ProductModel {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  image: string;
  stock: number;
  rating: number;
  numReviews: number;
  featured: boolean;
  reviews: Array<{
    id: string;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
  createdAt: string;
}

interface OrderItemModel {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface OrderModel {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: OrderItemModel[];
  createdAt: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
}

const products: ProductModel[] = [
  {
    id: 'prod-1',
    name: 'Sony WH-1000XM5 Wireless Noise-Canceling Headphones',
    description: 'Industry-leading noise cancellation with two processors and 8 microphones. Exceptional sound quality with Hi-Res Audio, crystal clear hands-free calling, and up to 30-hour battery life with quick charging.',
    price: 349.99,
    originalPrice: 399.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    stock: 24,
    rating: 4.8,
    numReviews: 142,
    featured: true,
    reviews: [
      {
        id: 'rev-1',
        userId: 'user-demo-1',
        userName: 'Alex Morgan',
        rating: 5,
        comment: 'Best noise canceling headphones I have ever used. Battery life is stellar!',
        createdAt: '2026-08-15T14:30:00Z'
      },
      {
        id: 'rev-2',
        userId: 'user-demo-2',
        userName: 'Sarah Chen',
        rating: 4.5,
        comment: 'Super comfortable for long flights and work calls. Audio fidelity is crisp.',
        createdAt: '2026-08-20T09:15:00Z'
      }
    ],
    createdAt: '2026-08-01T10:00:00Z'
  },
  {
    id: 'prod-2',
    name: 'Apple Watch Ultra 2 Smartwatch Titanium Case',
    description: 'The most rugged and capable Apple Watch. Designed for endurance athletes, outdoor adventurers, and water sports lovers with precision dual-frequency GPS and up to 36 hours of battery life.',
    price: 749.00,
    originalPrice: 799.00,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    stock: 15,
    rating: 4.9,
    numReviews: 98,
    featured: true,
    reviews: [
      {
        id: 'rev-3',
        userId: 'user-demo-3',
        userName: 'David Miller',
        rating: 5,
        comment: 'Built like a tank. The display is ultra-bright even in blazing sunlight.',
        createdAt: '2026-08-18T16:20:00Z'
      }
    ],
    createdAt: '2026-08-02T11:00:00Z'
  },
  {
    id: 'prod-3',
    name: 'Classic Vintage Leather Biker Jacket',
    description: 'Handcrafted premium full-grain leather motorcycle jacket with tailored fit, heavy-duty YKK brass zippers, quilted interior lining, and weather-resistant finish.',
    price: 189.50,
    originalPrice: 249.99,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
    stock: 18,
    rating: 4.7,
    numReviews: 64,
    featured: true,
    reviews: [],
    createdAt: '2026-08-03T12:00:00Z'
  },
  {
    id: 'prod-4',
    name: 'Minimalist Ceramic Espresso Cup Set (4-Piece)',
    description: 'Artisanal matte ceramic coffee cups with natural oak coasters. Dishwasher safe, thermal retention double-wall feel, and modern Nordic minimalist aesthetic.',
    price: 42.00,
    originalPrice: 55.00,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    stock: 45,
    rating: 4.6,
    numReviews: 37,
    featured: false,
    reviews: [],
    createdAt: '2026-08-04T13:00:00Z'
  },
  {
    id: 'prod-5',
    name: 'Hydrating Botanical Facial Serum & Glow Elixir',
    description: 'Clean organic skincare formulated with cold-pressed rosehip oil, hyaluronic acid, vitamin C, and squalane for deep hydration, skin barrier repair, and radiant glow.',
    price: 36.00,
    originalPrice: 48.00,
    category: 'Beauty',
    image: 'https://images.unsplash.com/photo-1608248597359-07b9a5286591?auto=format&fit=crop&w=800&q=80',
    stock: 60,
    rating: 4.8,
    numReviews: 89,
    featured: true,
    reviews: [],
    createdAt: '2026-08-05T14:00:00Z'
  },
  {
    id: 'prod-6',
    name: 'Nike ZoomX Running Shoes High Performance',
    description: 'Engineered for responsive cushioning, speed, and endurance. Breathable Flyknit mesh upper with ZoomX foam midsole for energy return with every stride.',
    price: 159.99,
    originalPrice: 190.00,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    stock: 22,
    rating: 4.9,
    numReviews: 215,
    featured: true,
    reviews: [],
    createdAt: '2026-08-06T15:00:00Z'
  },
  {
    id: 'prod-7',
    name: 'Polarized Aviator Sunglasses Metallic Frame',
    description: 'Classic teardrop aviators featuring UV400 polarized scratch-resistant lenses, lightweight stainless steel frame, and adjustable silicone nose pads.',
    price: 49.99,
    originalPrice: 75.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    stock: 35,
    rating: 4.5,
    numReviews: 52,
    featured: false,
    reviews: [],
    createdAt: '2026-08-07T16:00:00Z'
  },
  {
    id: 'prod-8',
    name: 'Mechanical Ergonomic RGB Gaming Keyboard',
    description: 'Custom hot-swappable linear red switches, sound-dampening silicone layers, per-key RGB backlighting, and CNC aluminum top plate for tactile typing delight.',
    price: 119.00,
    originalPrice: 149.00,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    stock: 8,
    rating: 4.7,
    numReviews: 73,
    featured: false,
    reviews: [],
    createdAt: '2026-08-08T17:00:00Z'
  },
  {
    id: 'prod-9',
    name: 'Urban Canvas & Leather Commuter Backpack',
    description: 'Water-resistant waxed cotton canvas backpack with padded 16-inch laptop compartment, magnetic quick-release clasps, and ergonomic air-mesh shoulder straps.',
    price: 79.99,
    originalPrice: 99.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    stock: 28,
    rating: 4.6,
    numReviews: 44,
    featured: false,
    reviews: [],
    createdAt: '2026-08-09T18:00:00Z'
  },
  {
    id: 'prod-10',
    name: 'Aromatherapy Essential Oil Diffuser & Ambient Lamp',
    description: 'Ultrasonic whisper-quiet misting humidifier with 500ml water tank, 7-color soothing ambient LED lights, auto shut-off, and timer settings.',
    price: 34.50,
    originalPrice: 45.00,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=800&q=80',
    stock: 40,
    rating: 4.7,
    numReviews: 61,
    featured: false,
    reviews: [],
    createdAt: '2026-08-10T19:00:00Z'
  },
  {
    id: 'prod-11',
    name: 'Premium Silk Satin Button-Down Shirt',
    description: 'Luxurious 100% mulberry silk blouse with relaxed contemporary tailoring, mother-of-pearl buttons, and breathable lightweight feel.',
    price: 95.00,
    originalPrice: 130.00,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    stock: 14,
    rating: 4.5,
    numReviews: 29,
    featured: false,
    reviews: [],
    createdAt: '2026-08-11T20:00:00Z'
  },
  {
    id: 'prod-12',
    name: 'Stainless Steel Insulated Thermal Gym Bottle (32oz)',
    description: 'Double-walled vacuum insulated water bottle keeping liquids ice cold for 24 hours or piping hot for 12 hours. Sweat-free powder coat finish with leak-proof chug cap.',
    price: 28.00,
    originalPrice: 35.00,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    stock: 50,
    rating: 4.9,
    numReviews: 118,
    featured: true,
    reviews: [],
    createdAt: '2026-08-12T21:00:00Z'
  },
  {
    id: 'prod-13',
    name: 'Luxury Velvet Matte Lipstick Collection',
    description: 'Long-lasting high-pigment matte formulation enriched with Vitamin E and shea butter for intense color payoff without drying lips.',
    price: 24.00,
    originalPrice: 32.00,
    category: 'Beauty',
    image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
    stock: 3,
    rating: 4.6,
    numReviews: 83,
    featured: false,
    reviews: [],
    createdAt: '2026-08-13T22:00:00Z'
  },
  {
    id: 'prod-14',
    name: 'Swiss Chronograph Automatic Stainless Watch',
    description: 'Precision mechanical movement with sapphire crystal glass, 100m water resistance, tachymeter bezel, and luminous hands.',
    price: 450.00,
    originalPrice: 599.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
    stock: 6,
    rating: 4.9,
    numReviews: 41,
    featured: true,
    reviews: [],
    createdAt: '2026-08-14T23:00:00Z'
  }
];

const users = [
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
    createdAt: '2026-07-01T00:00:00Z',
    status: 'active'
  },
  {
    id: 'user-demo-1',
    name: 'John Doe',
    email: 'john@aurastore.com',
    role: 'customer',
    phone: '+1 (555) 321-7890',
    address: '123 Market Street, Apt 4B',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94103',
    createdAt: '2026-08-01T12:00:00Z',
    status: 'active'
  }
];

const orders: OrderModel[] = [
  {
    id: 'ord-1001',
    orderNumber: 'ORD-2026-9281',
    userId: 'user-demo-1',
    customerName: 'John Doe',
    email: 'john@aurastore.com',
    phone: '+1 (555) 321-7890',
    address: '123 Market Street, Apt 4B',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94103',
    subtotal: 349.99,
    discount: 35.00,
    tax: 25.20,
    shipping: 0,
    total: 340.19,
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
    createdAt: '2026-08-28T10:15:00Z',
    estimatedDelivery: '2026-09-03',
    trackingNumber: 'TRK-98214-EXP'
  }
];

const COUPONS: Record<string, number> = {
  THANKYOU15: 15,
  AURA10: 10,
  WELCOME20: 20,
  FLASH25: 25,
  FREESHIP: 100, // 100% off shipping
  VIP30: 30
};

// --- REST API ROUTES ---

// 1. Health & Server Info
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'AuraStore E-Commerce Backend Engine',
    version: '2.4.0',
    connected: true,
    totalProducts: products.length,
    totalOrders: orders.length,
    timestamp: new Date().toISOString()
  });
});

// 2. Get Products (with Search, Filter, Sort, Pagination)
app.get('/api/products', (req: Request, res: Response) => {
  const { category, search, minPrice, maxPrice, sortBy, featured } = req.query;

  let result = [...products];

  if (category && category !== 'all') {
    result = result.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  }

  if (search) {
    const term = String(search).toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  }

  if (minPrice) {
    result逗: result = result.filter(p => p.price >= parseFloat(String(minPrice)));
  }

  if (maxPrice) {
    result = result.filter(p => p.price <= parseFloat(String(maxPrice)));
  }

  if (featured === 'true') {
    result = result.filter(p => p.featured);
  }

  if (sortBy) {
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        // default by featured and id
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
    }
  }

  res.json({
    success: true,
    count: result.length,
    products: result
  });
});

// 3. Get Single Product
app.get('/api/products/:id', (req: Request, res: Response) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ success: true, product });
});

// 4. Create Product (Admin)
app.post('/api/products', (req: Request, res: Response) => {
  const { name, description, price, originalPrice, category, image, stock, featured } = req.body;
  if (!name || !price || !category) {
    return res.status(400).json({ error: 'Name, price, and category are required' });
  }

  const newProduct: ProductModel = {
    id: `prod-${Date.now()}`,
    name: String(name).trim(),
    description: String(description || '').trim(),
    price: parseFloat(price),
    originalPrice: originalPrice ? parseFloat(originalPrice) : parseFloat(price) * 1.2,
    category: String(category).trim(),
    image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    stock: parseInt(stock) || 10,
    rating: 5.0,
    numReviews: 0,
    featured: Boolean(featured),
    reviews: [],
    createdAt: new Date().toISOString()
  };

  products.unshift(newProduct);
  res.status(201).json({ success: true, message: 'Product created successfully', product: newProduct });
});

// 5. Update Product (Admin)
app.put('/api/products/:id', (req: Request, res: Response) => {
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  products[index] = {
    ...products[index],
    ...req.body
  };

  res.json({ success: true, message: 'Product updated successfully', product: products[index] });
});

// 6. Delete Product (Admin)
app.delete('/api/products/:id', (req: Request, res: Response) => {
  const index经常 = products.findIndex(p => p.id === req.params.id);
  if (index经常 === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const deleted = products.splice(index经常, 1)[0];
  res.json({ success: true, message: 'Product deleted', product: deleted });
});

// 7. Add Product Review
app.post('/api/products/:id/reviews', (req: Request, res: Response) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const { rating, comment, userName, userId } = req.body;
  if (!rating || !comment) {
    return res.status(400).json({ error: 'Rating and comment are required' });
  }

  const newReview = {
    id: `rev-${Date.now()}`,
    userId: userId || 'anonymous',
    userName: userName || 'Verified Customer',
    rating: Number(rating),
    comment: String(comment).trim(),
    createdAt: new Date().toISOString()
  };

  if (!product.reviews) {
    product.reviews = [];
  }
  product.reviews.unshift(newReview);

  // Recalculate average rating
  const totalScore = product.reviews.reduce((sum, r) => sum + r.rating, 0);
  product.rating = Number((totalScore / product.reviews.length).toFixed(1));
  product.numReviews = product.reviews.length;

  res.status(201).json({ success: true, message: 'Review added successfully', review: newReview, product });
});

// 8. Authentication Endpoints
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email.toLowerCase() === String(email).trim().toLowerCase());

  if (!user) {
    return res.status(401).json({ error: 'User not found with this email' });
  }

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    user,
    token: `aura-jwt-${Date.now()}`
  });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const existing = users.find(u => u.email.toLowerCase() === String(email).trim().toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'Email is already registered' });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    role: 'customer',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    createdAt: new Date().toISOString(),
    status: 'active'
  };

  users.push(newUser);
  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    user: newUser,
    token: `aura-jwt-${Date.now()}`
  });
});

// 9. Validate Promo Coupon
app.post('/api/coupons/validate', (req: Request, res: Response) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ error: 'Coupon code is required' });
  }

  const normalized = String(code).trim().toUpperCase();
  const discountPercent = COUPONS[normalized];

  if (discountPercent !== undefined) {
    res.json({
      valid: true,
      code: normalized,
      discountPercent,
      message: `Coupon "${normalized}" applied successfully! (${discountPercent}% off)`
    });
  } else {
    res.status(400).json({
      valid: false,
      message: 'Invalid promo code. Try THANKYOU15, AURA10, or FLASH25.'
    });
  }
});

// 10. Orders Management & Thank You Pipeline
app.get('/api/orders', (req: Request, res: Response) => {
  const { userId } = req.query;
  if (userId) {
    const userOrders = orders.filter(o => o.userId === userId);
    return res.json({ success: true, count: userOrders.length, orders: userOrders });
  }
  res.json({ success: true, count: orders.length, orders });
});

app.get('/api/orders/:id', (req: Request, res: Response) => {
  const order = orders.find(o => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json({ success: true, order });
});

// Dedicated Thank-You Verification & Live Tracking Endpoint
app.get('/api/thank-you/:orderNumber', (req: Request, res: Response) => {
  const order = orders.find(o => o.orderNumber === req.params.orderNumber || o.id === req.params.orderNumber);
  if (!order) {
    return res.status(404).json({ error: 'Order reference not found' });
  }

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 4);

  res.json({
    success: true,
    message: 'Thank you for your order with AuraStore!',
    order,
    thankYouSummary: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      email: order.email,
      totalAmount: order.total,
      paymentStatus: order.paymentStatus,
      fulfillmentStatus: order.status,
      estimatedDeliveryDate: estimatedDelivery.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      trackingCourier: 'Aura Express Logistics',
      trackingNumber: order.trackingNumber || `TRK-${Math.floor(10000 + Math.random() * 90000)}-EXP`,
      thankYouCouponReward: 'THANKYOU15',
      thankYouDiscountValue: '15% OFF Next Purchase'
    }
  });
});

// Place Order Endpoint (with automatic stock deduction and thank you payload generation)
app.post('/api/orders', (req: Request, res: Response) => {
  const {
    userId,
    customerName,
    email,
    phone,
    address,
    city,
    state,
    postalCode,
    paymentMethod,
    subtotal,
    discount,
    tax,
    shipping,
    total,
    items
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order items cannot be empty' });
  }

  // Stock check & deduction
  for (const item of items) {
    const prod = products.find(p => p.id === item.productId);
    if (!prod) {
      return res.status(400).json({ error: `Product ID "${item.productId}" not found` });
    }
    if (prod.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for "${prod.name}" (only ${prod.stock} left)` });
    }
  }

  // Deduct stock
  for (const item of items) {
    const prod = products.find(p => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  }

  const orderNum = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const estDate = new Date();
  estDate.setDate(estDate.getDate() + 4);

  const newOrder: OrderModel = {
    id: `ord-${Date.now()}`,
    orderNumber: orderNum,
    userId: userId || 'guest',
    customerName: customerName || 'Valued Customer',
    email: email || '',
    phone: phone || '',
    address: address || '',
    city: city || '',
    state: state || '',
    postalCode: postalCode || '',
    subtotal: Number(subtotal) || 0,
    discount: Number(discount) || 0,
    tax: Number(tax) || 0,
    shipping: Number(shipping) || 0,
    total: Number(total) || 0,
    paymentMethod: paymentMethod || 'Demo Card Payment',
    paymentStatus: paymentMethod === 'Demo Card Payment' ? 'Paid' : 'Pending',
    status: 'Confirmed',
    items: items.map((it: any) => ({
      id: `item-${Date.now()}-${it.productId}`,
      productId: it.productId,
      productName: it.productName || it.name,
      productImage: it.productImage || it.image,
      price: Number(it.price),
      quantity: Number(it.quantity),
      subtotal: Number((Number(it.price) * Number(it.quantity)).toFixed(2))
    })),
    createdAt: new Date().toISOString(),
    estimatedDelivery: estDate.toISOString().split('T')[0],
    trackingNumber: `TRK-${Math.floor(10000 + Math.random() * 90000)}-EXP`
  };

  orders.unshift(newOrder);

  res.status(201).json({
    success: true,
    message: 'Thank you! Your order has been placed successfully and synced with the backend.',
    order: newOrder,
    thankYouSummary: {
      orderNumber: newOrder.orderNumber,
      customerName: newOrder.customerName,
      estimatedDeliveryDate: estDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      thankYouCouponReward: 'THANKYOU15'
    }
  });
});

// Update Order Status (Admin)
app.put('/api/orders/:id/status', (req: Request, res: Response) => {
  const order = orders.find(o => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  order.status = status;
  if (status === 'Delivered') {
    order.paymentStatus = 'Paid';
  }

  res.json({ success: true, message: `Order status updated to ${status}`, order });
});

// 11. Admin Analytics
app.get('/api/analytics', (req: Request, res: Response) => {
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalItemsSold = orders.reduce((sum, o) => sum + o.items.reduce((s, it) => s + it.quantity, 0), 0);
  const lowStockCount = products.filter(p => p.stock <= 5).length;
  const pendingOrdersCount = orders.filter(o => o.status === 'Pending' || o.status === 'Processing').length;

  res.json({
    success: true,
    metrics: {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalOrders: orders.length,
      totalCustomers: users.length,
      totalProducts: products.length,
      totalItemsSold,
      lowStockCount,
      pendingOrdersCount,
      averageOrderValue: orders.length > 0 ? Number((totalRevenue / orders.length).toFixed(2)) : 0
    }
  });
});

// --- VITE MIDDLEWARE & SERVER INITIALIZATION ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AuraStore] Server running with connected backend at http://0.0.0.0:${PORT}`);
  });
}

startServer();

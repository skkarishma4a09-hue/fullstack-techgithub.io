export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  createdAt: string;
  status: 'active' | 'disabled';
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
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
  reviews?: Review[];
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'Cash on Delivery' | 'Demo Card Payment';

export interface ThankYouSummary {
  orderNumber: string;
  customerName: string;
  email: string;
  totalAmount: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  estimatedDeliveryDate: string;
  trackingCourier: string;
  trackingNumber: string;
  thankYouCouponReward: string;
  thankYouDiscountValue: string;
}

export interface Order {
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
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
}

export interface FlashMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export type PageView = 
  | 'home'
  | 'products'
  | 'product-details'
  | 'cart'
  | 'checkout'
  | 'thank-you'
  | 'orders'
  | 'invoice'
  | 'wishlist'
  | 'profile'
  | 'login'
  | 'register'
  | 'admin-dashboard'
  | 'admin-products'
  | 'admin-orders'
  | 'admin-users'
  | '404'
  | '403';

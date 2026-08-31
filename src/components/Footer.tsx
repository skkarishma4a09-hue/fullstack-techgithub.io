import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Headphones, 
  Mail, 
  Send, 
  Github, 
  Linkedin, 
  Heart,
  CreditCard
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentPage, setSelectedCategory, addFlash } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      addFlash('Please enter a valid email address.', 'warning');
      return;
    }
    addFlash('Thank you for subscribing! You received a 10% discount code: AURA10', 'success');
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-20">
      {/* Value Pillars Bar */}
      <div className="border-b border-slate-800/80 bg-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-800/50 flex items-center justify-center text-indigo-400 shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm">Free Express Shipping</h4>
                <p className="text-xs text-slate-400">On all orders over $100 nationwide</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm">30-Day Money Back</h4>
                <p className="text-xs text-slate-400">Hassle-free 100% money back returns</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-950/80 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm">Secure Checkout</h4>
                <p className="text-xs text-slate-400">256-bit encrypted data protection</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-800/50 flex items-center justify-center text-purple-400 shrink-0">
                <Headphones className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm">24/7 Dedicated Support</h4>
                <p className="text-xs text-slate-400">Live chat & prompt email response</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Aura<span className="text-indigo-400">Store</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              A modern, advanced full-stack e-commerce web platform engineered for high performance, seamless checkout pipelines, and real-time backend synchronization.
            </p>
            <div className="pt-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Subscribe for exclusive discounts
              </span>
              <form onSubmit={handleNewsletter} className="flex gap-2 max-w-sm">
                <div className="relative flex-1">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                  <Mail className="w-4 h-4 text-slate-500 absolute right-3 top-3 pointer-events-none" />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Join
                </button>
              </form>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Explore Store
            </h5>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => setCurrentPage('home')} className="hover:text-indigo-400 transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('all'); setCurrentPage('products'); }} className="hover:text-indigo-400 transition-colors">
                  All Products
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage('cart')} className="hover:text-indigo-400 transition-colors">
                  Shopping Cart
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage('wishlist')} className="hover:text-indigo-400 transition-colors">
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage('orders')} className="hover:text-indigo-400 transition-colors">
                  Track My Orders
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h5 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Top Categories
            </h5>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => { setSelectedCategory('Electronics'); setCurrentPage('products'); }} className="hover:text-indigo-400 transition-colors">
                  Electronics & Tech
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Fashion'); setCurrentPage('products'); }} className="hover:text-indigo-400 transition-colors">
                  Fashion Apparel
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Home'); setCurrentPage('products'); }} className="hover:text-indigo-400 transition-colors">
                  Home & Living
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Beauty'); setCurrentPage('products'); }} className="hover:text-indigo-400 transition-colors">
                  Beauty & Skincare
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Sports'); setCurrentPage('products'); }} className="hover:text-indigo-400 transition-colors">
                  Sports & Fitness
                </button>
              </li>
            </ul>
          </div>

          {/* Platform Architecture */}
          <div>
            <h5 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Full-Stack Platform
            </h5>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <span className="text-white font-medium">Frontend:</span> React 19 + Tailwind
              </li>
              <li>
                <span className="text-white font-medium">Backend:</span> Express REST API v2.4
              </li>
              <li>
                <span className="text-white font-medium">Auth:</span> Role-Based JWT Security
              </li>
              <li>
                <span className="text-white font-medium">Store:</span> Real-Time Stock Engine
              </li>
              <li>
                <span className="text-white font-medium">Status:</span> Connected & Verified
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800/80 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AuraStore Inc. All rights reserved. Advanced Full-Stack E-Commerce Platform.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <CreditCard className="w-4 h-4 text-indigo-400" />
              Supported: COD, Visa, MC, Amex, Apple Pay
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

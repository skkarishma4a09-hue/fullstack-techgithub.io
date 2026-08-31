import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  ShoppingBag, 
  ShoppingCart, 
  Heart, 
  User as UserIcon, 
  Search, 
  Menu, 
  X, 
  Shield, 
  Package, 
  LogOut, 
  Layers, 
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { CATEGORIES } from '../data/sampleProducts';

export const Navbar: React.FC = () => {
  const { 
    currentPage, 
    setCurrentPage, 
    currentUser, 
    logout, 
    cart, 
    wishlist, 
    searchQuery, 
    setSearchQuery,
    setSelectedCategory,
    login
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPage !== 'products') {
      setCurrentPage('products');
    }
  };

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId);
    setCategoryDropdownOpen(false);
    setMobileMenuOpen(false);
    setCurrentPage('products');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Announcement & Quick Demo Switcher */}
      <div className="bg-slate-900 text-slate-300 text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            REST API Connected
          </span>
          <span className="hidden sm:inline text-slate-300">Express Backend · SQLite/Live Store · Full-Stack</span>
        </div>

        {/* 1-Click Fast Demo Switcher */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-slate-400 hidden md:inline">Quick Demo Mode:</span>
          {!currentUser ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => login('admin@aurastore.com')}
                className="px-2.5 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors text-[11px] flex items-center gap-1 shadow-2xs"
                title="Log in as Admin"
              >
                <Shield className="w-3 h-3" />
                Admin Demo
              </button>
              <button
                onClick={() => login('john@aurastore.com')}
                className="px-2.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors text-[11px] flex items-center gap-1 border border-slate-700"
                title="Log in as Customer"
              >
                <UserIcon className="w-3 h-3" />
                Customer Demo
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-medium text-[11px]">
                {currentUser.role === 'admin' ? '🛡️ Admin:' : '👤 User:'} {currentUser.name}
              </span>
              {currentUser.role !== 'admin' ? (
                <button
                  onClick={() => login('admin@aurastore.com')}
                  className="text-[11px] text-indigo-300 hover:text-white underline underline-offset-2"
                >
                  Switch to Admin
                </button>
              ) : (
                <button
                  onClick={() => login('john@aurastore.com')}
                  className="text-[11px] text-indigo-300 hover:text-white underline underline-offset-2"
                >
                  Switch to Customer
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4">
          {/* Logo */}
          <button
            id="brand-logo-btn"
            onClick={() => setCurrentPage('home')}
            className="flex items-center gap-2.5 text-left group focus:outline-hidden"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-1">
                Aura<span className="text-indigo-600 font-extrabold">Store</span>
              </span>
              <span className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 -mt-1">
                Modern E-Commerce
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 font-medium text-sm text-slate-600">
            <button
              id="nav-home-btn"
              onClick={() => setCurrentPage('home')}
              className={`px-3.5 py-2 rounded-lg transition-colors ${
                currentPage === 'home'
                  ? 'text-indigo-600 bg-indigo-50 font-semibold'
                  : 'hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Home
            </button>

            <button
              id="nav-products-btn"
              onClick={() => {
                setSelectedCategory('all');
                setCurrentPage('products');
              }}
              className={`px-3.5 py-2 rounded-lg transition-colors ${
                currentPage === 'products'
                  ? 'text-indigo-600 bg-indigo-50 font-semibold'
                  : 'hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Products
            </button>

            {/* Categories Dropdown */}
            <div className="relative">
              <button
                id="nav-categories-dropdown-btn"
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                className="px-3.5 py-2 rounded-lg hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1 transition-colors"
              >
                Categories
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${categoryDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {categoryDropdownOpen && (
                <div 
                  className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-150 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onMouseLeave={() => setCategoryDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 text-xs font-semibold uppercase text-slate-400 tracking-wider">
                    Browse Categories
                  </div>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.id)}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between transition-colors"
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                        {cat.count}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {currentUser && (
              <button
                id="nav-orders-btn"
                onClick={() => setCurrentPage('orders')}
                className={`px-3.5 py-2 rounded-lg transition-colors ${
                  currentPage === 'orders'
                    ? 'text-indigo-600 bg-indigo-50 font-semibold'
                    : 'hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                My Orders
              </button>
            )}

            {currentUser?.role === 'admin' && (
              <button
                id="nav-admin-dashboard-btn"
                onClick={() => setCurrentPage('admin-dashboard')}
                className={`px-3.5 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                  currentPage.startsWith('admin')
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-indigo-100/70 text-indigo-700 hover:bg-indigo-200/70'
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </button>
            )}
          </nav>

          {/* Search Bar */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="hidden md:flex flex-1 max-w-xs xl:max-w-sm relative items-center"
          >
            <input
              id="global-search-input"
              type="text"
              placeholder="Search products, brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border border-transparent focus:border-indigo-500 focus:bg-white rounded-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Wishlist */}
            <button
              id="nav-wishlist-btn"
              onClick={() => {
                if (!currentUser) {
                  setCurrentPage('login');
                } else {
                  setCurrentPage('wishlist');
                }
              }}
              className="relative p-2.5 rounded-xl text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              id="nav-cart-btn"
              onClick={() => setCurrentPage('cart')}
              className={`relative p-2.5 rounded-xl transition-colors flex items-center gap-2 ${
                currentPage === 'cart' 
                  ? 'bg-indigo-50 text-indigo-600' 
                  : 'text-slate-700 hover:bg-slate-100 hover:text-indigo-600'
              }`}
              aria-label="Shopping Cart"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCartItems > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* User Account / Auth */}
            {currentUser ? (
              <div className="relative">
                <button
                  id="user-menu-btn"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 max-w-[100px] truncate hidden sm:inline">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-150 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{currentUser.name}</p>
                      <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                      <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        currentUser.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {currentUser.role.toUpperCase()}
                      </span>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          setCurrentPage('profile');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        My Profile
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          setCurrentPage('orders');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <Package className="w-4 h-4 text-slate-400" />
                        My Orders
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          setCurrentPage('wishlist');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <Heart className="w-4 h-4 text-slate-400" />
                        My Wishlist ({wishlist.length})
                      </button>

                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            setCurrentPage('admin-dashboard');
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 font-medium flex items-center gap-2"
                        >
                          <Shield className="w-4 h-4 text-indigo-600" />
                          Admin Dashboard
                        </button>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="nav-login-btn"
                  onClick={() => setCurrentPage('login')}
                  className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  Sign In
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => setCurrentPage('register')}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors hidden sm:inline-flex"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Open navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          </form>

          <div className="flex flex-col gap-1 font-medium text-sm">
            <button
              onClick={() => {
                setCurrentPage('home');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 rounded-lg hover:bg-slate-100"
            >
              Home
            </button>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setCurrentPage('products');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 rounded-lg hover:bg-slate-100"
            >
              All Products
            </button>
            <button
              onClick={() => {
                setCurrentPage('cart');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center justify-between"
            >
              <span>Cart</span>
              {totalCartItems > 0 && (
                <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {totalCartItems}
                </span>
              )}
            </button>

            {currentUser && (
              <>
                <button
                  onClick={() => {
                    setCurrentPage('orders');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-lg hover:bg-slate-100"
                >
                  My Orders
                </button>
                <button
                  onClick={() => {
                    setCurrentPage('wishlist');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-lg hover:bg-slate-100"
                >
                  Wishlist ({wishlist.length})
                </button>
                <button
                  onClick={() => {
                    setCurrentPage('profile');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-lg hover:bg-slate-100"
                >
                  My Profile
                </button>
              </>
            )}

            {currentUser?.role === 'admin' && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 px-3">Admin Tools</span>
                <button
                  onClick={() => {
                    setCurrentPage('admin-dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 font-semibold mt-1"
                >
                  Admin Dashboard
                </button>
                <button
                  onClick={() => {
                    setCurrentPage('admin-products');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700"
                >
                  Manage Products
                </button>
                <button
                  onClick={() => {
                    setCurrentPage('admin-orders');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700"
                >
                  Manage Orders
                </button>
                <button
                  onClick={() => {
                    setCurrentPage('admin-users');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700"
                >
                  Manage Users
                </button>
              </div>
            )}

            {!currentUser ? (
              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button
                  onClick={() => {
                    setCurrentPage('login');
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 text-center text-sm font-semibold border border-slate-200 rounded-xl"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setCurrentPage('register');
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 text-center text-sm font-semibold bg-indigo-600 text-white rounded-xl"
                >
                  Register
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-rose-600 font-semibold hover:bg-rose-50 rounded-lg mt-2 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

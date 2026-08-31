import React, { useState, useRef, useEffect } from 'react';
import { useSocial } from '../context/SocialContext';
import {
  Sparkles,
  Search,
  PlusCircle,
  Bell,
  MessageCircle,
  BarChart3,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  Bookmark,
  HeartHandshake,
  Check,
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    users,
    notifications,
    unreadMessagesCount,
    activePage,
    theme,
    toggleTheme,
    navigateTo,
    quickSwitchAccount,
    setIsCreatePostOpen,
    setIsLogoutModalOpen,
    searchQuery,
    setSearchQuery
  } = useSocial();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isDemoSwitchOpen, setIsDemoSwitchOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const demoSwitchRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (demoSwitchRef.current && !demoSwitchRef.current.contains(event.target as Node)) {
        setIsDemoSwitchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigateTo('explore');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 transition-colors">
      {/* Top Banner: Real-time Status & Quick Switcher */}
      <div className="bg-neutral-950 text-neutral-300 text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Full-Stack Express &amp; Gemini 2.5 REST API Active
          </span>
          <span className="hidden sm:inline text-neutral-400">
            Advanced Social Platform · Stories · Polls · Real-Time Chat · Analytics
          </span>
        </div>

        {/* 1-Click Fast Switcher for Testing */}
        <div className="flex items-center gap-2 relative" ref={demoSwitchRef}>
          <span className="text-neutral-400 hidden md:inline text-[11px]">Demo Persona:</span>
          {currentUser ? (
            <div className="relative">
              <button
                id="demo-user-switch-btn"
                onClick={() => setIsDemoSwitchOpen(!isDemoSwitchOpen)}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-indigo-300 hover:text-white text-[11px] font-medium border border-neutral-700 transition-colors"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-3.5 h-3.5 rounded-full object-cover"
                />
                <span>@{currentUser.username}</span>
                <ChevronDown className="w-3 h-3 text-neutral-400" />
              </button>

              {isDemoSwitchOpen && (
                <div className="absolute right-0 mt-1 w-56 bg-neutral-900 border border-neutral-700 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
                    Switch Test Persona (1-Click)
                  </div>
                  <div className="py-1 space-y-0.5 max-h-48 overflow-y-auto">
                    {users.map(u => (
                      <button
                        key={u.id}
                        onClick={() => {
                          quickSwitchAccount(u.username);
                          setIsDemoSwitchOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                          currentUser.id === u.id
                            ? 'bg-indigo-600/30 text-indigo-300 font-semibold'
                            : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <img src={u.avatar} alt={u.name} className="w-5 h-5 rounded-full object-cover shrink-0" />
                          <div className="truncate">
                            <p className="truncate text-[11px] leading-tight">{u.name}</p>
                            <p className="text-[10px] text-neutral-400 leading-tight">@{u.username}</p>
                          </div>
                        </div>
                        {currentUser.id === u.id && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => navigateTo('login')}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
            >
              Sign In to Demo
            </button>
          )}

          <button
            onClick={() => navigateTo('thank-you')}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-[11px] font-semibold transition-colors"
            title="View Project Showcase & Summary"
          >
            <HeartHandshake className="w-3 h-3 text-indigo-300" />
            <span className="hidden sm:inline">Project Summary</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <button
          onClick={() => navigateTo('feed')}
          className="flex items-center gap-2.5 group focus:outline-hidden text-left"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-1">
              Social<span className="text-indigo-600 dark:text-indigo-400">Connect</span>
            </span>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 -mt-1">
              Advanced Creator Platform
            </span>
          </div>
        </button>

        {/* Center: Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search creators, #hashtags, code snippets, posts..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 rounded-full text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            />
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-2.5" />
          </div>
        </form>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Dark / Light Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {currentUser ? (
            <>
              {/* Creator Studio Shortcut */}
              <button
                onClick={() => navigateTo('analytics')}
                className={`p-2 rounded-xl transition-colors hidden sm:flex ${
                  activePage === 'analytics'
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
                title="Creator Studio & Analytics"
              >
                <BarChart3 className="w-4 h-4" />
              </button>

              {/* Direct Messages Shortcut */}
              <button
                onClick={() => navigateTo('messages')}
                className={`relative p-2 rounded-xl transition-colors ${
                  activePage === 'messages'
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
                title="Direct Messages"
              >
                <MessageCircle className="w-4 h-4" />
                {unreadMessagesCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-indigo-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                    {unreadMessagesCount}
                  </span>
                )}
              </button>

              {/* Notifications Bell */}
              <button
                onClick={() => navigateTo('notifications')}
                className={`relative p-2 rounded-xl transition-colors ${
                  activePage === 'notifications'
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Create Post Button */}
              <button
                onClick={() => setIsCreatePostOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all hover:scale-102"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create</span>
              </button>

              {/* User Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-indigo-500/30 transition-all"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-600/30"
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 p-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-700/60">
                      <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-neutral-400 truncate">@{currentUser.username}</p>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <button
                        onClick={() => {
                          navigateTo('profile', { userId: currentUser.id });
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/60 flex items-center gap-2 transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-neutral-400" />
                        My Profile
                      </button>

                      <button
                        onClick={() => {
                          navigateTo('analytics');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/60 flex items-center gap-2 transition-colors"
                      >
                        <BarChart3 className="w-4 h-4 text-neutral-400" />
                        Creator Studio
                      </button>

                      <button
                        onClick={() => {
                          navigateTo('bookmarks');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/60 flex items-center gap-2 transition-colors"
                      >
                        <Bookmark className="w-4 h-4 text-neutral-400" />
                        Saved Bookmarks
                      </button>

                      <button
                        onClick={() => {
                          navigateTo('thank-you');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center gap-2 font-medium transition-colors"
                      >
                        <HeartHandshake className="w-4 h-4 text-indigo-500" />
                        Platform Summary
                      </button>
                    </div>

                    <div className="pt-1 mt-1 border-t border-neutral-100 dark:border-neutral-700/60">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsLogoutModalOpen(true);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 font-medium transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateTo('login')}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                Log In
              </button>
              <button
                onClick={() => navigateTo('register')}
                className="px-4 py-1.5 rounded-full text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

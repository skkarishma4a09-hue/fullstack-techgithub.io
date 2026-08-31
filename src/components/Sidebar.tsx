import React from 'react';
import { useSocial } from '../context/SocialContext';
import {
  Home,
  Compass,
  MessageCircle,
  Bell,
  BarChart3,
  Bookmark,
  User as UserIcon,
  HeartHandshake,
  PlusCircle,
  LogOut,
  Sparkles,
  Sliders
} from 'lucide-react';
import { PageType } from '../types';

export const Sidebar: React.FC = () => {
  const {
    currentUser,
    activePage,
    notifications,
    unreadMessagesCount,
    navigateTo,
    setIsCreatePostOpen,
    setIsLogoutModalOpen
  } = useSocial();

  const unreadNotifCount = notifications.filter(n => !n.isRead).length;

  const navItems: { id: PageType; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'feed', label: 'Home Feed', icon: Home },
    { id: 'explore', label: 'Explore & Search', icon: Compass },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadMessagesCount },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifCount },
    { id: 'analytics', label: 'Creator Studio', icon: BarChart3 },
    { id: 'bookmarks', label: 'Saved Posts', icon: Bookmark },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
    { id: 'thank-you', label: 'Platform Summary', icon: HeartHandshake }
  ];

  return (
    <aside className="hidden lg:flex flex-col justify-between w-64 sticky top-20 h-[calc(100vh-6rem)] pb-4">
      {/* Navigation Links */}
      <div className="space-y-5">
        <nav className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive =
              activePage === item.id ||
              (item.id === 'profile' && activePage === 'profile' && currentUser?.id === currentUser?.id);

            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                onClick={() => {
                  if (item.id === 'profile' && currentUser) {
                    navigateTo('profile', { userId: currentUser.id });
                  } else {
                    navigateTo(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 translate-x-1'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-neutral-500 dark:text-neutral-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isActive ? 'bg-white text-indigo-700' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Big Create Post Button */}
        {currentUser ? (
          <button
            id="sidebar-create-post-btn"
            onClick={() => setIsCreatePostOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-extrabold shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Post</span>
          </button>
        ) : (
          <button
            onClick={() => navigateTo('login')}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-4 h-4" />
            <span>Sign In to Post</span>
          </button>
        )}
      </div>

      {/* Bottom User Card */}
      {currentUser && (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl p-3 border border-neutral-200 dark:border-neutral-800 shadow-xs flex items-center justify-between gap-2">
          <button
            onClick={() => navigateTo('profile', { userId: currentUser.id })}
            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-80 transition-opacity"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/20 flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">{currentUser.name}</p>
              <p className="text-[11px] text-neutral-400 truncate">@{currentUser.username}</p>
            </div>
          </button>

          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex-shrink-0"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </aside>
  );
};

import React from 'react';
import { useSocial } from '../context/SocialContext';
import { Home, Compass, PlusCircle, Bell, MessageCircle, User as UserIcon } from 'lucide-react';
import { PageType } from '../types';

export const BottomNav: React.FC = () => {
  const {
    currentUser,
    activePage,
    notifications,
    unreadMessagesCount,
    navigateTo,
    setIsCreatePostOpen
  } = useSocial();

  const unreadNotifCount = notifications.filter(n => !n.isRead).length;

  const items: { id: PageType; label: string; icon: React.FC<{ className?: string }>; badge?: number; isAction?: boolean }[] = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'feed', label: 'Post', icon: PlusCircle, isAction: true },
    { id: 'messages', label: 'Chats', icon: MessageCircle, badge: unreadMessagesCount },
    { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
    { id: 'profile', label: 'Profile', icon: UserIcon }
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 px-2 py-1.5 flex items-center justify-around">
      {items.map((item, idx) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;

        if (item.isAction) {
          return (
            <button
              key={idx}
              onClick={() => {
                if (currentUser) {
                  setIsCreatePostOpen(true);
                } else {
                  navigateTo('login');
                }
              }}
              className="w-11 h-11 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 -mt-4 transition-transform active:scale-95"
              aria-label="Create Post"
            >
              <PlusCircle className="w-6 h-6" />
            </button>
          );
        }

        return (
          <button
            key={idx}
            onClick={() => {
              if (item.id === 'profile' && currentUser) {
                navigateTo('profile', { userId: currentUser.id });
              } else {
                navigateTo(item.id);
              }
            }}
            className={`flex flex-col items-center justify-center p-1.5 rounded-xl text-[10px] font-bold relative transition-colors ${
              isActive
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

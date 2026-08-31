import React, { useState } from 'react';
import { useSocial } from '../context/SocialContext';
import {
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
  CheckCheck,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    markNotificationsRead,
    currentUser,
    navigateTo
  } = useSocial();

  const [filter, setFilter] = useState<'all' | 'likes' | 'comments' | 'follows'>('all');

  const filteredNotifs = notifications.filter(n => {
    if (filter === 'likes') return n.type === 'like';
    if (filter === 'comments') return n.type === 'comment';
    if (filter === 'follows') return n.type === 'follow';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />;
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-indigo-500 fill-indigo-500/20" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-emerald-500" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header & Mark All as Read */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
              Notifications ({notifications.filter(n => !n.isRead).length} unread)
            </h1>
            <p className="text-[11px] text-slate-400">Activity and interactions with your posts</p>
          </div>
        </div>

        <button
          onClick={() => markNotificationsRead()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          <span>Mark All Read</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center bg-white dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        {(['all', 'likes', 'comments', 'follows'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
              filter === tab
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifs.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-10 border border-slate-200 dark:border-slate-700 text-center text-xs text-slate-400 space-y-2">
            <Bell className="w-8 h-8 text-slate-400 mx-auto" />
            <p>No notifications in this category yet.</p>
          </div>
        ) : (
          filteredNotifs.map(n => (
            <div
              key={n.id}
              onClick={() => {
                markNotificationsRead(n.id);
                if (n.postId) {
                  navigateTo('post-details', { postId: n.postId });
                } else {
                  navigateTo('profile', { userId: n.sender.id });
                }
              }}
              className={`p-4 rounded-3xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                !n.isRead
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/60 shadow-xs'
                  : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={n.sender.avatar}
                    alt={n.sender.name}
                    className="w-11 h-11 rounded-2xl object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-slate-800 shadow-xs flex items-center justify-center">
                    {getIcon(n.type)}
                  </div>
                </div>

                <div className="min-w-0 text-xs">
                  <p className="text-slate-900 dark:text-white leading-snug">
                    <span className="font-extrabold">{n.sender.name}</span>{' '}
                    <span className="text-slate-600 dark:text-slate-300">{n.text}</span>
                  </p>
                  {n.postSnippet && (
                    <p className="text-[11px] text-slate-400 italic truncate mt-0.5 max-w-md">
                      &ldquo;{n.postSnippet}&rdquo;
                    </p>
                  )}
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
                )}
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

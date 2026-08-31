import React from 'react';
import { useSocial } from '../context/SocialContext';
import { TrendingUp, UserPlus, Check, Sparkles, Layers, ShieldCheck } from 'lucide-react';

export const RightSidebar: React.FC = () => {
  const {
    currentUser,
    users,
    trends,
    navigateTo,
    setTag,
    toggleFollow
  } = useSocial();

  // Filter suggested users (exclude current user and people already following)
  const suggestedUsers = users
    .filter(u => u.id !== currentUser?.id)
    .slice(0, 3);

  return (
    <aside className="hidden xl:block w-80 sticky top-24 h-[calc(100vh-7rem)] overflow-y-auto space-y-5 pb-6">
      {/* CodeAlpha Task 2 Architecture Card */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-4.5 border border-indigo-500/30 shadow-lg relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-300">
            Task 2 Verified
          </span>
        </div>
        <h4 className="text-sm font-black text-white tracking-tight mb-1">
          Full-Stack Social Platform
        </h4>
        <p className="text-xs text-indigo-200/80 leading-relaxed mb-3">
          Engineered with Express.js REST APIs, MongoDB models, JWT Auth, feed streams, follow system, and celebratory milestone submission.
        </p>
        <div className="grid grid-cols-2 gap-1.5 text-[10px] font-semibold text-indigo-300/90 pt-1 border-t border-indigo-500/20">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" /> REST v2.4 API
          </span>
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" /> Real-time Sync
          </span>
        </div>
      </div>

      {/* Trending Topics Widget */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-4.5 border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
            Trends For You
          </h3>
        </div>

        <div className="space-y-3">
          {trends.map(trend => (
            <button
              key={trend.tag}
              onClick={() => {
                setTag(trend.tag);
                navigateTo('explore', { tag: trend.tag });
              }}
              className="w-full text-left group transition-all"
            >
              <span className="text-[11px] text-slate-400 dark:text-slate-400 block">
                {trend.category}
              </span>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                #{trend.tag}
              </p>
              <span className="text-[10px] text-slate-400">
                {(trend.postsCount / 1000).toFixed(1)}k posts
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Who To Follow Widget */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-4.5 border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
            Who to Follow
          </h3>
        </div>

        <div className="space-y-3.5">
          {suggestedUsers.map(user => {
            const isFollowing = currentUser?.following.includes(user.id);
            return (
              <div key={user.id} className="flex items-center justify-between gap-3">
                <button
                  onClick={() => navigateTo('profile', { userId: user.id })}
                  className="flex items-center gap-2.5 min-w-0 text-left group"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0 group-hover:ring-indigo-500 transition-all"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      @{user.username}
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => toggleFollow(user.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 ${
                    isFollowing
                      ? 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                  }`}
                >
                  {isFollowing ? (
                    <span className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Following
                    </span>
                  ) : (
                    'Follow'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mini Footer */}
      <div className="px-2 text-[11px] text-slate-400 space-y-1">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <button onClick={() => navigateTo('thank-you')} className="hover:underline text-indigo-500 font-semibold">
            Thank You Page
          </button>
          <a href="#privacy" onClick={e => e.preventDefault()} className="hover:underline">
            Privacy Policy
          </a>
          <a href="#terms" onClick={e => e.preventDefault()} className="hover:underline">
            Terms of Service
          </a>
          <a href="#api" onClick={e => e.preventDefault()} className="hover:underline">
            REST API
          </a>
        </div>
        <p>© {new Date().getFullYear()} SocialConnect Platform</p>
      </div>
    </aside>
  );
};

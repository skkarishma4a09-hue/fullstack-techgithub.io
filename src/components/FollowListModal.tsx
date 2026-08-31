import React from 'react';
import { useSocial } from '../context/SocialContext';
import { X, Users, Check } from 'lucide-react';

export const FollowListModal: React.FC = () => {
  const {
    isFollowListOpen,
    closeFollowListModal,
    followListType,
    followListUserId,
    users,
    currentUser,
    toggleFollow,
    navigateTo
  } = useSocial();

  if (!isFollowListOpen || !followListUserId) return null;

  const targetUser = users.find(u => u.id === followListUserId);
  if (!targetUser) return null;

  const listIds = followListType === 'followers' ? targetUser.followers : targetUser.following;
  const listUsers = users.filter(u => listIds.includes(u.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-in zoom-in-95 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-150 dark:border-slate-700/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white capitalize">
                {followListType} ({listUsers.length})
              </h2>
              <p className="text-[11px] text-slate-400">@{targetUser.username}</p>
            </div>
          </div>
          <button
            onClick={closeFollowListModal}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Users */}
        <div className="p-4 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/60 space-y-2">
          {listUsers.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No {followListType} found for this user yet.
            </div>
          ) : (
            listUsers.map(u => {
              const isFollowing = currentUser?.following.includes(u.id);
              const isSelf = currentUser?.id === u.id;

              return (
                <div key={u.id} className="pt-2 flex items-center justify-between gap-3">
                  <button
                    onClick={() => {
                      closeFollowListModal();
                      navigateTo('profile', { userId: u.id });
                    }}
                    className="flex items-center gap-3 min-w-0 text-left group"
                  >
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-10 h-10 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 transition-colors">
                        {u.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">@{u.username}</p>
                    </div>
                  </button>

                  {!isSelf && (
                    <button
                      onClick={() => toggleFollow(u.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all shrink-0 ${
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
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

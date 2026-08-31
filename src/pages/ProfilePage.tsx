import React, { useState } from 'react';
import { useSocial } from '../context/SocialContext';
import { PostCard } from '../components/PostCard';
import {
  Calendar,
  MapPin,
  Globe,
  Edit3,
  Check,
  Sparkles,
  Heart,
  Grid,
  FileText,
  UserPlus
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    users,
    posts,
    activeProfileUserId,
    setIsEditProfileOpen,
    openFollowListModal,
    toggleFollow,
    navigateTo
  } = useSocial();

  const [activeTab, setActiveTab] = useState<'posts' | 'media' | 'likes'>('posts');

  // Determine which user profile to show (defaults to activeProfileUserId, or currentUser, or user-1)
  const targetId = activeProfileUserId || currentUser?.id || 'user-1';
  const profileUser = users.find(u => u.id === targetId) || currentUser || users[0];

  const isSelf = currentUser?.id === profileUser.id;
  const isFollowing = currentUser?.following.includes(profileUser.id);

  // Filter posts
  const userPosts = posts.filter(p => p.userId === profileUser.id);
  const userMediaPosts = userPosts.filter(p => !!p.image);
  const userLikedPosts = posts.filter(p => p.likes.includes(profileUser.id));

  const totalLikesReceived = userPosts.reduce((acc, p) => acc + p.likes.length, 0);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Profile Card Container */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden">
        {/* Cover Photo */}
        <div className="h-40 sm:h-52 w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 relative">
          {profileUser.coverImage ? (
            <img
              src={profileUser.coverImage}
              alt="Profile Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full opacity-30 bg-pattern" />
          )}
        </div>

        {/* Profile Details Header */}
        <div className="px-5 sm:px-6 pb-6 pt-0 relative">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-4">
            {/* Avatar */}
            <div className="relative">
              <img
                src={profileUser.avatar}
                alt={profileUser.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-4 ring-white dark:ring-slate-800 shadow-lg bg-white dark:bg-slate-800"
              />
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-800" />
            </div>

            {/* Profile Action Buttons */}
            <div>
              {isSelf ? (
                <button
                  onClick={() => setIsEditProfileOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white text-xs font-bold transition-all shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <button
                  onClick={() => toggleFollow(profileUser.id)}
                  className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl text-xs font-bold transition-all shadow-xs ${
                    isFollowing
                      ? 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* User Name & Badges */}
          <div className="space-y-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  {profileUser.name}
                </h1>
                {profileUser.badges?.map(b => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    {b}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400">@{profileUser.username}</p>
            </div>

            {/* Bio */}
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-xl">
              {profileUser.bio}
            </p>

            {/* Meta Tags: Location, Website, Joined Date */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
              {profileUser.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{profileUser.location}</span>
                </div>
              )}
              {profileUser.website && (
                <a
                  href={profileUser.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{profileUser.website.replace('https://', '')}</span>
                </a>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Joined {profileUser.joinedDate}</span>
              </div>
            </div>

            {/* Interactive Stats Metric Row */}
            <div className="grid grid-cols-4 gap-2 pt-4 border-t border-slate-150 dark:border-slate-700/60 text-center">
              <div className="p-2 rounded-2xl bg-slate-50 dark:bg-slate-900/40">
                <span className="block text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {userPosts.length}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Posts
                </span>
              </div>

              <button
                onClick={() => openFollowListModal(profileUser.id, 'followers')}
                className="p-2 rounded-2xl bg-slate-50 dark:bg-slate-900/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
              >
                <span className="block text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {profileUser.followers.length}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Followers
                </span>
              </button>

              <button
                onClick={() => openFollowListModal(profileUser.id, 'following')}
                className="p-2 rounded-2xl bg-slate-50 dark:bg-slate-900/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
              >
                <span className="block text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {profileUser.following.length}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Following
                </span>
              </button>

              <div className="p-2 rounded-2xl bg-slate-50 dark:bg-slate-900/40">
                <span className="block text-sm sm:text-base font-black text-rose-500">
                  {totalLikesReceived}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Likes
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Content Tabs */}
      <div className="flex items-center bg-white dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'posts'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Posts ({userPosts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('media')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'media'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>Media ({userMediaPosts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('likes')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'likes'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Liked ({userLikedPosts.length})</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="space-y-4">
        {activeTab === 'posts' && (
          userPosts.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-10 border border-slate-200 dark:border-slate-700 text-center text-xs text-slate-400">
              No posts shared by @{profileUser.username} yet.
            </div>
          ) : (
            userPosts.map(p => <PostCard key={p.id} post={p} />)
          )
        )}

        {activeTab === 'media' && (
          userMediaPosts.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-10 border border-slate-200 dark:border-slate-700 text-center text-xs text-slate-400">
              No photos or visual media uploaded yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {userMediaPosts.map(p => (
                <button
                  key={p.id}
                  onClick={() => navigateTo('post-details', { postId: p.id })}
                  className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 group focus:outline-hidden"
                >
                  <img
                    src={p.image}
                    alt="User media"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </button>
              ))}
            </div>
          )
        )}

        {activeTab === 'likes' && (
          userLikedPosts.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-10 border border-slate-200 dark:border-slate-700 text-center text-xs text-slate-400">
              No liked posts found.
            </div>
          ) : (
            userLikedPosts.map(p => <PostCard key={p.id} post={p} />)
          )
        )}
      </div>
    </div>
  );
};

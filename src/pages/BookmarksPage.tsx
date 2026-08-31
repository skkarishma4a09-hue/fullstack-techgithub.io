import React from 'react';
import { useSocial } from '../context/SocialContext';
import { PostCard } from '../components/PostCard';
import { Bookmark, ArrowLeft } from 'lucide-react';

export const BookmarksPage: React.FC = () => {
  const { posts, bookmarks, navigateTo } = useSocial();

  const savedPosts = posts.filter(p => bookmarks.includes(p.id));

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
              Saved Bookmarks ({savedPosts.length})
            </h1>
            <p className="text-[11px] text-slate-400">Your personal collection of favorite posts</p>
          </div>
        </div>

        <button
          onClick={() => navigateTo('feed')}
          className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200"
        >
          Back to Feed
        </button>
      </div>

      {/* Bookmarks List */}
      <div className="space-y-4">
        {savedPosts.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 border border-slate-200 dark:border-slate-700 text-center space-y-3">
            <Bookmark className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">No saved bookmarks yet</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Tap the bookmark icon on any post in your feed to save it here for later reference.
            </p>
            <button
              onClick={() => navigateTo('feed')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-indigo-700 transition-colors"
            >
              Explore Feed
            </button>
          </div>
        ) : (
          savedPosts.map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};

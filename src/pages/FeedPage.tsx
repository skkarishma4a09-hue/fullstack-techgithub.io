import React, { useState } from 'react';
import { useSocial } from '../context/SocialContext';
import { PostCard } from '../components/PostCard';
import { StoryTray } from '../components/StoryTray';
import {
  Sparkles,
  Users,
  Image as ImageIcon,
  Send,
  PlusCircle,
  BarChart2,
  Code2,
  Mic,
  MessageSquare
} from 'lucide-react';

export const FeedPage: React.FC = () => {
  const {
    posts,
    currentUser,
    feedFilter,
    setFeedFilter,
    createPost,
    setIsCreatePostOpen,
    navigateTo,
    isLoading
  } = useSocial();

  const [quickContent, setQuickContent] = useState('');

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickContent.trim()) return;
    const success = await createPost(quickContent);
    if (success) {
      setQuickContent('');
    }
  };

  // Filter posts based on active tab
  const filteredPosts = posts.filter(post => {
    if (feedFilter === 'following' && currentUser) {
      return (
        post.userId === currentUser.id ||
        currentUser.following.includes(post.userId)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* 24H Community Stories Carousel */}
      <StoryTray />

      {/* Feed Tabs: For You vs Following */}
      <div className="flex items-center justify-between bg-white dark:bg-neutral-900 p-1.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <button
          id="tab-for-you"
          onClick={() => setFeedFilter('all')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
            feedFilter === 'all'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>For You</span>
        </button>

        <button
          id="tab-following"
          onClick={() => {
            if (!currentUser) {
              navigateTo('login');
            } else {
              setFeedFilter('following');
            }
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
            feedFilter === 'following'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Following ({currentUser ? currentUser.following.length : 0})</span>
        </button>
      </div>

      {/* Fast Quick Post Composer */}
      {currentUser ? (
        <form
          onSubmit={handleQuickSubmit}
          className="bg-white dark:bg-neutral-900 rounded-3xl p-4 sm:p-5 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3"
        >
          <div className="flex items-center gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20"
            />
            <input
              type="text"
              placeholder={`Share an update, snippet, or poll, ${currentUser.name.split(' ')[0]}...`}
              value={quickContent}
              onChange={e => setQuickContent(e.target.value)}
              className="flex-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-2xl px-4 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-neutral-100 dark:border-neutral-800 text-xs">
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsCreatePostOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-medium"
              >
                <ImageIcon className="w-4 h-4 text-emerald-500" />
                <span className="hidden sm:inline">Photo</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCreatePostOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-medium"
              >
                <BarChart2 className="w-4 h-4 text-indigo-500" />
                <span className="hidden sm:inline">Poll</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCreatePostOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-medium"
              >
                <Code2 className="w-4 h-4 text-purple-500" />
                <span className="hidden sm:inline">Code</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCreatePostOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 font-bold"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Copilot</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={!quickContent.trim() || isLoading}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold transition-all shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-gradient-to-r from-indigo-900 to-purple-900 text-white rounded-3xl p-6 shadow-md flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-lg">Join the Developer &amp; Designer Community</h3>
            <p className="text-xs text-indigo-200 mt-1">
              Sign in to publish posts, create interactive polls, share code, and direct message creators.
            </p>
          </div>
          <button
            onClick={() => navigateTo('login')}
            className="px-5 py-2.5 rounded-xl bg-white text-indigo-900 font-bold text-xs shadow-md hover:bg-indigo-50 flex-shrink-0"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {/* Feed Posts Stream */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 rounded-3xl p-12 text-center border border-neutral-200 dark:border-neutral-800">
            <MessageSquare className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
            <h4 className="font-bold text-neutral-900 dark:text-neutral-100">No posts yet in this feed</h4>
            <p className="text-xs text-neutral-500 mt-1">
              {feedFilter === 'following'
                ? 'You are not following anyone with recent posts. Explore trending creators!'
                : 'Be the first to publish a post to the global community!'}
            </p>
          </div>
        ) : (
          filteredPosts.map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};

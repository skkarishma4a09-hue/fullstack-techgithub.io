import React, { useState } from 'react';
import { useSocial } from '../context/SocialContext';
import { PostCard } from '../components/PostCard';
import {
  Search,
  Hash,
  UserCheck,
  Check,
  TrendingUp,
  Image as ImageIcon,
  Sparkles,
  X,
  Code2,
  BarChart2
} from 'lucide-react';

export const ExplorePage: React.FC = () => {
  const {
    users,
    posts,
    currentUser,
    trends,
    searchQuery,
    setSearchQuery,
    activeTag,
    setTag,
    toggleFollow,
    navigateTo
  } = useSocial();

  const [activeTab, setActiveTab] = useState<'top' | 'people' | 'tags' | 'media' | 'code'>('top');

  // Filter posts based on search query and selected tag
  const matchingPosts = posts.filter(post => {
    const q = searchQuery.toLowerCase().trim();
    const tagMatch = activeTag ? post.tags.some(t => t.toLowerCase() === activeTag.toLowerCase()) : true;

    if (!tagMatch) return false;
    if (!q) return true;

    return (
      post.content.toLowerCase().includes(q) ||
      post.user.name.toLowerCase().includes(q) ||
      post.user.username.toLowerCase().includes(q) ||
      post.tags.some(t => t.toLowerCase().includes(q))
    );
  });

  // Filter users based on search
  const matchingUsers = users.filter(user => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      user.name.toLowerCase().includes(q) ||
      user.username.toLowerCase().includes(q) ||
      user.bio.toLowerCase().includes(q)
    );
  });

  // Media & Code posts
  const mediaPosts = matchingPosts.filter(p => !!p.image);
  const codePosts = matchingPosts.filter(p => !!p.codeSnippet);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Search Header Bar */}
      <div className="bg-white dark:bg-neutral-900 rounded-3xl p-4 sm:p-5 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search keywords, @creators, #hashtags, code snippets..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-3 bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-hidden focus:border-indigo-500"
          />
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3.5" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-3.5 p-0.5 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Selected Active Tag Filter Chip */}
        {activeTag && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs text-neutral-400">Filtered by topic:</span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-xs">
              #{activeTag}
              <button
                onClick={() => setTag(null)}
                className="p-0.5 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          </div>
        )}

        {/* Trending Tags Carousel */}
        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center justify-between text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-2">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
              Trending Topics in Engineering &amp; Design
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {trends.map(t => (
              <button
                key={t.tag}
                onClick={() => setTag(activeTag === t.tag ? null : t.tag)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  activeTag === t.tag
                    ? 'bg-indigo-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                }`}
              >
                #{t.tag} <span className="text-[10px] opacity-70">({t.postsCount})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Explore Tabs Navigation */}
      <div className="flex items-center gap-1 p-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-x-auto shadow-xs">
        <button
          onClick={() => setActiveTab('top')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'top'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          Top Posts ({matchingPosts.length})
        </button>

        <button
          onClick={() => setActiveTab('people')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'people'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          Creators ({matchingUsers.length})
        </button>

        <button
          onClick={() => setActiveTab('code')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'code'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          Code Snippets ({codePosts.length})
        </button>

        <button
          onClick={() => setActiveTab('media')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'media'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          Media ({mediaPosts.length})
        </button>
      </div>

      {/* Tab 1: Top Posts */}
      {activeTab === 'top' && (
        <div className="space-y-4">
          {matchingPosts.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900 rounded-3xl p-10 border border-neutral-200 dark:border-neutral-800 text-center space-y-2">
              <Search className="w-8 h-8 text-neutral-400 mx-auto" />
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                No matching posts found
              </h3>
              <p className="text-xs text-neutral-500">
                Try searching for keywords like &ldquo;typescript&rdquo;, &ldquo;design&rdquo;, or &ldquo;ai&rdquo;.
              </p>
            </div>
          ) : (
            matchingPosts.map(post => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {/* Tab 2: Creators / People */}
      {activeTab === 'people' && (
        <div className="bg-white dark:bg-neutral-900 rounded-3xl p-5 border border-neutral-200 dark:border-neutral-800 shadow-xs divide-y divide-neutral-100 dark:divide-neutral-800 space-y-4">
          {matchingUsers.map(user => {
            const isFollowing = currentUser?.following.includes(user.id);
            const isSelf = currentUser?.id === user.id;

            return (
              <div key={user.id} className="pt-4 first:pt-0 flex items-center justify-between gap-4">
                <button
                  onClick={() => navigateTo('profile', { userId: user.id })}
                  className="flex items-center gap-3.5 min-w-0 text-left group"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-neutral-100 dark:ring-neutral-800 group-hover:ring-indigo-500 transition-all flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                        {user.name}
                      </p>
                      {user.badges && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {user.badges[0]}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400">@{user.username}</p>
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-300 line-clamp-1 mt-0.5">
                      {user.bio}
                    </p>
                  </div>
                </button>

                {!isSelf && (
                  <button
                    onClick={() => toggleFollow(user.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0 ${
                      isFollowing
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                    }`}
                  >
                    {isFollowing ? (
                      <span className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Following
                      </span>
                    ) : (
                      'Follow'
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Code Snippets */}
      {activeTab === 'code' && (
        <div className="space-y-4">
          {codePosts.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900 rounded-3xl p-10 border border-neutral-200 dark:border-neutral-800 text-center space-y-2">
              <Code2 className="w-8 h-8 text-neutral-400 mx-auto" />
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                No code snippets found
              </h3>
              <p className="text-xs text-neutral-500">
                Create a post with a syntax code snippet to share code with the community.
              </p>
            </div>
          ) : (
            codePosts.map(post => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {/* Tab 4: Media Grid */}
      {activeTab === 'media' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {mediaPosts.map(post => (
            <button
              key={post.id}
              onClick={() => navigateTo('post-details', { postId: post.id })}
              className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 group focus:outline-hidden"
            >
              <img
                src={post.image}
                alt={post.content.slice(0, 30)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3 text-white text-xs font-bold">
                <span className="line-clamp-2 leading-tight">{post.content}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

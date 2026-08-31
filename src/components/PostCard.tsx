import React, { useState } from 'react';
import { Post, ReactionType } from '../types';
import { useSocial } from '../context/SocialContext';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MoreHorizontal,
  Trash2,
  Repeat,
  Sparkles,
  Eye,
  Check,
  SmilePlus,
  BadgeCheck,
  Volume2
} from 'lucide-react';
import { PollComponent } from './PollComponent';
import { CodeBlock } from './CodeBlock';
import { AudioPlayer } from './AudioPlayer';
import { ReactionsBar } from './ReactionsBar';

interface PostCardProps {
  post: Post;
  isDetailedView?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({ post, isDetailedView = false }) => {
  const {
    currentUser,
    toggleLike,
    toggleBookmark,
    bookmarks,
    deletePost,
    repostPost,
    navigateTo,
    setTag,
    addFlash
  } = useSocial();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [showReactionsPopover, setShowReactionsPopover] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const isLiked = currentUser ? post.likes.includes(currentUser.id) : false;
  const isSaved = bookmarks.includes(post.id);
  const isAuthor = currentUser?.id === post.userId;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLiked) {
      setShowHeartBurst(true);
      setTimeout(() => setShowHeartBurst(false), 900);
    }
    toggleLike(post.id);
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmark(post.id);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}?post=${post.id}`;
    navigator.clipboard.writeText(url);
    setIsCopied(true);
    addFlash('Post link copied to clipboard! 📋', 'success');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleRepost = (e: React.MouseEvent) => {
    e.stopPropagation();
    repostPost(post.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this post?')) {
      deletePost(post.id);
    }
  };

  const formatTime = (isoString: string) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / (1000 * 60));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // Render text with clickable #hashtags and @mentions
  const renderFormattedContent = (content: string) => {
    const parts = content.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith('#') && part.length > 1) {
        const tagClean = part.slice(1).replace(/[^a-zA-Z0-9_]/g, '');
        return (
          <span
            key={index}
            onClick={e => {
              e.stopPropagation();
              setTag(tagClean);
              navigateTo('explore', { tag: tagClean });
            }}
            className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
          >
            {part}
          </span>
        );
      }
      if (part.startsWith('@') && part.length > 1) {
        const handleClean = part.slice(1).replace(/[^a-zA-Z0-9_]/g, '');
        return (
          <span
            key={index}
            onClick={e => {
              e.stopPropagation();
              navigateTo('explore', { tag: handleClean });
            }}
            className="text-violet-600 dark:text-violet-400 font-semibold hover:underline cursor-pointer"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  // Get active top reaction emojis count
  const activeReactions = post.reactions
    ? Object.entries(post.reactions).filter(([_, uids]) => Array.isArray(uids) && uids.length > 0)
    : [];

  const emojiMap: Record<ReactionType, string> = {
    like: '👍',
    love: '❤️',
    fire: '🔥',
    insight: '💡',
    rocket: '🚀',
    laugh: '😂'
  };

  return (
    <article
      id={`post-card-${post.id}`}
      onClick={() => {
        if (!isDetailedView) {
          navigateTo('post-details', { postId: post.id });
        }
      }}
      className={`relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 transition-all duration-200 ${
        !isDetailedView ? 'hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-xs cursor-pointer' : ''
      }`}
    >
      {/* Heart burst animation on like */}
      {showHeartBurst && (
        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
          <Heart className="w-24 h-24 text-rose-500 fill-rose-500 animate-ping opacity-80" />
        </div>
      )}

      {/* Post Author Header */}
      <div className="flex items-start justify-between gap-3 mb-3.5">
        <div
          className="flex items-center gap-3 group cursor-pointer"
          onClick={e => {
            e.stopPropagation();
            navigateTo('profile', { userId: post.user.id });
          }}
        >
          <div className="relative flex-shrink-0">
            <img
              src={post.user.avatar}
              alt={post.user.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-transparent group-hover:ring-indigo-500 transition-all"
            />
            {post.user.isOnline && (
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-neutral-900" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-bold text-neutral-900 dark:text-neutral-100 text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {post.user.name}
              </h3>
              {post.user.isVerified && (
                <BadgeCheck className="w-4 h-4 text-indigo-500 fill-indigo-500 text-white" />
              )}
              <span className="text-xs text-neutral-400">@{post.user.username}</span>
              <span className="text-neutral-300 dark:text-neutral-700">•</span>
              <span className="text-xs text-neutral-400">{formatTime(post.createdAt)}</span>
            </div>

            {post.user.statusText && (
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate max-w-xs">
                {post.user.statusText}
              </p>
            )}
          </div>
        </div>

        {/* More Actions Menu */}
        <div className="relative">
          <button
            id={`post-menu-btn-${post.id}`}
            onClick={e => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {isMenuOpen && (
            <div
              className="absolute right-0 top-8 z-30 w-44 bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 py-1.5 overflow-hidden text-xs"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={handleShare}
                className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700/60"
              >
                <Share2 className="w-4 h-4" /> Copy Post Link
              </button>
              <button
                onClick={handleBookmark}
                className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700/60"
              >
                <Bookmark className="w-4 h-4" /> {isSaved ? 'Remove Bookmark' : 'Save Bookmark'}
              </button>
              {isAuthor && (
                <button
                  onClick={handleDelete}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold"
                >
                  <Trash2 className="w-4 h-4" /> Delete Post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Text Content */}
      <div className="text-sm sm:text-[15px] leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap">
        {renderFormattedContent(post.content)}
      </div>

      {/* Poll Attachment */}
      {post.poll && <PollComponent postId={post.id} poll={post.poll} />}

      {/* Code Snippet Attachment */}
      {post.codeSnippet && <CodeBlock snippet={post.codeSnippet} />}

      {/* Audio Voice Note Attachment */}
      {post.audioNote && <AudioPlayer audioNote={post.audioNote} />}

      {/* Attached Image */}
      {post.image && (
        <div className="mt-3.5 rounded-2xl overflow-hidden border border-neutral-100 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800 max-h-[480px]">
          <img
            src={post.image}
            alt="Post media"
            className="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-300"
            loading="lazy"
          />
        </div>
      )}

      {/* Quote Post / Reshare Box */}
      {post.quotePost && (
        <div
          onClick={e => {
            e.stopPropagation();
            navigateTo('post-details', { postId: post.quotePost!.id });
          }}
          className="mt-3.5 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 transition-colors"
        >
          <div className="flex items-center gap-2 mb-2">
            <img
              src={post.quotePost.userAvatar}
              alt={post.quotePost.userName}
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
              {post.quotePost.userName}
            </span>
            <span className="text-xs text-neutral-400">@{post.quotePost.userHandle}</span>
          </div>
          <p className="text-xs text-neutral-700 dark:text-neutral-300 line-clamp-2">
            {post.quotePost.content}
          </p>
        </div>
      )}

      {/* Tags Row */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3.5">
          {post.tags.map(tag => (
            <button
              key={tag}
              onClick={e => {
                e.stopPropagation();
                setTag(tag);
                navigateTo('explore', { tag });
              }}
              className="text-xs font-medium px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Active Emotion Reaction Badges Row */}
      {activeReactions.length > 0 && (
        <div className="flex items-center gap-1.5 mt-3.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/60">
          <div className="flex -space-x-1">
            {activeReactions.slice(0, 3).map(([type]) => (
              <span key={type} className="text-sm">
                {emojiMap[type as ReactionType]}
              </span>
            ))}
          </div>
          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            {post.likes.length}
          </span>
        </div>
      )}

      {/* Post Action Footer Bar */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400">
        {/* Like & Reaction Trigger */}
        <div className="relative flex items-center">
          <button
            id={`like-btn-${post.id}`}
            onClick={handleLike}
            onMouseEnter={() => setShowReactionsPopover(true)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1.5 rounded-xl transition-colors ${
              isLiked
                ? 'text-rose-600 dark:text-rose-500 bg-rose-50 dark:bg-rose-950/40'
                : 'hover:text-rose-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span>{post.likes.length > 0 ? post.likes.length : 'Like'}</span>
          </button>

          {/* Popover reactions bar */}
          {showReactionsPopover && (
            <div
              className="absolute -top-12 left-0 z-20"
              onMouseLeave={() => setShowReactionsPopover(false)}
            >
              <ReactionsBar
                postId={post.id}
                reactions={post.reactions}
                onReactionSelect={() => setShowReactionsPopover(false)}
              />
            </div>
          )}
        </div>

        {/* Comment Action */}
        <button
          onClick={e => {
            e.stopPropagation();
            navigateTo('post-details', { postId: post.id });
          }}
          className="flex items-center gap-1.5 text-xs font-semibold px-2 py-1.5 rounded-xl hover:text-indigo-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{post.commentsCount > 0 ? post.commentsCount : 'Comment'}</span>
        </button>

        {/* Repost Action */}
        <button
          onClick={handleRepost}
          className="flex items-center gap-1.5 text-xs font-semibold px-2 py-1.5 rounded-xl hover:text-emerald-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Repeat className="w-4 h-4" />
          <span>{post.repostsCount || 0}</span>
        </button>

        {/* Bookmark Action */}
        <button
          onClick={handleBookmark}
          className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1.5 rounded-xl transition-colors ${
            isSaved
              ? 'text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-950/40'
              : 'hover:text-amber-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Share Action */}
        <button
          onClick={handleShare}
          className="flex items-center gap-1 text-xs font-semibold px-2 py-1.5 rounded-xl hover:text-indigo-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
        </button>
      </div>
    </article>
  );
};

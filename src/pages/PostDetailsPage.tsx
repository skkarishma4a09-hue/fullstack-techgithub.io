import React, { useState, useEffect } from 'react';
import { useSocial } from '../context/SocialContext';
import { PostCard } from '../components/PostCard';
import { Comment } from '../types';
import {
  ArrowLeft,
  MessageCircle,
  Send,
  Trash2,
  Heart,
  CornerDownRight,
  Sparkles
} from 'lucide-react';

export const PostDetailsPage: React.FC = () => {
  const {
    activePostId,
    getPostById,
    getCommentsForPost,
    addComment,
    deleteComment,
    currentUser,
    navigateTo,
    isLoading
  } = useSocial();

  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [isFetchingComments, setIsFetchingComments] = useState(true);

  const post = activePostId ? getPostById(activePostId) : undefined;

  useEffect(() => {
    if (activePostId) {
      setIsFetchingComments(true);
      getCommentsForPost(activePostId).then(data => {
        setComments(data);
        setIsFetchingComments(false);
      });
    }
  }, [activePostId, getCommentsForPost]);

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Post Not Found</h2>
        <p className="text-xs text-slate-500">This post may have been removed by its author.</p>
        <button
          onClick={() => navigateTo('feed')}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
        >
          Return to Feed
        </button>
      </div>
    );
  }

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const success = await addComment(post.id, commentText);
    if (success) {
      setCommentText('');
      // Refresh local comments
      const updated = await getCommentsForPost(post.id);
      setComments(updated);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    await deleteComment(commentId, post.id);
    setComments(prev => prev.filter(c => c.id !== commentId));
  };

  const formatCommentTime = (isoString: string) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / (1000 * 60));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Back Navigation Bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigateTo('feed')}
          className="p-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-slate-900 dark:text-white">Post Thread</h1>
          <p className="text-[11px] text-slate-400">Discussion & Community Insights</p>
        </div>
      </div>

      {/* Main Post Card */}
      <PostCard post={post} isDetailedView={true} />

      {/* Comments Section */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-700/60">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Discussion ({comments.length})
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">Public Comments</span>
        </div>

        {/* Add Comment Input Form */}
        {currentUser ? (
          <form onSubmit={handleAddComment} className="flex gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-2xl object-cover ring-2 ring-indigo-500/20 shrink-0"
            />
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Write a thoughtful comment..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                className="w-full pl-4 pr-12 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || isLoading}
                className="absolute right-2 top-2 p-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-center space-y-2">
            <p className="text-xs text-indigo-900 dark:text-indigo-200 font-medium">
              Join the discussion by signing in to your account.
            </p>
            <button
              onClick={() => navigateTo('login')}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-xs hover:bg-indigo-700 transition-colors"
            >
              Sign In
            </button>
          </div>
        )}

        {/* Comments Feed */}
        <div className="space-y-4 pt-2">
          {isFetchingComments ? (
            <div className="text-center py-6 text-xs text-slate-400">Loading replies...</div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 space-y-1">
              <p>No comments yet on this post.</p>
              <p className="text-[11px] text-slate-500">Be the first to share your thoughts!</p>
            </div>
          ) : (
            comments.map(c => {
              const isCommentAuthor = currentUser?.id === c.userId;
              return (
                <div key={c.id} className="flex gap-3 group">
                  <button
                    onClick={() => navigateTo('profile', { userId: c.userId })}
                    className="shrink-0"
                  >
                    <img
                      src={c.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                      alt={c.user?.name || 'User'}
                      className="w-9 h-9 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                  </button>

                  <div className="flex-1 bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-3.5 border border-slate-150 dark:border-slate-700/50 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => navigateTo('profile', { userId: c.userId })}
                        className="text-left"
                      >
                        <span className="text-xs font-bold text-slate-900 dark:text-white hover:text-indigo-600 transition-colors">
                          {c.user?.name || 'User'}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1.5">
                          @{c.user?.username || 'user'} · {formatCommentTime(c.createdAt)}
                        </span>
                      </button>

                      {isCommentAuthor && (
                        <button
                          onClick={() => handleDeleteComment(c.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                          title="Delete comment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed break-words">
                      {c.text}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

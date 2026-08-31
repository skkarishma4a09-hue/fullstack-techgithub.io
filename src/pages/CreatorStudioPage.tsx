import React, { useState, useEffect } from 'react';
import { useSocial } from '../context/SocialContext';
import { CreatorStats } from '../types';
import {
  TrendingUp,
  Users,
  Eye,
  Heart,
  MessageCircle,
  BarChart3,
  Download,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

export const CreatorStudioPage: React.FC = () => {
  const { currentUser, getCreatorStats, posts, navigateTo, exportDatabaseData, resetDatabaseSeed, addFlash } = useSocial();
  const [stats, setStats] = useState<CreatorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | 'all'>('7d');

  useEffect(() => {
    if (currentUser) {
      setLoading(true);
      getCreatorStats(currentUser.id)
        .then(data => {
          setStats(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="p-8 text-center bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 my-6">
        <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
          Creator Studio & Analytics
        </h3>
        <p className="text-neutral-500 dark:text-neutral-400 mb-4">
          Sign in to view in-depth reach metrics, engagement analytics, and audience growth charts.
        </p>
        <button
          onClick={() => navigateTo('login')}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
        >
          Sign In
        </button>
      </div>
    );
  }

  const userPosts = posts.filter(p => p.userId === currentUser.id);
  const maxViews = stats ? Math.max(...stats.dailyViews.map(d => d.views)) : 5000;

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full backdrop-blur-xs flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Creator Studio 2.5
              </span>
              <span className="text-xs text-indigo-200">Verified Analytics</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {currentUser.name}! 🚀
            </h1>
            <p className="text-indigo-200 text-sm mt-1">
              Your overall reach grew by <span className="font-bold text-emerald-300">+{stats?.impressionsGrowth || 28.4}%</span> this week.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={exportDatabaseData}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs border border-white/20 transition-colors"
            >
              <Download className="w-4 h-4" /> Export Report (JSON)
            </button>
            <button
              onClick={resetDatabaseSeed}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 text-xs font-bold shadow-md transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Reset Demo Seed
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase">7-Day Impressions</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 dark:text-neutral-100">
            {(stats?.impressions7d || 14200).toLocaleString()}
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +28.4% vs last week
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase">Engagement Rate</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 dark:text-neutral-100">
            {stats?.engagementRate || 8.4}%
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> Top 5% in Community
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase">Profile Visits</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 dark:text-neutral-100">
            {(stats?.profileVisits || 1840).toLocaleString()}
          </div>
          <div className="flex items-center gap-1 text-xs text-neutral-400 font-medium mt-1">
            Across {currentUser.followers.length} followers
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase">Published Content</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 dark:text-neutral-100">
            {userPosts.length} Posts
          </div>
          <div className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1">
            {stats?.totalLikesReceived || 18} Likes &amp; Reactions
          </div>
        </div>
      </div>

      {/* Daily Reach Histogram Chart */}
      <div className="bg-white dark:bg-neutral-900 rounded-3xl p-6 sm:p-8 border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              Daily Impression Analytics
            </h3>
            <p className="text-xs text-neutral-500">
              Granular view of user impressions and engagement over the last 7 active days.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(['7d', '30d', 'all'] as const).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  timeRange === range
                    ? 'bg-indigo-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                }`}
              >
                {range.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="h-64 flex items-end gap-3 sm:gap-6 pt-8 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          {stats?.dailyViews.map((dayData, idx) => {
            const heightPercent = Math.max(15, Math.round((dayData.views / maxViews) * 100));

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                {/* Tooltip value */}
                <span className="text-[11px] font-bold text-neutral-700 dark:text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity">
                  {dayData.views.toLocaleString()}
                </span>

                {/* Vertical Bar */}
                <div className="w-full max-w-[48px] bg-neutral-100 dark:bg-neutral-800 rounded-t-xl overflow-hidden relative flex items-end">
                  <div
                    className="w-full bg-gradient-to-t from-indigo-600 to-purple-500 rounded-t-xl group-hover:from-indigo-500 group-hover:to-purple-400 transition-all duration-300"
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>

                <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  {dayData.day}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-neutral-400">
          <span>Source: SocialConnect Real-Time Event Bus</span>
          <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" /> Live telemetry synced
          </span>
        </div>
      </div>

      {/* Top Performing Content Section */}
      <div className="bg-white dark:bg-neutral-900 rounded-3xl p-6 sm:p-8 border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 mb-4">
          Top Performing Creator Posts
        </h3>

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {userPosts.map(post => (
            <div
              key={post.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 rounded-xl px-2 transition-colors cursor-pointer"
              onClick={() => navigateTo('post-details', { postId: post.id })}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 line-clamp-2">
                  {post.content}
                </p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-neutral-400">
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>{post.tags.map(t => `#${t}`).join(' ')}</span>
                </div>
              </div>

              <div className="flex items-center gap-6 text-xs text-neutral-600 dark:text-neutral-300 font-semibold flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-neutral-400" />
                  <span>{post.viewsCount || 820} views</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <span>{post.likes.length}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-indigo-500" />
                  <span>{post.commentsCount || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

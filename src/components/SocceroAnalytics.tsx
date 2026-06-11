import React from 'react';
import { FacebookPage, Post } from '../types';
import { BarChart3, Users, Newspaper, Heart, RefreshCw, Layers } from 'lucide-react';

interface AnalyticsProps {
  posts: Post[];
  pages: FacebookPage[];
  onRefreshStats: () => void;
}

export default function SocceroAnalytics({ posts, pages, onRefreshStats }: AnalyticsProps) {
  // Aggregate Metrics
  const totalPosts = posts.length;
  const totalPages = pages.length;
  
  const totalFollowers = pages.reduce((sum, page) => sum + page.followers, 0);
  const totalLikes = pages.reduce((sum, page) => sum + page.likes, 0);

  // Compute maximum follower count for scaling visual bars
  const maxFollowers = pages.length > 0 ? Math.max(...pages.map(p => p.followers)) : 1;

  return (
    <section className="rounded-2xl border border-pitch-800 bg-pitch-900/40 p-6 md:p-8">
      {/* Title Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <BarChart3 className="text-gold-400 h-5 w-5" />
            <span>CRITICAL METRICS & ANALYTICS</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time insights across your soccer broadcasting network
          </p>
        </div>
        <button
          onClick={onRefreshStats}
          className="flex items-center gap-1 text-[11px] font-semibold tracking-wider text-gold-400 hover:text-gold-500 uppercase cursor-pointer"
        >
          <RefreshCw className="h-3 w-3 animate-spin" />
          <span>Simulate Live Traffic</span>
        </button>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Posts */}
        <div className="group relative overflow-hidden rounded-xl border border-pitch-800 bg-pitch-900 p-5 transition-all hover:border-gold-400/30">
          <div className="absolute -right-6 -bottom-6 text-pitch-800/20 group-hover:text-gold-400/5 transition-colors">
            <Newspaper className="h-24 w-24" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Posts Logs</span>
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
              <Newspaper className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl font-bold text-white">{totalPosts}</div>
            <p className="mt-1 text-xs text-slate-400">Total broadcasts logged</p>
          </div>
        </div>

        {/* Connected Pages */}
        <div className="group relative overflow-hidden rounded-xl border border-pitch-800 bg-pitch-900 p-5 transition-all hover:border-gold-400/30">
          <div className="absolute -right-6 -bottom-6 text-pitch-800/20 group-hover:text-gold-400/5 transition-colors">
            <Layers className="h-24 w-24" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Channels Active</span>
            <div className="rounded-lg bg-gold-400/10 p-2 text-gold-400">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl font-bold text-gold-400">{totalPages}</div>
            <p className="mt-1 text-xs text-slate-400">Connected FB Pages</p>
          </div>
        </div>

        {/* Total Fans Reach */}
        <div className="group relative overflow-hidden rounded-xl border border-pitch-800 bg-pitch-900 p-5 transition-all hover:border-gold-400/30">
          <div className="absolute -right-6 -bottom-6 text-pitch-800/20 group-hover:text-gold-400/5 transition-colors">
            <Users className="h-24 w-24" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Followership</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl font-bold text-white">
              {totalFollowers.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-slate-400">Total potential impressions</p>
          </div>
        </div>

        {/* Engagement likes total */}
        <div className="group relative overflow-hidden rounded-xl border border-pitch-800 bg-pitch-900 p-5 transition-all hover:border-gold-400/30">
          <div className="absolute -right-6 -bottom-6 text-pitch-800/20 group-hover:text-gold-400/5 transition-colors">
            <Heart className="h-24 w-24" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Net Likes</span>
            <div className="rounded-lg bg-rose-500/10 p-2 text-rose-400">
              <Heart className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl font-bold text-white">
              {totalLikes.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-slate-400">Aggregated channel likes</p>
          </div>
        </div>
      </div>

      {/* Pages Reach Sizing Bar Chart (Fidelity layout using standard Tailwind columns) */}
      {pages.length > 0 && (
        <div className="mt-6 rounded-xl border border-pitch-800 bg-pitch-900 p-5">
          <h3 className="mb-4 font-display text-sm font-semibold tracking-wider text-slate-200">
            PAGE AUDIENCE SIZING COMPARISON
          </h3>
          <div className="space-y-4">
            {pages.map(page => {
              const ratio = (page.followers / maxFollowers) * 100;
              return (
                <div key={page.id} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  {/* Page Detail */}
                  <div className="flex w-full items-center gap-2 sm:w-1/4">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-pitch-800 text-xs">
                      {page.photo || '⚽'}
                    </span>
                    <span className="truncate text-xs font-semibold text-slate-300">
                      {page.name}
                    </span>
                  </div>

                  {/* Visual Bar Sizing */}
                  <div className="relative flex-1 rounded bg-pitch-950 p-1">
                    <div 
                      className="h-3.5 rounded bg-gradient-to-r from-pitch-700 to-gold-400/80 transition-all duration-1000"
                      style={{ width: `${Math.max(4, ratio)}%` }}
                    />
                  </div>

                  {/* Score */}
                  <div className="w-24 text-left font-mono text-xs font-bold text-gold-400 sm:text-right">
                    {page.followers.toLocaleString()} fans
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

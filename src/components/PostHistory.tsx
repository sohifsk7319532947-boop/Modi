import React, { useState } from 'react';
import { Post, FacebookPage } from '../types';
import { 
  CalendarCheck, Clock, Bookmark, Layers, Trash2, Calendar, 
  ExternalLink, FileImage, Search, MessageSquare, ChevronDown, ChevronUp 
} from 'lucide-react';

interface HistoryProps {
  posts: Post[];
  pages: FacebookPage[];
  onDeletePost: (id: string) => void;
}

export default function PostHistory({ posts, pages, onDeletePost }: HistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);

  // Filter posts by keywords
  const filteredPosts = posts.filter(post => 
    post.caption.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPageInfo = (pageId: string): FacebookPage | undefined => {
    return pages.find(p => p.id === pageId);
  };

  const toggleExpand = (id: string) => {
    setExpandedPostId(expandedPostId === id ? null : id);
  };

  return (
    <div className="rounded-2xl border border-pitch-800 bg-pitch-900/50 p-6 shadow-xl">
      {/* Title */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <Bookmark className="text-gold-400 h-5 w-5" />
            <span>TRANSMISSION & CAMPAIGN LOGS</span>
          </h2>
          <p className="text-xs text-slate-400">
            Audit history of multi-page broadcasts and scheduled campaigns
          </p>
        </div>

        {/* Search */}
        <div className="relative flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-60 rounded-xl border border-pitch-800 bg-pitch-950 py-2 pl-9 pr-4 text-xs text-slate-200 outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400"
          />
        </div>
      </div>

      {/* Main campaigns display table / cards */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-dashed border-pitch-800 bg-pitch-950 p-4">
          <p className="text-sm font-semibold text-slate-400">No campaigns found</p>
          <p className="text-xs text-slate-500 mt-1">
            {searchTerm ? "Try modifying your keywords" : "Launch your first broadcasting post using the editor above!"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map(post => {
            const isExpanded = expandedPostId === post.id;
            const truncatedCaption = post.caption.length > 220 
              ? `${post.caption.slice(0, 220)}...` 
              : post.caption;

            return (
              <div 
                key={post.id} 
                className="group overflow-hidden rounded-xl border border-pitch-800 bg-pitch-950 p-4 transition-all hover:border-pitch-700 hover:bg-pitch-950/70"
              >
                {/* Upper row: Status, date/schedule, Delete */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-pitch-850 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Badge */}
                    {post.status === 'scheduled' ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-amber-950/50 border border-amber-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 animate-pulse">
                        <Clock className="h-3 w-3" />
                        <span>Scheduled Release</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-950/50 border border-emerald-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        <CalendarCheck className="h-3 w-3" />
                        <span>Published Live</span>
                      </span>
                    )}

                    {/* Date label */}
                    <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-500" />
                      <span>{new Date(post.createdAt).toLocaleString()}</span>
                    </span>

                    {/* Target countdown if scheduled */}
                    {post.status === 'scheduled' && post.scheduledAt && (
                      <span className="text-[10px] font-semibold text-gold-400 bg-gold-400/5 border border-gold-400/20 px-2 py-0.5 rounded-md">
                        Will post: {new Date(post.scheduledAt).toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Delete / Rollback button */}
                  <button
                    onClick={() => onDeletePost(post.id)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                    title={post.status === 'scheduled' ? "Retract post campaign" : "Delete broadcast from history"}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Caption and Photos Grid Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                  
                  {/* Text area column */}
                  <div className="md:col-span-3 space-y-2">
                    <p className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                      {isExpanded ? post.caption : truncatedCaption}
                    </p>

                    {post.caption.length > 220 && (
                      <button
                        onClick={() => toggleExpand(post.id)}
                        className="text-[10px] font-bold tracking-widest text-gold-400 uppercase hover:text-gold-500 flex items-center gap-1 active:scale-95 transition-all mt-1 cursor-pointer"
                      >
                        {isExpanded ? (
                          <><span>Read Less</span> <ChevronUp className="h-3 w-3" /></>
                        ) : (
                          <><span>Read More</span> <ChevronDown className="h-3 w-3" /></>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Image thumbnails preview (Up to 4 show, else +Count) */}
                  {post.images.length > 0 && (
                    <div className="flex-shrink-0">
                      <div className="grid grid-cols-3 gap-1">
                        {post.images.slice(0, 3).map((img, i) => (
                          <div key={i} className="relative aspect-square rounded-md overflow-hidden bg-pitch-900 border border-pitch-800">
                            <img 
                              src={img} 
                              alt={`Campaign Thumbnail`} 
                              className="h-full w-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            {/* If there are more than 3 images, show count overlay on 3rd file */}
                            {i === 2 && post.images.length > 3 && (
                              <div className="absolute inset-0 bg-black/70 flex items-center justify-center font-mono text-xs font-bold text-gold-400">
                                +{post.images.length - 3}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      <span className="text-[9px] font-semibold text-slate-500 mt-1 flex items-center gap-1">
                        <FileImage className="h-2.5 w-2.5" />
                        <span>{post.images.length} photos compiled</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Lower Row: Channels distributed to */}
                <div className="mt-4 border-t border-pitch-850/60 pt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      <Layers className="h-3 w-3" />
                      Channels:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {post.pages.map(pId => {
                        const page = getPageInfo(pId);
                        return (
                          <div 
                            key={pId} 
                            className="flex items-center gap-1 rounded bg-pitch-900 border border-pitch-800/80 px-2 py-0.5"
                            title={page ? `${page.name} (${page.category})` : "Archived Channel"}
                          >
                            <span className="text-[11px]">{page?.photo || '⚽'}</span>
                            <span className="text-[10px] font-semibold text-slate-300">
                              {page ? page.name : "Page Unknown"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Graph API Simulated Post Reference links */}
                  {post.fbPostIds && Object.keys(post.fbPostIds).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(post.fbPostIds).map(([pageId, fbPostId]) => {
                        const page = getPageInfo(pageId);
                        if (!page) return null;
                        return (
                          <a
                            key={pageId}
                            href={`https://facebook.com/${pageId}/posts/${fbPostId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              e.preventDefault();
                              alert(`Simulating click! Launching permanent Facebook Graph node for page [${page.name}]:\nGraph ID: ${pageId}_${fbPostId}\nCaption query responds success.`);
                            }}
                            className="text-[9px] font-bold uppercase tracking-wider text-gold-400 hover:text-gold-500 bg-gold-400/5 hover:bg-gold-500/10 px-1.5 py-0.5 rounded-md flex items-center gap-1 border border-gold-400/15"
                            title="Inspect mock permanent post in API query"
                          >
                            <span>Ref: {page.name.split(' ')[0]}</span>
                            <ExternalLink className="h-2 w-2" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

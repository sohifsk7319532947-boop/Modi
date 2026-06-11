import React, { useState, useEffect } from 'react';
import { dbService } from './firebase';
import { FacebookPage, Post } from './types';
import SocceroHeader from './components/SocceroHeader';
import SocceroAnalytics from './components/SocceroAnalytics';
import PostPublisher from './components/PostPublisher';
import PostHistory from './components/PostHistory';
import PageManager from './components/PageManager';
import { 
  PlusCircle, ChartColumn, History, Share2, HelpCircle, 
  MessageSquare, Settings, ShieldAlert, Wifi, Globe, Send, Layers 
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [pages, setPages] = useState<FacebookPage[]>([]);
  
  // Dashboard Tabs: 'publish' | 'analytics' | 'channels'
  const [activeTab, setActiveTab] = useState<'publish' | 'analytics' | 'channels'>('publish');
  
  const [loading, setLoading] = useState(true);

  // 1. Subscribe to User Auth Changes
  useEffect(() => {
    const unsubscribe = dbService.subscribeToAuth((usr) => {
      setUser(usr);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Fetch Posts and Pages whenever User changes
  const refreshData = async () => {
    if (user) {
      try {
        const fetchedPages = await dbService.getPages();
        const fetchedPosts = await dbService.getPosts();
        setPages(fetchedPages);
        setPosts(fetchedPosts);
      } catch (err) {
        console.error("Soccero Data Sync Error:", err);
      }
    } else {
      setPages([]);
      setPosts([]);
    }
  };

  useEffect(() => {
    if (!loading) {
      refreshData();
    }
  }, [user, loading]);

  // Auth actions
  const handleLogin = async () => {
    try {
      const usr = await dbService.loginGoogle();
      setUser(usr);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await dbService.logout();
      setUser(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Publisher Actions
  const handlePublishSuccess = async (newPost: Post) => {
    try {
      await dbService.addPost(newPost);
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  // Channel Actions
  const handleAddPage = async (pageData: Omit<FacebookPage, 'userId'>) => {
    try {
      await dbService.addPage(pageData);
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePage = async (pageId: string) => {
    if (confirm("Are you sure you want to disconnect this Facebook Page from Soccero Publisher?")) {
      try {
        await dbService.deletePage(pageId);
        await refreshData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Delete Post
  const handleDeletePost = async (postId: string) => {
    if (confirm("Are you sure you want to remove this post campaign from Soccero archives? (This does not delete from Facebook if already posted live)")) {
      try {
        await dbService.deletePost(postId);
        await refreshData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Live Metrics simulation
  const handleSimulateStats = () => {
    dbService.randomizeStats();
    refreshData();
  };

  return (
    <div className="min-h-screen bg-pitch-950 text-slate-100 flex flex-col font-sans">
      {/* Title & Brand Header */}
      <SocceroHeader 
        user={user} 
        onLogin={handleLogin} 
        onLogout={handleLogout} 
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-8">
        
        {/* User state guard */}
        {!user ? (
          <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto space-y-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gold-400/20 blur-xl rounded-full" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-pitch-900 border border-gold-400 text-4xl animate-bounce">
                ⚽
              </div>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white uppercase">
                Welcome to Soccero
              </h2>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Connect and manage all of your sports channels under one single distribution grid. Publish rich text captions and up to 24 images in one click.
              </p>
            </div>
            <button
              onClick={handleLogin}
              className="w-full rounded-xl bg-gold-400 hover:bg-gold-500 py-3 font-display font-bold text-pitch-950 uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg shadow-gold-500/10"
            >
              Access Publisher Console
            </button>
          </div>
        ) : (
          <>
            {/* Upper tab selector navigation bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-pitch-800 pb-4">
              <div className="flex bg-pitch-900 p-1 rounded-xl border border-pitch-800 self-start">
                <button
                  onClick={() => setActiveTab('publish')}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    activeTab === 'publish'
                      ? 'bg-gold-400 text-pitch-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Publisher Terminal</span>
                </button>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    activeTab === 'analytics'
                      ? 'bg-gold-400 text-pitch-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ChartColumn className="h-3.5 w-3.5" />
                  <span>Analytics Grid</span>
                </button>
                <button
                  onClick={() => setActiveTab('channels')}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    activeTab === 'channels'
                      ? 'bg-gold-400 text-pitch-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Manage Channels</span>
                </button>
              </div>

              {/* General Meta-API Quick stats banner */}
              <div className="flex items-center gap-3 bg-pitch-900/40 border border-pitch-800 py-2 px-3 rounded-xl">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
                  <Wifi className="h-3 w-3 text-emerald-400" />
                  API STATUS: Meta Graph LIVE v18.0 Handshake Active
                </span>
              </div>
            </div>

            {/* TAB CONTENTS */}
            
            {/* 1. Terminal Panel */}
            {activeTab === 'publish' && (
              <div className="space-y-8 animate-fadeIn">
                <PostPublisher 
                  pages={pages} 
                  onPublishSuccess={handlePublishSuccess} 
                  uid={user?.uid || 'default_soccer_user'}
                />
                
                {/* Embedded Past Campaigns tracker under publisher block */}
                <PostHistory 
                  posts={posts} 
                  pages={pages} 
                  onDeletePost={handleDeletePost} 
                />
              </div>
            )}

            {/* 2. Analytics Grid */}
            {activeTab === 'analytics' && (
              <div className="animate-fadeIn">
                <SocceroAnalytics 
                  posts={posts} 
                  pages={pages} 
                  onRefreshStats={handleSimulateStats}
                />
              </div>
            )}

            {/* 3. Channels configuration manager */}
            {activeTab === 'channels' && (
              <div className="animate-fadeIn">
                <PageManager 
                  pages={pages} 
                  onAddPage={handleAddPage} 
                  onDeletePage={handleDeletePage} 
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Styled Footer */}
      <footer className="mt-auto border-t border-pitch-900 bg-pitch-950 p-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Soccero Publisher Inc. All broadcasting right reservations applied.</p>
          <p className="flex items-center gap-1 text-[11px]">
            <Globe className="h-3.5 w-3.5 text-gold-400" /> Powered by high-efficiency Meta Facebook API Core integration
          </p>
        </div>
      </footer>
    </div>
  );
}

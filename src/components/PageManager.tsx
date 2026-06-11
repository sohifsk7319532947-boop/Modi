import React, { useState } from 'react';
import { FacebookPage } from '../types';
import { PlusCircle, Layers, Trash2, ShieldCheck, HelpCircle, Activity, Sparkles, MessageSquare } from 'lucide-react';

interface PageManagerProps {
  pages: FacebookPage[];
  onAddPage: (page: Omit<FacebookPage, 'userId'>) => Promise<void>;
  onDeletePage: (id: string) => Promise<void>;
}

const CATEGORIES = [
  'Sports Club',
  'Football Media/News',
  'Athlete/Coach Blog',
  'Community Page',
  'Stadium/Arena Group',
  'Apparel & Equipment Niche'
];

const EMOBLEMS = ["⚽", "🏆", "📋", "🔥", "📣", "🏟️", "👟", "🥅", "💪", "🌟", "🛡️", "👑", "🔴", "🟡", "🟢"];

export default function PageManager({ pages, onAddPage, onDeletePage }: PageManagerProps) {
  // Connection Form State
  const [showConnectForm, setShowConnectForm] = useState(false);
  const [pageName, setPageName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [likesCount, setLikesCount] = useState<number>(12500);
  const [selectedEmblem, setSelectedEmblem] = useState(EMOBLEMS[0]);

  // Loading actions simulation
  const [isConnecting, setIsConnecting] = useState(false);
  const [handshakeStep, setHandshakeStep] = useState('');

  const handleConnectPageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageName.trim()) {
      alert("Please provide a name for your Facebook Page.");
      return;
    }

    setIsConnecting(true);
    setHandshakeStep('Querying linked Facebook developer portal accounts...');

    // Simulate standard Facebook Graph API Token acquisition flow
    await new Promise(r => setTimeout(r, 850));
    setHandshakeStep('Prompting page authorization permission list...');
    
    await new Promise(r => setTimeout(r, 750));
    setHandshakeStep('Acquiring permanent access token (publish_to_groups, pages_read_engagement)...');

    await new Promise(r => setTimeout(r, 1000));
    setHandshakeStep('Handshake completed successfully!');

    try {
      const pageId = `fb_page_${Math.floor(Math.random() * 89999999 + 10000000)}`;
      const newPage: Omit<FacebookPage, 'userId'> = {
        id: pageId,
        name: pageName,
        category: selectedCategory,
        accessToken: `EAAsocceropublisher_token_${Math.random().toString(36).substring(2, 10)}`,
        likes: likesCount,
        followers: Math.floor(likesCount * (1.1 + Math.random() * 0.2)), // Followers slightly higher than likes
        photo: selectedEmblem
      };

      await onAddPage(newPage);
      
      // Reset State
      setPageName('');
      setSelectedCategory(CATEGORIES[0]);
      setLikesCount(12500);
      setSelectedEmblem(EMOBLEMS[0]);
      setShowConnectForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsConnecting(false);
      setHandshakeStep('');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      
      {/* Existing Channels Section */}
      <div className="lg:col-span-7 rounded-2xl border border-pitch-800 bg-pitch-900/50 p-6 shadow-xl flex flex-col justify-between">
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-2">
                <Layers className="text-gold-400 h-5 w-5" />
                <span>CHANNELS DIRECTORY</span>
              </h2>
              <p className="text-xs text-slate-400">
                Connected Facebook Pages currently linked to your broadcaster profile
              </p>
            </div>

            <button
              onClick={() => setShowConnectForm(!showConnectForm)}
              className="rounded-lg bg-gold-400 hover:bg-gold-500 px-3 py-1.5 font-display text-xs font-bold text-pitch-950 flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Connect Page</span>
            </button>
          </div>

          <div className="space-y-3">
            {pages.length === 0 ? (
              <div className="text-center py-12 rounded-xl bg-pitch-950 p-4 border border-pitch-850">
                <p className="text-xs text-slate-500">No active Facebook pages connected.</p>
                <button
                  onClick={() => setShowConnectForm(true)}
                  className="mt-3 text-xs font-bold text-gold-400 hover:underline cursor-pointer"
                >
                  Create Simulated Page Handshake now
                </button>
              </div>
            ) : (
              pages.map(page => (
                <div 
                  key={page.id}
                  className="flex items-center justify-between rounded-xl border border-pitch-800 bg-pitch-950 p-4 transition-all hover:bg-pitch-950/60"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pitch-900 text-lg border border-pitch-800 shadow-md">
                      {page.photo || '⚽'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{page.name}</span>
                        <span className="text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-800/20 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <ShieldCheck className="h-2 w-2" /> Verified
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">{page.category} — ID: {page.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <p className="font-mono text-xs font-bold text-slate-200">{page.followers.toLocaleString()} Fans</p>
                      <p className="text-[9px] text-slate-400">{page.likes.toLocaleString()} likes</p>
                    </div>
                    
                    <button
                      onClick={() => onDeletePage(page.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Disconnect brand page"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-pitch-850/60 pt-4 flex items-start gap-2.5 text-slate-400 bg-pitch-950 p-4 rounded-xl">
          <HelpCircle className="h-5 w-5 text-gold-400 shrink-0" />
          <div className="text-xs space-y-1">
            <span className="font-semibold text-slate-200">How do multi-page distributions operate?</span>
            <p className="leading-relaxed">
              When posts are pushed, Soccero cycles page access tokens asynchronously through the Meta Graph server nodes. This avoids batch speed throttles and updates direct engagement logs simultaneously.
            </p>
          </div>
        </div>
      </div>

      {/* Connect Form or Info Card Section */}
      <div className="lg:col-span-5 flex flex-col">
        {showConnectForm ? (
          <div className="rounded-2xl border border-pitch-800 bg-pitch-900 p-5 md:p-6 shadow-xl space-y-4">
            <div className="mb-2">
              <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
                Acquire FB Channel Link
              </h3>
              <p className="text-[10px] text-slate-400">
                Granting Auth handshakes generates full publishing scopes on the target page.
              </p>
            </div>

            <form onSubmit={handleConnectPageSubmit} className="space-y-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  1. Facebook Page Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Real Madrid Fans Hub"
                  value={pageName}
                  onChange={(e) => setPageName(e.target.value)}
                  className="w-full rounded-lg border border-pitch-700 bg-pitch-950 px-3 py-2 text-xs text-slate-200 outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400"
                />
              </div>

              {/* Category */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  2. Brand Niche Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-lg border border-pitch-700 bg-pitch-950 px-3 py-2 text-xs text-slate-200 outline-none focus:border-gold-400"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Likes counter indicator */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  3. Simulated Base Likes: {likesCount.toLocaleString()}
                </label>
                <input
                  type="range"
                  min={100}
                  max={250000}
                  step={1000}
                  value={likesCount}
                  onChange={(e) => setLikesCount(Number(e.target.value))}
                  className="w-full accent-gold-400 cursor-pointer text-gold-400"
                />
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>100 likes</span>
                  <span>250K likes</span>
                </div>
              </div>

              {/* Motif Emblem Selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  4. Select Badge Icon
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto bg-pitch-950/30 p-2 rounded-lg border border-pitch-800">
                  {EMOBLEMS.map(emblem => (
                    <button
                      type="button"
                      key={emblem}
                      onClick={() => setSelectedEmblem(emblem)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-all hover:scale-110 active:scale-95 cursor-pointer ${
                        selectedEmblem === emblem 
                          ? 'bg-gold-400 text-pitch-950 scale-105' 
                          : 'bg-pitch-800 text-slate-300 hover:bg-pitch-700'
                      }`}
                    >
                      {emblem}
                    </button>
                  ))}
                </div>
              </div>

              {/* Connecting loading simulation or standard trigger button */}
              {isConnecting ? (
                <div className="rounded-xl bg-pitch-950 p-4 border border-pitch-800/80 space-y-2.5 font-mono text-[10px]">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-emerald-400 font-bold uppercase">FB Graph Auth Sandbox Active</span>
                  </div>
                  <p className="text-slate-400 leading-snug">{handshakeStep}</p>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 font-display text-xs font-bold text-white transition-all text-center hover:scale-[1.01] cursor-pointer"
                  >
                    Handshake & Save Page
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConnectForm(false)}
                    className="rounded-xl bg-pitch-800 hover:bg-pitch-700 px-4 py-2.5 font-display text-xs font-bold text-slate-400 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        ) : (
          <div className="rounded-2xl border border-pitch-800 bg-pitch-900/20 p-6 shadow-xl shrink-0 flex-1 flex flex-col justify-center items-center text-center space-y-4">
            <div className="rounded-2xl bg-blue-500/10 p-4 text-blue-400">
              <Activity className="h-8 w-8 text-gold-400" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold tracking-tight text-white uppercase">
                Simulated OAuth Connections
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-xs text-slate-400 leading-relaxed">
                Connect and preconfigure different publishing channels here. Each page connected here instantly increments your aggregate followers, updates charts, and binds inside target checkboxes for direct post distribution.
              </p>
            </div>
            <button
              onClick={() => setShowConnectForm(true)}
              className="rounded-xl border border-gold-400/30 hover:border-gold-400 bg-gold-400/5 hover:bg-gold-400/10 px-5 py-2.5 font-display text-xs font-bold text-gold-400 transition-all cursor-pointer active:scale-95"
            >
              Add New Channel Connection
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

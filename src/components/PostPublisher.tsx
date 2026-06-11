import React, { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { FacebookPage, Post, LogEntry, PublishSession } from '../types';
import { 
  FileImage, Trash2, CalendarCheck2, Clock, Send, Globe, CheckSquare, 
  Square, AlertTriangle, Play, Sparkles, Terminal, X, CheckCircle
} from 'lucide-react';

interface PublisherProps {
  pages: FacebookPage[];
  onPublishSuccess: (newPost: Post) => void;
  uid: string;
}

const FOOTBALL_EMOJIS = ["⚽", "🏆", "📋", "🔥", "🇸🇪", "🇧🇷", "📣", "🏟️", "👟", "🥅", "🛑", "⚡", "🔴", "🟡", "🌟"];

export default function PostPublisher({ pages, onPublishSuccess, uid }: PublisherProps) {
  // Inputs
  const [caption, setCaption] = useState('');
  const [images, setImages] = useState<string[]>([]); // Base64 strings
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);

  // Simulated Graph API Publish Session
  const [session, setSession] = useState<PublishSession | null>(null);

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handlers
  const handlePageToggle = (id: string) => {
    setSelectedPageIds(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSelectAllPages = () => {
    setSelectedPageIds(pages.map(p => p.id));
  };

  const handleClearPages = () => {
    setSelectedPageIds([]);
  };

  const insertEmoji = (emoji: string) => {
    setCaption(prev => prev + emoji);
  };

  // Convert files to base64 strings and append to pictures (cap at 24 images)
  const processFiles = (files: FileList | null) => {
    if (!files) return;
    const remainingSlots = 24 - images.length;
    if (remainingSlots <= 0) {
      alert("You have reached the maximum limit of 24 images.");
      return;
    }

    const filesArray = Array.from(files).slice(0, remainingSlots);

    filesArray.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImages(prev => [...prev, reader.result as string].slice(0, 24));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // Facebook Graph API Simulated Publisher Flow
  const handlePublish = async () => {
    if (!caption.trim() && images.length === 0) {
      alert("Please write a caption or attach at least one image before publishing.");
      return;
    }
    if (selectedPageIds.length === 0) {
      alert("Please select at least one Facebook Page to publish onto.");
      return;
    }
    if (isScheduled && !scheduleDate) {
      alert("Please select a target date and time for your scheduled post.");
      return;
    }

    // Initialize simulation session
    const uniqueSessionId = `pub_${Date.now()}`;
    const initialLogs: LogEntry[] = [
      { type: 'info', message: `Initializing Soccero Distribution Session ID: ${uniqueSessionId}`, timestamp: new Date().toLocaleTimeString() },
      { type: 'info', message: `Targeting: ${selectedPageIds.length} connected Facebook Pages`, timestamp: new Date().toLocaleTimeString() }
    ];

    setSession({
      active: true,
      progress: 5,
      currentStep: 'Preparing payloads...',
      logs: initialLogs
    });

    const addLog = (type: LogEntry['type'], msg: string) => {
      setSession(prev => {
        if (!prev) return null;
        return {
          ...prev,
          logs: [...prev.logs, { type, message: msg, timestamp: new Date().toLocaleTimeString() }]
        };
      });
    };

    const setProgress = (progress: number, step: string) => {
      setSession(prev => {
        if (!prev) return null;
        return { ...prev, progress, currentStep: step };
      });
    };

    try {
      // Step 1: Payload Preparation
      await new Promise(r => setTimeout(r, 600));
      setProgress(15, 'Authenticating access tokens...');
      addLog('info', `Validating publisher secure handshake with Meta Graph API /v18.0`);

      // Step 2: Access Token checks
      await new Promise(r => setTimeout(r, 700));
      setProgress(30, 'Verifying pages credentials...');
      
      const targetPages = pages.filter(p => selectedPageIds.includes(p.id));
      targetPages.forEach(p => {
        addLog('success', `Valid token confirmation for page: [${p.name}] (Access Scope: pages_manage_posts, pages_read_engagement)`);
      });

      // Step 3: Media Upload compilation
      if (images.length > 0) {
        await new Promise(r => setTimeout(r, 900));
        setProgress(50, `Uploading attachments (${images.length} files)...`);
        addLog('info', `Compressing and chunking ${images.length} images to FB CDN host page nodes`);
        
        targetPages.forEach(p => {
          addLog('info', `POST GRAPH API: graph.facebook.com/v18.0/${p.id}/photos - Multiparts batch size = ${images.length}`);
          addLog('success', `FB Asset IDs committed to page [${p.name}] temporary media bucket.`);
        });
      } else {
        await new Promise(r => setTimeout(r, 500));
        setProgress(50, 'Compiling text payload...');
        addLog('info', `Post detected as standard Text-Only feed node. Setting content variables.`);
      }

      // Step 4: Page Feed Compilation
      await new Promise(r => setTimeout(r, 1000));
      setProgress(85, isScheduled ? 'Scheduling feed entries...' : 'Broadcasting feed entries live...');
      
      const finishedFbPostIds: Record<string, string> = {};
      
      targetPages.forEach(p => {
        const dummyPostId = `fb_post_${Math.floor(Math.random() * 899999 + 100000)}`;
        finishedFbPostIds[p.id] = dummyPostId;
        
        if (isScheduled) {
          addLog('success', `GRAPH SUCCESS: Post successfully scheduled for [${p.name}]. Epoch Schedule Target: ${new Date(scheduleDate).toLocaleString()}`);
          addLog('info', `Facebook node scheduled with entry ID reference [${p.id}_${dummyPostId}]`);
        } else {
          addLog('success', `GRAPH SUCCESS: Published live onto [${p.name}]!`);
          addLog('info', `Meta Permanent Feed Reference: https://facebook.com/${p.id}/posts/${dummyPostId}`);
        }
      });

      // Step 5: Save compiled Post to DB (Firebase or fallback localStorage)
      await new Promise(r => setTimeout(r, 600));
      setProgress(100, isScheduled ? 'Successfully Scheduled' : 'Successfully Published!');
      
      const finalPost: Post = {
        id: `post_${Date.now()}`,
        caption,
        images,
        pages: selectedPageIds,
        scheduledAt: isScheduled ? new Date(scheduleDate).toISOString() : null,
        status: isScheduled ? 'scheduled' : 'published',
        createdAt: new Date().toISOString(),
        userId: uid,
        fbPostIds: finishedFbPostIds
      };

      onPublishSuccess(finalPost);
      addLog('success', `Broadcaster state synced and committed to durable database logs.`);

      // Reset inputs after delay showing 100% completion
      setTimeout(() => {
        setCaption('');
        setImages([]);
        setIsScheduled(false);
        setScheduleDate('');
        setSelectedPageIds([]);
        setSession(null);
      }, 2500);

    } catch (err: any) {
      addLog('error', `Meta API Connection Failure: ${err?.message || 'Handshake failed'}`);
      setProgress(100, 'Publishing Aborted');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Input panel */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Caption & Emoji Section */}
        <div className="rounded-2xl border border-pitch-800 bg-pitch-900 p-5 md:p-6 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <label className="font-display text-sm font-semibold tracking-wider text-slate-200 uppercase flex items-center gap-2">
              <Globe className="text-gold-400 h-4 w-4" />
              <span>1. CAPTION TEXT</span>
            </label>
            <span className={`font-mono text-xs ${caption.length > 40000 ? 'text-rose-400' : 'text-slate-400'}`}>
              {caption.length.toLocaleString()} chars
            </span>
          </div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write outstanding football coverage, post match recap, or tactical highlight info... Include #tags easily ⚽"
            className="h-44 w-full rounded-xl border border-pitch-700 bg-pitch-950 p-4 text-sm text-slate-200 outline-none transition-colors focus:border-gold-400 focus:ring-1 focus:ring-gold-400 placeholder:text-slate-500"
            maxLength={50000}
          />

          {/* Quick Soccer Emoji Inserters */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400 mr-1.5">Quick Tags:</span>
            {FOOTBALL_EMOJIS.map(emoji => (
              <button
                key={emoji}
                onClick={() => insertEmoji(emoji)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-pitch-800 text-sm hover:bg-pitch-700 hover:scale-110 active:scale-95 transition-all"
                title="Insert emoji"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Media Uploader Section */}
        <div className="rounded-2xl border border-pitch-800 bg-pitch-900 p-5 md:p-6 shadow-xl">
          <label className="mb-4 block font-display text-sm font-semibold tracking-wider text-slate-200 uppercase flex items-center gap-2">
            <FileImage className="text-gold-400 h-4 w-4" />
            <span>2. ATTACH MEDIA (UP TO 24 IMAGES)</span>
          </label>

          {/* Drag & Drop Canvas */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
              isDragging 
                ? 'border-gold-400 bg-pitch-800/80 scale-[0.99]' 
                : 'border-pitch-700 bg-pitch-950 hover:border-pitch-600 hover:bg-pitch-900/30'
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple 
              accept="image/*" 
              className="hidden" 
            />
            <div className="mb-2 rounded-xl bg-pitch-800/90 p-3 text-gold-400">
              <FileImage className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-200">
              Drag & Drop files or <span className="text-gold-400">Browse</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Supports JPEG, PNG, WEBP — Limit of 24 photos
            </p>
          </div>

          {/* Thumbnail preview grid */}
          {images.length > 0 && (
            <div className="mt-5">
              <div className="mb-2 font-display text-xs font-semibold text-slate-400 uppercase tracking-widest flex justify-between items-center">
                <span>Upload Preview ({images.length}/24)</span>
                <button 
                  onClick={() => setImages([])} 
                  className="text-[10px] text-rose-400 hover:underline flex items-center gap-1 active:scale-95"
                >
                  <Trash2 className="h-3 w-3" /> Clear All
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-6 max-h-56 overflow-y-auto p-1 bg-pitch-950/50 rounded-xl border border-pitch-800">
                {images.map((img, idx) => (
                  <div key={idx} className="group relative aspect-square w-full overflow-hidden rounded-lg bg-pitch-900 ring-1 ring-pitch-800">
                    <img 
                      src={img} 
                      alt={`Preview ${idx + 1}`} 
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute right-1 top-1 rounded-md bg-pitch-950/80 p-1 text-slate-300 opacity-90 hover:bg-rose-600 hover:text-white transition-all cursor-pointer"
                      title="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <div className="absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[8px] font-mono text-white">
                      #{idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pages and Trigger Panel */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        {/* Facebook Page Selection Checklist */}
        <div className="rounded-2xl border border-pitch-800 bg-pitch-900 p-5 md:p-6 shadow-xl flex-1 flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <label className="font-display text-sm font-semibold tracking-wider text-slate-200 uppercase flex items-center gap-2">
              <CheckSquare className="text-gold-400 h-4 w-4" />
              <span>3. TARGET FB PAGES</span>
            </label>
            <span className="font-mono text-xs text-gold-400 font-bold bg-gold-400/10 px-2 py-0.5 rounded-full">
              {pages.length} configured
            </span>
          </div>

          {/* Quick Select Buttons */}
          <div className="mb-4 flex gap-2">
            <button
              onClick={handleSelectAllPages}
              className="rounded bg-pitch-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-pitch-700 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
            >
              Select All
            </button>
            <button
              onClick={handleClearPages}
              className="rounded bg-pitch-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-pitch-700 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
            >
              Clear
            </button>
          </div>

          {/* Pages list panel */}
          <div className="flex-1 space-y-2 overflow-y-auto max-h-72 lg:max-h-96 pr-1">
            {pages.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 rounded-xl bg-pitch-950 p-4 border border-pitch-850">
                No Facebook Pages configured. Use the Page Manager tab below to plug-in mock channels.
              </div>
            ) : (
              pages.map(page => {
                const isSelected = selectedPageIds.includes(page.id);
                return (
                  <div
                    key={page.id}
                    onClick={() => handlePageToggle(page.id)}
                    className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all select-none ${
                      isSelected
                        ? 'border-gold-400/50 bg-gold-400/5 shadow-md shadow-gold-500/5'
                        : 'border-pitch-800 bg-pitch-950 hover:bg-pitch-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Visual Icon */}
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pitch-800 text-lg border border-pitch-700">
                        {page.photo || '⚽'}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-100">{page.name}</span>
                        <span className="text-[10px] text-slate-500">{page.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right hidden sm:block">
                        <p className="font-mono text-[9px] font-semibold text-gold-400">
                          {page.followers.toLocaleString()} Fans
                        </p>
                      </div>
                      <div>
                        {isSelected ? (
                          <CheckSquare className="h-5 w-5 text-gold-400 fill-gold-400/10" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-600" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Scheduling and Submission Trigger */}
        <div className="rounded-2xl border border-pitch-800 bg-pitch-900 p-5 md:p-6 shadow-xl space-y-4">
          <div className="border-b border-pitch-850 pb-3">
            <h4 className="font-display text-sm font-semibold text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <CalendarCheck2 className="text-gold-400 h-4 w-4" />
              <span>4. PUBLISH OPTIONS</span>
            </h4>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setIsScheduled(false)}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                !isScheduled
                  ? 'bg-gold-400 text-pitch-950 font-bold shadow-lg shadow-gold-500/10'
                  : 'bg-pitch-950 text-slate-400 hover:bg-pitch-800'
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              <span>Post Now</span>
            </button>
            <button
              onClick={() => setIsScheduled(true)}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                isScheduled
                  ? 'bg-gold-400 text-pitch-950 font-bold shadow-lg shadow-gold-500/10'
                  : 'bg-pitch-950 text-slate-400 hover:bg-pitch-800'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Schedule Post</span>
            </button>
          </div>

          {isScheduled && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Target Date / Time (Local)
              </label>
              <input
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full rounded-lg border border-pitch-700 bg-pitch-950 px-3 py-2 text-xs text-slate-200 outline-none focus:border-gold-400"
              />
            </div>
          )}

          {/* Trigger button */}
          <button
            onClick={handlePublish}
            disabled={session?.active}
            className="w-full rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 hover:from-gold-600 hover:to-gold-500 py-3 font-display text-sm font-bold tracking-tight text-pitch-950 shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {session?.active 
                ? 'COMPILING BROADCAST...' 
                : isScheduled 
                  ? 'SCHEDULE TO SELECTED CHANNELS' 
                  : 'PUBLISH TO SELECTED PAGES'
              }
            </span>
          </button>
        </div>
      </div>

      {/* Terminal Visual Progress Window (Active Session) */}
      {session && (
        <div className="lg:col-span-12 fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-pitch-800 bg-pitch-950 font-mono shadow-2xl overflow-hidden shadow-gold-500/10 scale-100 transition-all">
            {/* Header */}
            <div className="flex items-center justify-between bg-pitch-900 px-4 py-3 border-b border-pitch-800">
              <div className="flex items-center gap-2">
                <Terminal className="text-gold-400 h-4 w-4" />
                <span className="text-xs font-bold text-slate-200">Soccero Publishing Terminal — Graph API v18.0</span>
              </div>
              <div className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
            </div>

            {/* Content info */}
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Task: <b className="text-white">{session.currentStep}</b></span>
                <span>Progress: <b className="text-gold-400">{session.progress}%</b></span>
              </div>

              {/* Progress visual bar */}
              <div className="h-2 w-full rounded bg-pitch-900 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-gold-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${session.progress}%` }}
                />
              </div>

              {/* Logs display container */}
              <div className="h-56 overflow-y-auto space-y-1.5 rounded-lg bg-black p-4 text-[11px] border border-pitch-850">
                {session.logs.map((log, i) => (
                  <div key={i} className="flex items-start gap-1.5 leading-relaxed">
                    <span className="text-slate-500 select-none">[{log.timestamp}]</span>
                    {log.type === 'error' && <span className="text-rose-400 font-bold">[ERR] {log.message}</span>}
                    {log.type === 'success' && <span className="text-emerald-400 font-bold">[OK] {log.message}</span>}
                    {log.type === 'warning' && <span className="text-amber-400 font-bold">[WRN] {log.message}</span>}
                    {log.type === 'info' && <span className="text-blue-400">[INF] {log.message}</span>}
                  </div>
                ))}
              </div>

              {session.progress === 100 && (
                <div className="flex justify-center flex-col items-center gap-2 text-center py-2 animate-bounce">
                  <CheckCircle className="h-8 w-8 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                    Broadcast Handshake Completed Successfully!
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { dbService } from '../firebase';
import { Share2, Lock, Unlock, LogOut, LogIn, Award } from 'lucide-react';

interface HeaderProps {
  user: any;
  onLogin: () => void;
  onLogout: () => void;
}

export default function SocceroHeader({ user, onLogin, onLogout }: HeaderProps) {
  const isFirebase = dbService.isFirebase();

  return (
    <header className="border-b border-pitch-800 bg-pitch-900 px-4 py-4 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-gold-600 to-gold-400 p-0.5 shadow-lg shadow-gold-500/10">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-pitch-950 font-display text-2xl font-bold text-gold-400">
              ⚽
            </div>
            <div className="absolute -right-1 -top-1 flex h-4 w-4 animate-bounce items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white">
              <Award className="h-2.5 w-2.5" />
            </div>
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
              SOCCERO <span className="text-gold-400">PUBLISHER</span>
            </h1>
            <p className="text-xs text-slate-400">
              Professional Multi-Page Feed Distributor
            </p>
          </div>
        </div>

        {/* Status Indicators & Auth Panel */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          {/* Cloud Persistence Connection State Badge */}
          <div 
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
              isFirebase 
                ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/50' 
                : 'bg-amber-950/40 text-amber-400 border-amber-800/50'
            }`}
            title={isFirebase ? "Connected to enterprise Firestore cloud instance" : "Running locally inside state simulator sandbox"}
          >
            {isFirebase ? (
              <>
                <Lock className="h-3 w-3" />
                <span>Firebase Active</span>
              </>
            ) : (
              <>
                <Unlock className="h-3 w-3" />
                <span>Local Sandbox Mode</span>
              </>
            )}
          </div>

          {/* User Section */}
          {user ? (
            <div className="flex items-center gap-2 rounded-xl bg-pitch-800 p-1.5 pr-3 border border-pitch-700">
              {user.photoURL && user.photoURL.length > 5 ? (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName || "User"} 
                  className="h-8 w-8 rounded-lg object-cover ring-2 ring-gold-400/50"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400 font-bold text-pitch-950">
                  {user.displayName ? user.displayName[0].toUpperCase() : 'P'}
                </div>
              )}
              <div className="hidden flex-col items-start md:flex">
                <span className="text-xs font-semibold text-slate-200">
                  {user.displayName || 'Manager'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {user.email || 'publisher@soccero.io'}
                </span>
              </div>
              <button 
                onClick={onLogout}
                className="ml-2 rounded-lg p-1 text-slate-400 hover:bg-pitch-700 hover:text-white"
                title="Disconnect Account"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={onLogin}
              className="flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2 font-display text-sm font-semibold text-pitch-950 transition-all hover:bg-gold-500 hover:scale-[1.02]"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

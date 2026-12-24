import React from 'react';
import { Award, Crown, Flame, Skull, Trophy, X } from 'lucide-react';
import { GameStats } from '../game/types';

interface LeaderboardModalProps {
  stats: GameStats;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ stats, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="max-w-xs sm:max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5 sm:gap-5 text-left my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            <h2 className="text-lg sm:text-xl font-bold font-display text-white">
              Career Records
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Career KPIs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-cyan-400" /> High Score
            </span>
            <span className="text-xl font-bold font-mono-nums text-cyan-300 mt-1 block">
              {stats.bestScore.toLocaleString()}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-amber-400" /> #1 Crown Wins
            </span>
            <span className="text-xl font-bold font-mono-nums text-amber-300 mt-1 block">
              {stats.rank1Wins}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1">
              <Skull className="w-3.5 h-3.5 text-rose-400" /> Total Kills
            </span>
            <span className="text-xl font-bold font-mono-nums text-white mt-1 block">
              {stats.totalKills}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" /> Matches Played
            </span>
            <span className="text-xl font-bold font-mono-nums text-slate-200 mt-1 block">
              {stats.matchesPlayed}
            </span>
          </div>
        </div>

        {/* Hall of Fame Highlights */}
        <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-2">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Achievements
          </h3>
          <div className="space-y-1.5 text-xs text-slate-400">
            <div className="flex items-center justify-between py-1 border-b border-slate-900">
              <span>Novice Hunter (Eliminate 5)</span>
              <span className={`font-semibold ${stats.totalKills >= 5 ? 'text-emerald-400' : 'text-slate-500'}`}>
                {stats.totalKills >= 5 ? 'Completed' : `${stats.totalKills}/5`}
              </span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-900">
              <span>Arena Apex (Score 1,000+)</span>
              <span className={`font-semibold ${stats.bestScore >= 1000 ? 'text-emerald-400' : 'text-slate-500'}`}>
                {stats.bestScore >= 1000 ? 'Completed' : `${stats.bestScore}/1,000`}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span>Crown Sovereign (Reach #1)</span>
              <span className={`font-semibold ${stats.rank1Wins >= 1 ? 'text-emerald-400' : 'text-slate-500'}`}>
                {stats.rank1Wins >= 1 ? 'Crown Unlocked' : 'In Progress'}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
};

import { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { type LeaderboardEntry, type TomoxUserProfile } from '../game/constants';
import { formatNumber } from '../game/engine';
import { PlayerAvatar } from './PlayerAvatar';

interface LeaderboardPageProps {
  entries: LeaderboardEntry[];
  profile: TomoxUserProfile;
  jackpotPool: number;
  seasonEndAt: number;
  onRefresh: () => void;
  onBack: () => void;
  refreshing: boolean;
}

function formatCountdown(targetMs: number): string {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function LeaderboardPage({
  entries,
  profile,
  jackpotPool,
  seasonEndAt,
  onRefresh,
  onBack,
  refreshing,
}: LeaderboardPageProps) {
  const [countdown, setCountdown] = useState(() => formatCountdown(seasonEndAt));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(seasonEndAt));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [seasonEndAt]);

  const topThree = entries.slice(0, 3);
  const rest = entries.slice(3);
  const myRankEntry = entries.find((e) => e.isCurrentUser);

  const medals = [
    '/assets/tomox/ui/medal-gold.svg',
    '/assets/tomox/ui/medal-silver.svg',
    '/assets/tomox/ui/medal-bronze.svg',
  ];

  const podiumStyles = [
    'royal-podium-gold text-[#3d1c00]',
    'royal-podium-silver text-[#1e293b]',
    'royal-podium-bronze text-[#331400]',
  ];

  return (
    <div className="w-full max-w-[680px] mx-auto pb-24 lg:pb-10 pt-2 px-3 sm:px-4">
      <div className="rounded-[28px] bg-gradient-to-b from-[#3f1494] via-[#26095c] to-[#17053b] ring-2 ring-[#ffd02b]/45 shadow-[0_24px_60px_rgba(8,2,28,0.8)] overflow-hidden">
        {/* Top Ranking Jackpot Header */}
        <div className="relative px-4 pt-3 pb-4 text-center bg-gradient-to-b from-[#551bc4]/70 to-transparent">
          <div className="flex items-center justify-between mb-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="العودة إلى اللعبة"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <img
              src="/src/assets/images/trophy_podium_emblem_1798211108304.jpg"
              alt="كأس الترتيب"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#ffd02b]/70 shadow-lg"
            />
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="تحديث الترتيب"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white disabled:opacity-60"
            >
              <RefreshCw className={`w-4.5 h-4.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#ffe26a] tracking-wide">
            Ranking Jackpot
          </h1>
          <div className="royal-jackpot-pill inline-flex items-center justify-center px-6 py-1 rounded-full mt-2">
            <span className="font-mono-num text-xl sm:text-2xl font-bold text-[#ffe26a]">
              {formatNumber(Math.round(jackpotPool * 0.003))}
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-2 text-xs font-bold text-[#e9d5ff]">
            <span>الموسم الحالي</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#fde047]">
              العد التنازلي <span dir="ltr" className="font-mono-num inline-block">{countdown}</span>
            </span>
          </div>
        </div>

        {/* Podium & Standings */}
        <div className="px-3 sm:px-5 pb-4 space-y-2.5">
          {topThree.map((entry, idx) => (
            <div
              key={entry.userId}
              className={`rounded-2xl px-3 py-2.5 flex items-center justify-between gap-3 ${podiumStyles[idx]}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={medals[idx]} alt={`المركز ${idx + 1}`} className="w-10 h-10 shrink-0" />
                <PlayerAvatar
                  name={entry.displayName}
                  avatarUrl={entry.avatarUrl}
                  sizeClass="w-11 h-11"
                  ringClass="ring-2 ring-white/85"
                />
                <div className="min-w-0">
                  <div className="font-extrabold text-sm sm:text-base truncate">
                    {entry.displayName}
                  </div>
                  <div className="text-xs font-bold opacity-85">
                    <span className="font-mono-num">{formatNumber(entry.seasonScore)}</span> نقطة
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 font-mono-num text-xs sm:text-sm font-extrabold shrink-0 bg-black/15 px-2.5 py-1 rounded-full">
                <span>{formatNumber(entry.coinHighlight)}</span>
                <img src="/assets/tomox/ui/coin.svg" alt="" className="w-4 h-4" />
              </div>
            </div>
          ))}

          <div className="space-y-1.5 pt-2">
            {rest.map((entry) => (
              <div
                key={entry.userId}
                className={`rounded-2xl px-3 py-2.5 flex items-center justify-between gap-3 ${
                  entry.isCurrentUser
                    ? 'bg-[#6d28d9]/85 ring-2 ring-[#ffd02b]'
                    : 'bg-[#361180]/70 ring-1 ring-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#1e084a] text-[#fde047] font-mono-num text-sm font-bold flex items-center justify-center shrink-0">
                    {entry.rank}
                  </span>
                  <PlayerAvatar
                    name={entry.displayName}
                    avatarUrl={entry.avatarUrl}
                    sizeClass="w-10 h-10"
                    ringClass="ring-1.5 ring-[#c084fc]/70"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white truncate">
                      {entry.displayName} {entry.isCurrentUser ? '(أنت)' : ''}
                    </div>
                    <div className="text-xs text-[#d8b4fe]">
                      <span className="font-mono-num">{formatNumber(entry.seasonScore)}</span> نقطة · مستوى{' '}
                      <span className="font-mono-num">{entry.level}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 font-mono-num text-xs font-bold text-[#ffe26a] shrink-0">
                  <span>{formatNumber(entry.coinHighlight)}</span>
                  <img src="/assets/tomox/ui/coin.svg" alt="" className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pinned Current Player Bar */}
        <div className="border-t border-[#ffd02b]/40 bg-[#1a0640] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span dir="ltr" className="px-2.5 py-1 rounded-full bg-[#ffd02b] text-[#3d1c00] font-mono-num text-xs font-extrabold shrink-0">
              #{myRankEntry?.rank ?? profile.rank}
            </span>
            <PlayerAvatar
              name={profile.displayName}
              avatarUrl={profile.avatarUrl}
              sizeClass="w-10 h-10"
              ringClass="ring-2 ring-[#ffd02b]"
            />
            <div className="min-w-0">
              <div className="font-bold text-sm text-white truncate">{profile.displayName}</div>
              <div className="text-xs text-[#d8b4fe]">
                مجموع الموسم: <span className="font-mono-num">{formatNumber(profile.seasonScore)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono-num text-sm font-extrabold text-[#ffe26a] shrink-0">
            <span>{formatNumber(profile.balance)}</span>
            <img src="/assets/tomox/ui/coin.svg" alt="" className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}

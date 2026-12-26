import { useMemo } from 'react';
import { Volume2, VolumeX, ChevronRight } from 'lucide-react';
import {
  GRID_COLS,
  GRID_ROWS,
  MAX_LINES,
  type LeaderboardEntry,
  type SpinEvaluation,
  type SymbolId,
  type TomoxUserProfile,
} from '../game/constants';
import { formatNumber } from '../game/engine';
import { SymbolIcon } from './SymbolIcon';

interface GameCabinetProps {
  profile: TomoxUserProfile;
  grid: SymbolId[][];
  jackpotPool: number;
  lines: number;
  energyPerLine: number;
  lastWin: number;
  lastEvaluation: SpinEvaluation | null;
  spinningCols: boolean[];
  isSpinning: boolean;
  autoSpin: boolean;
  muted: boolean;
  leaderboardTop: LeaderboardEntry[];
  onChangeLines: (next: number) => void;
  onChangeStake: (delta: -1 | 1) => void;
  onSpin: () => void;
  onToggleAutoSpin: () => void;
  onToggleMute: () => void;
  onOpenRules: () => void;
  onOpenLeaderboard: () => void;
  onOpenRefill: () => void;
  statusBanner: string | null;
}

export function GameCabinet({
  profile,
  grid,
  jackpotPool,
  lines,
  energyPerLine,
  lastWin,
  lastEvaluation,
  spinningCols,
  isSpinning,
  autoSpin,
  muted,
  onChangeLines,
  onChangeStake,
  onSpin,
  onToggleAutoSpin,
  onToggleMute,
  onOpenRules,
  onOpenLeaderboard,
  onOpenRefill,
  statusBanner,
}: GameCabinetProps) {
  const totalEnergy = lines * energyPerLine;
  const rankingPool = Math.round(jackpotPool * 0.003);

  // Build highlighted winning cell coordinates map
  const winningCells = useMemo(() => {
    const map = new Map<string, string>();
    if (!lastEvaluation) return map;
    for (const line of lastEvaluation.winningLines) {
      for (const cell of line.cells) {
        map.set(`${cell.row}-${cell.col}`, line.color);
      }
    }
    return map;
  }, [lastEvaluation]);

  return (
    <div
      className="w-full max-w-[430px] mx-auto flex flex-col select-none bg-[#230654] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      dir="ltr"
    >
      {/* Slim Top Host Bar (Matches Reference Screenshot "محفظة" Header — Zero Fungo Branding) */}
      <div className="w-full h-[46px] bg-[#ececec] px-4 flex items-center justify-between text-[#1f1f1f] shrink-0">
        <button
          type="button"
          onClick={onOpenRules}
          aria-label="قواعد اللعبة"
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-95 transition"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1">
            <rect x="4" y="3.5" width="16" height="17" rx="3.5" />
            <line x1="8" y1="9" x2="16" y2="9" />
            <line x1="8" y1="13" x2="14" y2="13" />
          </svg>
        </button>

        <h1 className="font-display text-[17px] font-extrabold tracking-tight text-[#1a1a1a]">
          محفظة
        </h1>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-95 transition"
        >
          {muted ? (
            <VolumeX className="w-5 h-5 text-[#4b5563]" />
          ) : (
            <ChevronRight className="w-6 h-6 text-[#1f1f1f]" />
          )}
        </button>
      </div>

      {/* Exact Cropped Top Utility Icon Bar (720×80) with Live Clickable Hotspots */}
      <div className="relative w-full aspect-[720/80] shrink-0 overflow-hidden bg-[#5d26d1]">
        <img
          src="/assets/tomox/cropped/top_bar_bg.jpg"
          alt=""
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />
        {/* Leftmost 4-squares icon -> Rules */}
        <button
          type="button"
          onClick={onOpenRules}
          aria-label="القواعد والمضاعفات"
          className="absolute top-0 bottom-0 left-[2%] w-[12%] cursor-pointer rounded-full hover:bg-white/10 active:scale-95 transition"
        />
        {/* Gold trophy icon -> Leaderboard */}
        <button
          type="button"
          onClick={onOpenLeaderboard}
          aria-label="ترتيب اللاعبين"
          className="absolute top-0 bottom-0 left-[14%] w-[14%] cursor-pointer rounded-full hover:bg-white/10 active:scale-95 transition"
        />
        {/* Gold coin jar icon -> Free Refill */}
        <button
          type="button"
          onClick={onOpenRefill}
          aria-label="نقاط مجانية"
          className="absolute top-0 bottom-0 left-[30%] w-[14%] cursor-pointer rounded-full hover:bg-white/10 active:scale-95 transition"
        />
        {/* Slot icon -> Quick Spin */}
        <button
          type="button"
          onClick={onSpin}
          disabled={isSpinning}
          aria-label="تدوير سريع"
          className="absolute top-0 bottom-0 left-[46%] w-[14%] cursor-pointer rounded-full hover:bg-white/10 active:scale-95 transition disabled:opacity-60"
        />
        {/* Checklist icon -> Rules */}
        <button
          type="button"
          onClick={onOpenRules}
          aria-label="تعليمات الفوز"
          className="absolute top-0 bottom-0 left-[84%] w-[14%] cursor-pointer rounded-full hover:bg-white/10 active:scale-95 transition"
        />
      </div>

      {/* Exact Cropped Game Stage & Cabinet (720×1266) with Live Interactive Controls */}
      <div className="relative w-full aspect-[720/1266] shrink-0 overflow-hidden bg-[#2b0b7a]">
        <img
          src="/assets/tomox/cropped/cabinet_bg.jpg"
          alt="TOMOX FRUIT JACKPOT"
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />

        {/* Floating Status Toast (Appears Only During Wins / Free Spins) */}
        {statusBanner && (
          <div
            dir="rtl"
            role="status"
            className="absolute z-30 top-[1.5%] left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-gradient-to-b from-[#ffe46b] to-[#d97706] text-[#3a1600] text-[12px] font-extrabold shadow-[0_6px_22px_rgba(0,0,0,0.6)] ring-2 ring-white/80 whitespace-nowrap pointer-events-none animate-bounce"
          >
            {statusBanner}
          </div>
        )}

        {/* Free Spins Badge (Visible Only When Player Has Bonus Free Spins) */}
        {profile.freeSpins > 0 && (
          <div
            dir="rtl"
            className="absolute z-20 top-[21.5%] left-[6.5%] px-2.5 py-0.5 rounded-full bg-gradient-to-b from-[#4ade80] to-[#15803d] ring-1 ring-white/80 text-white text-[10px] font-extrabold shadow pointer-events-none"
          >
            دورات مجانية: <span className="font-mono-num">{profile.freeSpins}</span>
          </div>
        )}

        {/* Live Marquee Jackpot Counter inside Oval Bulb Frame */}
        <div
          className="absolute z-10 flex items-center justify-center rounded-full"
          style={{
            left: '31.5%',
            top: '18.35%',
            width: '37.2%',
            height: '3.75%',
            background: 'linear-gradient(180deg, #5616a1 0%, #44108a 100%)',
          }}
        >
          <span
            data-testid="jackpot-counter"
            className="font-mono-num text-[clamp(14px,4.5vw,21px)] font-bold tracking-[0.06em] text-white leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
          >
            {String(jackpotPool)}
          </span>
        </div>

        {/* Exact RANK Badge Interactive Hotspot + Live Jackpot Fraction */}
        <button
          type="button"
          onClick={onOpenLeaderboard}
          aria-label="عرض الترتيب"
          data-testid="rank-badge-btn"
          className="absolute z-20 cursor-pointer rounded-xl active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe26a]"
          style={{
            left: '76.39%',
            top: '12.95%',
            width: '23.06%',
            height: '7.58%',
          }}
        >
          <span
            className="absolute left-[11%] right-[9%] bottom-[8.5%] h-[23%] rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#44238a' }}
          >
            <span className="font-mono-num text-[clamp(8px,2.4vw,10.5px)] font-extrabold text-[#ffe3bc] leading-none">
              {formatNumber(rankingPool)}
            </span>
          </span>
        </button>

        {/* Live 5×3 Spinning Reel Window (Exact Screenshot Geometry & Silver Separators) */}
        <div
          className="absolute z-10 overflow-hidden rounded-[14px] border border-[#c596ff]/70 shadow-[inset_0_4px_14px_rgba(52,18,118,0.45)]"
          style={{
            left: '9.03%',
            top: '26.62%',
            width: '82.08%',
            height: '29.07%',
            background:
              'linear-gradient(180deg, #bdb0f4 0%, #f1edff 18%, #ffffff 50%, #ede8ff 84%, #b9abf2 100%)',
          }}
        >
          <div className="relative w-full h-full grid grid-cols-5">
            {Array.from({ length: GRID_COLS }).map((_, colIdx) => {
              const colSpinning = spinningCols[colIdx];
              return (
                <div
                  key={colIdx}
                  className={`relative h-full grid grid-rows-3 ${
                    colIdx < GRID_COLS - 1
                      ? 'border-r-[2.5px] border-[#b7ace8] shadow-[1px_0_0_rgba(255,255,255,0.85)]'
                      : ''
                  } ${colSpinning ? 'opacity-95' : ''}`}
                >
                  {Array.from({ length: GRID_ROWS }).map((_, rowIdx) => {
                    const symbolId = grid[rowIdx]?.[colIdx] ?? 'cherry';
                    const winColor = winningCells.get(`${rowIdx}-${colIdx}`);
                    const isFunLogo = symbolId === 'fun';
                    return (
                      <div
                        key={rowIdx}
                        data-testid={`reel-cell-${rowIdx}-${colIdx}`}
                        data-symbol={symbolId}
                        className={`relative flex items-center justify-center p-[8%] overflow-hidden transition-transform ${
                          colSpinning ? 'animate-pulse blur-[0.8px] scale-95' : ''
                        }`}
                        style={
                          winColor
                            ? {
                                background: `radial-gradient(circle, ${winColor}45 0%, ${winColor}12 68%, transparent 100%)`,
                                boxShadow: `inset 0 0 0 2px ${winColor}`,
                              }
                            : undefined
                        }
                      >
                        <SymbolIcon
                          symbolId={symbolId}
                          className={
                            isFunLogo
                              ? 'w-[94%] h-[94%] scale-[1.04]'
                              : 'w-[86%] h-[86%]'
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Winning Paylines SVG Overlay */}
            {lastEvaluation && lastEvaluation.winningLines.length > 0 && !isSpinning && (
              <svg
                viewBox="0 0 500 300"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-20"
              >
                {lastEvaluation.winningLines.map((line) => {
                  const pts = line.cells
                    .map((c) => `${c.col * 100 + 50},${c.row * 100 + 50}`)
                    .join(' ');
                  return (
                    <polyline
                      key={line.lineId}
                      points={pts}
                      fill="none"
                      stroke={line.color}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.92"
                    />
                  );
                })}
              </svg>
            )}
          </div>
        </div>

        {/* 3 Live Readout Bezels (Exact Screenshot Positions, Crisp Full Arabic Labels) */}
        {/* Left: الخط (Clickable to adjust lines 1..9) */}
        <button
          type="button"
          dir="rtl"
          onClick={() => onChangeLines(lines >= MAX_LINES ? 1 : lines + 1)}
          aria-label="تغيير عدد الخطوط"
          data-testid="lines-readout-btn"
          className="absolute z-10 rounded-[11px] flex flex-col items-center justify-center border border-[#d6b3ff]/75 shadow-[inset_0_2px_6px_rgba(20,0,58,0.5)] cursor-pointer active:scale-[0.97] transition-transform"
          style={{
            left: '10.2%',
            top: '59.1%',
            width: '21.6%',
            height: '7.55%',
            background: 'linear-gradient(180deg, #6b29d1 0%, #5016ab 50%, #3d0c8e 100%)',
          }}
        >
          <span className="text-[clamp(10px,2.8vw,12px)] font-bold text-[#f3e8ff] leading-tight">
            الخط
          </span>
          <span
            data-testid="lines-value"
            className="font-mono-num text-[clamp(14px,4vw,19px)] font-extrabold text-white leading-tight mt-0.5"
          >
            {lines}
          </span>
        </button>

        {/* Center: الاستهلاك الإجمالي */}
        <div
          dir="rtl"
          className="absolute z-10 rounded-[11px] flex flex-col items-center justify-center border border-[#d6b3ff]/75 shadow-[inset_0_2px_6px_rgba(20,0,58,0.5)] px-1"
          style={{
            left: '33.6%',
            top: '59.1%',
            width: '21.6%',
            height: '7.55%',
            background: 'linear-gradient(180deg, #6b29d1 0%, #5016ab 50%, #3d0c8e 100%)',
          }}
        >
          <span className="text-[clamp(8px,2.3vw,10px)] font-bold text-[#f3e8ff] leading-tight whitespace-nowrap">
            الاستهلاك الإجمالي
          </span>
          <span
            data-testid="total-energy-value"
            className="font-mono-num text-[clamp(13px,3.8vw,18px)] font-extrabold text-white leading-tight mt-0.5"
          >
            {totalEnergy}
          </span>
        </div>

        {/* Right: يفوز */}
        <div
          dir="rtl"
          className="absolute z-10 rounded-[11px] flex flex-col items-center justify-center border border-[#d6b3ff]/75 shadow-[inset_0_2px_6px_rgba(20,0,58,0.5)]"
          style={{
            left: '57.1%',
            top: '59.1%',
            width: '33.1%',
            height: '7.55%',
            background: 'linear-gradient(180deg, #6b29d1 0%, #5016ab 50%, #3d0c8e 100%)',
          }}
        >
          <span className="text-[clamp(10px,2.8vw,12px)] font-bold text-[#f3e8ff] leading-tight">
            يفوز
          </span>
          <span
            data-testid="win-value"
            className={`font-mono-num text-[clamp(14px,4vw,19px)] font-extrabold leading-tight mt-0.5 ${
              lastWin > 0 ? 'text-[#ffe26a] drop-shadow-[0_0_8px_rgba(255,226,106,0.7)]' : 'text-white'
            }`}
          >
            {lastWin}
          </span>
        </div>

        {/* Stake Stepper Row (Exact Screenshot Positions: + left, value center, - right) */}
        <button
          type="button"
          onClick={() => onChangeStake(1)}
          aria-label="زيادة النقاط للخط"
          data-testid="stake-plus-btn"
          className="absolute z-20 cursor-pointer rounded-xl active:scale-95 hover:bg-white/10 transition"
          style={{
            left: '6.94%',
            top: '73.85%',
            width: '18.61%',
            height: '5.21%',
          }}
        />
        <div
          className="absolute z-10 flex items-center justify-center rounded-md"
          style={{
            left: '35%',
            top: '74.1%',
            width: '30%',
            height: '4.6%',
            backgroundColor: '#6529a5',
          }}
        >
          <span
            data-testid="stake-value"
            className="font-mono-num text-[clamp(16px,5vw,23px)] font-bold text-white leading-none"
          >
            {energyPerLine}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChangeStake(-1)}
          aria-label="تقليل النقاط للخط"
          data-testid="stake-minus-btn"
          className="absolute z-20 cursor-pointer rounded-xl active:scale-95 hover:bg-white/10 transition"
          style={{
            left: '75.56%',
            top: '73.85%',
            width: '18.06%',
            height: '5.21%',
          }}
        />

        {/* Main Action Buttons (Exact Screenshot Glossy Gold "قم بالدوران" Left & Cyan "أتوماتيكيا" Right) */}
        <button
          type="button"
          onClick={onSpin}
          disabled={isSpinning}
          aria-label="قم بالدوران"
          data-testid="spin-btn"
          className={`absolute z-20 cursor-pointer rounded-2xl transition active:scale-[0.97] ${
            isSpinning ? 'bg-black/15 cursor-wait' : 'hover:bg-white/10'
          }`}
          style={{
            left: '6.94%',
            top: '81.67%',
            width: '42.36%',
            height: '7.58%',
          }}
        />
        <button
          type="button"
          onClick={onToggleAutoSpin}
          aria-label={autoSpin ? 'إيقاف التدوير التلقائي' : 'أتوماتيكيا'}
          data-testid="auto-spin-btn"
          className={`absolute z-20 cursor-pointer rounded-2xl transition active:scale-[0.97] ${
            autoSpin
              ? 'ring-3 ring-[#ffe26a] bg-white/10 animate-pulse'
              : 'hover:bg-white/10'
          }`}
          style={{
            left: '51.39%',
            top: '81.67%',
            width: '41.94%',
            height: '7.58%',
          }}
        />

        {/* Bottom Bar: إعادة الشحن (left) | Live Balance (next to coin) | (i) Info (right) */}
        <button
          type="button"
          onClick={onOpenRefill}
          aria-label="إعادة الشحن مجاناً"
          data-testid="refill-btn"
          className="absolute z-20 cursor-pointer rounded-full hover:bg-white/10 active:scale-95 transition"
          style={{
            left: '6.81%',
            top: '95.18%',
            width: '23.89%',
            height: '3.63%',
          }}
        />

        {/* Live Balance Readout Seamlessly Placed Beside Original Gold Coin */}
        <div
          className="absolute z-10 flex items-center justify-end pr-1"
          style={{
            left: '50%',
            top: '95.0%',
            width: '24.5%',
            height: '4.0%',
          }}
        >
          <span
            data-testid="balance-value"
            className="font-mono-num text-[clamp(12px,3.8vw,17px)] font-bold text-white leading-none drop-shadow-[0_1px_2px_rgba(20,0,60,0.45)]"
          >
            {profile.balance}
          </span>
        </div>

        {/* Info (i) Button -> Opens Rules Modal */}
        <button
          type="button"
          onClick={onOpenRules}
          aria-label="معلومات وقواعد اللعبة"
          data-testid="rules-info-btn"
          className="absolute z-20 cursor-pointer rounded-full hover:bg-white/15 active:scale-95 transition"
          style={{
            left: '91.67%',
            top: '94.00%',
            width: '5.83%',
            height: '3.32%',
          }}
        />
      </div>
    </div>
  );
}

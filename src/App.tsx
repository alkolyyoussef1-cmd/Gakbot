import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_STAKE,
  INITIAL_DEMO_GRID,
  MAX_LINES,
  STAKE_STEPS,
  SYMBOL_LIST,
  TOMOX_LOGO_PATH,
  type LeaderboardEntry,
  type SpinEvaluation,
  type SymbolId,
  type TomoxUserProfile,
} from './game/constants';
import { formatNumber } from './game/engine';
import {
  playBonusSound,
  playClickSound,
  playReelStopSound,
  playSpinStartSound,
  playWinSound,
  setMuted as setAudioMuted,
} from './game/audio';
import {
  TomoxApiError,
  executeServerSpin,
  fetchLeaderboard,
  initTomoxSession,
  openBonusChest,
  requestFreeRefill,
} from './services/tomoxClient';
import { GameCabinet } from './components/GameCabinet';
import { RulesPage } from './components/RulesModal';
import { LeaderboardPage } from './components/LeaderboardPage';
import { BonusChestModal, InsufficientPointsModal } from './components/Modals';

function pickRandomVisualGrid(): SymbolId[][] {
  return Array.from({ length: 3 }, () =>
    Array.from({ length: 5 }, () => SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)].id),
  );
}

export default function App() {
  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  const [profile, setProfile] = useState<TomoxUserProfile | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [jackpotPool, setJackpotPool] = useState<number>(9885222461);
  const [seasonEndAt, setSeasonEndAt] = useState<number>(Date.now() + 1000 * 60 * 60 * 9);

  const [grid, setGrid] = useState<SymbolId[][]>(INITIAL_DEMO_GRID);
  const [lines, setLines] = useState<number>(MAX_LINES);
  const [energyPerLine, setEnergyPerLine] = useState<number>(DEFAULT_STAKE);
  const [lastWin, setLastWin] = useState<number>(0);
  const [lastEvaluation, setLastEvaluation] = useState<SpinEvaluation | null>(null);
  const [spinningCols, setSpinningCols] = useState<boolean[]>([false, false, false, false, false]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [muted, setMuted] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // In-place overlays only (single game page — no separate pages or nav bars)
  const [rulesOpen, setRulesOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [insufficientOpen, setInsufficientOpen] = useState(false);
  const [refillBusy, setRefillBusy] = useState(false);
  const [leaderboardRefreshing, setLeaderboardRefreshing] = useState(false);

  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [bonusBusy, setBonusBusy] = useState(false);
  const [bonusResult, setBonusResult] = useState<{
    pickedIndex: number;
    awardedPoints: number;
    allRewards: number[];
  } | null>(null);

  const timersRef = useRef<number[]>([]);
  const autoSpinRef = useRef(false);
  const isSpinningRef = useRef(false);
  const spinHandlerRef = useRef<() => void>(() => {});

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    isSpinningRef.current = isSpinning;
  }, [isSpinning]);

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    timersRef.current = [];
  }, []);

  const flashBanner = useCallback((text: string) => {
    setStatusBanner(text);
    const id = window.setTimeout(() => {
      setStatusBanner((prev) => (prev === text ? null : prev));
    }, 3200);
    timersRef.current.push(id);
  }, []);

  const connectSession = useCallback(
    async (hostPayload?: {
      hostToken?: string;
      displayName?: string;
      avatarUrl?: string;
    }) => {
      setBootLoading(true);
      setBootError(null);
      try {
        const params = new URLSearchParams(window.location.search);
        const queryToken = params.get('tomoxToken') ?? undefined;
        const data = await initTomoxSession({
          hostToken: hostPayload?.hostToken ?? queryToken,
          displayName: hostPayload?.displayName,
          avatarUrl: hostPayload?.avatarUrl,
        });
        setProfile(data.profile);
        setJackpotPool(data.jackpotPool);
        setSeasonEndAt(data.seasonEndAt);
        setLeaderboard(data.leaderboard);
        if (data.profile.pendingBonusChest) {
          setBonusModalOpen(true);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'تعذر الاتصال بخادم TOMOX.';
        setBootError(msg);
      } finally {
        setBootLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    connectSession();
    const onMessage = (event: MessageEvent) => {
      const msg = event.data as {
        source?: string;
        type?: string;
        payload?: { hostToken?: string; displayName?: string; avatarUrl?: string };
      } | null;
      if (msg && msg.type === 'TOMOX_INIT_SESSION' && msg.payload?.hostToken) {
        connectSession(msg.payload);
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      clearScheduledTimers();
    };
  }, [connectSession, clearScheduledTimers]);

  useEffect(() => {
    document.body.dataset.state = isSpinning ? 'spinning' : 'home';
  }, [isSpinning]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setAudioMuted(next);
      return next;
    });
  }, []);

  const handleChangeStake = useCallback((delta: -1 | 1) => {
    playClickSound();
    setEnergyPerLine((current) => {
      const idx = Math.max(0, STAKE_STEPS.indexOf(current as (typeof STAKE_STEPS)[number]));
      const nextIdx = Math.max(0, Math.min(STAKE_STEPS.length - 1, idx + delta));
      return STAKE_STEPS[nextIdx];
    });
  }, []);

  const handleChangeLines = useCallback((nextLines: number) => {
    playClickSound();
    setLines(Math.max(1, Math.min(MAX_LINES, nextLines)));
  }, []);

  const handleSpin = useCallback(async () => {
    if (isSpinningRef.current || !profile) return;
    isSpinningRef.current = true;
    setIsSpinning(true);
    setLastWin(0);
    setLastEvaluation(null);
    setSpinningCols([true, true, true, true, true]);
    playSpinStartSound();

    const shuffleId = window.setInterval(() => {
      setGrid(pickRandomVisualGrid());
    }, 85);
    timersRef.current.push(shuffleId);

    try {
      const response = await executeServerSpin(lines, energyPerLine);
      const finalGrid = response.evaluation.grid;

      const stopDelays = [260, 420, 580, 740, 920];
      stopDelays.forEach((delay, colIdx) => {
        const stopTimer = window.setTimeout(() => {
          playReelStopSound(colIdx);
          if (colIdx === 4) {
            window.clearInterval(shuffleId);
            setGrid(finalGrid);
            setSpinningCols([false, false, false, false, false]);
            setProfile(response.profile);
            setJackpotPool(response.jackpotPool);
            setSeasonEndAt(response.seasonEndAt);
            setLastEvaluation(response.evaluation);
            setLastWin(response.evaluation.totalWin);
            setIsSpinning(false);
            isSpinningRef.current = false;

            if (response.evaluation.funJackpotTriggered) {
              playBonusSound();
              flashBanner(`انفجار TOMOX! +${formatNumber(response.evaluation.totalWin)} نقطة!`);
            } else if (response.evaluation.bonusTriggered) {
              playBonusSound();
              setBonusResult(null);
              setBonusModalOpen(true);
              setAutoSpin(false);
            } else if (response.evaluation.freeSpinsAwarded > 0) {
              playBonusSound();
              flashBanner(`رائع! +${response.evaluation.freeSpinsAwarded} دورات مجانية!`);
            } else if (response.evaluation.totalWin > 0) {
              playWinSound(response.evaluation.totalWin >= energyPerLine * lines * 2);
              flashBanner(`مبروك! +${formatNumber(response.evaluation.totalWin)} نقطة`);
            }

            if (autoSpinRef.current && !response.evaluation.bonusTriggered) {
              const nextAuto = window.setTimeout(() => {
                if (autoSpinRef.current && !isSpinningRef.current) {
                  spinHandlerRef.current();
                }
              }, 850);
              timersRef.current.push(nextAuto);
            }
          } else {
            setGrid((prev) =>
              prev.map((row, rIdx) =>
                row.map((cell, cIdx) => (cIdx === colIdx ? finalGrid[rIdx][cIdx] : cell)),
              ),
            );
            setSpinningCols((prev) => prev.map((v, i) => (i === colIdx ? false : v)));
          }
        }, delay);
        timersRef.current.push(stopTimer);
      });
    } catch (err) {
      window.clearInterval(shuffleId);
      setSpinningCols([false, false, false, false, false]);
      setIsSpinning(false);
      isSpinningRef.current = false;
      setAutoSpin(false);
      if (err instanceof TomoxApiError && err.code === 'INSUFFICIENT_POINTS') {
        setInsufficientOpen(true);
      } else {
        flashBanner(err instanceof Error ? err.message : 'تعذر تنفيذ الجولة، حاول مجددًا.');
      }
    }
  }, [profile, lines, energyPerLine, flashBanner]);

  useEffect(() => {
    spinHandlerRef.current = handleSpin;
  }, [handleSpin]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (rulesOpen || leaderboardOpen || bonusModalOpen || insufficientOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleSpin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rulesOpen, leaderboardOpen, bonusModalOpen, insufficientOpen, handleSpin]);

  const handleToggleAutoSpin = useCallback(() => {
    playClickSound();
    setAutoSpin((prev) => {
      const next = !prev;
      if (next && !isSpinningRef.current) {
        window.setTimeout(() => spinHandlerRef.current(), 80);
      }
      return next;
    });
  }, []);

  const handleRefill = useCallback(async () => {
    setRefillBusy(true);
    try {
      const data = await requestFreeRefill();
      setProfile(data.profile);
      setInsufficientOpen(false);
      playBonusSound();
      flashBanner(`تمت إضافة ${formatNumber(data.addedPoints)} نقطة مجانية!`);
    } catch (err) {
      flashBanner(err instanceof Error ? err.message : 'لا يمكن التعبئة الآن.');
    } finally {
      setRefillBusy(false);
    }
  }, [flashBanner]);

  const handlePickChest = useCallback(
    async (idx: number) => {
      setBonusBusy(true);
      try {
        const data = await openBonusChest(idx);
        setBonusResult({
          pickedIndex: data.pickedIndex,
          awardedPoints: data.awardedPoints,
          allRewards: data.allRewards,
        });
        setProfile(data.profile);
        playBonusSound();
      } catch (err) {
        flashBanner(err instanceof Error ? err.message : 'تعذر فتح الصندوق.');
      } finally {
        setBonusBusy(false);
      }
    },
    [flashBanner],
  );

  const handleRefreshLeaderboard = useCallback(async () => {
    setLeaderboardRefreshing(true);
    try {
      const data = await fetchLeaderboard();
      setLeaderboard(data.leaderboard);
      setJackpotPool(data.jackpotPool);
      setSeasonEndAt(data.seasonEndAt);
    } catch {
      flashBanner('تعذر تحديث قائمة المتصدرين الآن.');
    } finally {
      setLeaderboardRefreshing(false);
    }
  }, [flashBanner]);

  if (bootLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#18083f] p-6 text-center">
        <img
          src={TOMOX_LOGO_PATH}
          alt="Tomox Chat"
          className="w-36 h-36 object-contain animate-float-gentle mb-3 drop-shadow-[0_10px_28px_rgba(168,85,247,0.5)]"
        />
        <p className="text-sm font-bold text-[#ffe26a]">TOMOX FRUIT JACKPOT</p>
        <p className="text-xs font-semibold text-[#e9d5ff] mt-1">جارٍ تحميل اللعبة...</p>
      </div>
    );
  }

  if (bootError || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#18083f] p-6 text-center">
        <div className="royal-surface-card rounded-3xl p-6 max-w-sm w-full">
          <h1 className="font-display text-xl font-extrabold text-[#ffe26a] mb-2">
            تعذر الاتصال بالخادم
          </h1>
          <p className="text-sm text-[#f3e8ff] mb-5">{bootError}</p>
          <button
            type="button"
            onClick={() => connectSession()}
            className="royal-btn-gold w-full h-11 rounded-full text-[#4a1d00] font-extrabold text-sm"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#1a0542] via-[#2b0b6e] to-[#140333] md:py-4">
      <main className="w-full flex items-center justify-center">
        <GameCabinet
          profile={profile}
          grid={grid}
          jackpotPool={jackpotPool}
          lines={lines}
          energyPerLine={energyPerLine}
          lastWin={lastWin}
          lastEvaluation={lastEvaluation}
          spinningCols={spinningCols}
          isSpinning={isSpinning}
          autoSpin={autoSpin}
          muted={muted}
          leaderboardTop={leaderboard}
          onChangeLines={handleChangeLines}
          onChangeStake={handleChangeStake}
          onSpin={handleSpin}
          onToggleAutoSpin={handleToggleAutoSpin}
          onToggleMute={handleToggleMute}
          onOpenRules={() => {
            playClickSound();
            setRulesOpen(true);
          }}
          onOpenLeaderboard={() => {
            playClickSound();
            setLeaderboardOpen(true);
          }}
          onOpenRefill={handleRefill}
          statusBanner={statusBanner}
        />
      </main>

      {/* In-Place Rules Overlay Modal (Triggered Only From Screenshot's Own Icons) */}
      {rulesOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 overflow-y-auto p-2 flex items-start justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="قواعد اللعبة"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRulesOpen(false);
          }}
        >
          <div className="w-full max-w-[460px] my-auto">
            <RulesPage onBack={() => setRulesOpen(false)} />
          </div>
        </div>
      )}

      {/* In-Place Ranking Jackpot Overlay Modal (Triggered From RANK Badge / Trophy Icon) */}
      {leaderboardOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 overflow-y-auto p-2 flex items-start justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="ترتيب اللاعبين"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLeaderboardOpen(false);
          }}
        >
          <div className="w-full max-w-[460px] my-auto">
            <LeaderboardPage
              entries={leaderboard}
              profile={profile}
              jackpotPool={jackpotPool}
              seasonEndAt={seasonEndAt}
              onRefresh={handleRefreshLeaderboard}
              refreshing={leaderboardRefreshing}
              onBack={() => setLeaderboardOpen(false)}
            />
          </div>
        </div>
      )}

      <InsufficientPointsModal
        open={insufficientOpen}
        onClose={() => setInsufficientOpen(false)}
        onRefill={handleRefill}
        refillBusy={refillBusy}
      />

      <BonusChestModal
        open={bonusModalOpen}
        onPick={handlePickChest}
        pickedResult={bonusResult}
        busy={bonusBusy}
        onClose={() => {
          setBonusModalOpen(false);
          setBonusResult(null);
        }}
      />
    </div>
  );
}

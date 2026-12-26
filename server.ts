import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_BALANCE,
  MAX_LINES,
  REFILL_AMOUNT,
  REFILL_THRESHOLD,
  STAKE_STEPS,
  type ChallengeItem,
  type HistoryRecord,
  type LeaderboardEntry,
  type SymbolId,
  type TomoxUserProfile,
} from './src/game/constants.ts';
import { computeLevelProgress, evaluateSpin, generateGrid } from './src/game/engine.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STATE_FILE = path.resolve(DATA_DIR, 'tomox-state.json');

// Session signing secret: uses env var when configured, else ephemeral random secret in memory.
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');
function getSessionSecret(): string {
  return process.env.TOMOX_SESSION_SECRET && process.env.TOMOX_SESSION_SECRET.trim().length > 0
    ? process.env.TOMOX_SESSION_SECRET.trim()
    : EPHEMERAL_SECRET;
}

const HAS_HOST_SECRET = Boolean(
  process.env.TOMOX_SESSION_SECRET && process.env.TOMOX_SESSION_SECRET.trim().length > 0,
);

const DAILY_REFILL_COOLDOWN_MS = 1000 * 60 * 30; // 30 minutes free entertainment refill

interface StoredChallengeProgress {
  progress: number;
  claimed: boolean;
}

interface StoredPlayer {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  balance: number;
  freeSpins: number;
  totalXp: number;
  seasonScore: number;
  totalSpins: number;
  totalWinsCount: number;
  biggestWin: number;
  totalPointsEarned: number;
  winStreak: number;
  bestStreak: number;
  dailyStreak: number;
  pendingBonusChest: boolean;
  bonusChestSeed: number[];
  authMode: 'tomox-verified' | 'guest-preview';
  lastRefillAt: number | null;
  lastPlayedAt: number;
  lastDailyResetKey: string;
  dailyStats: {
    spins: number;
    wins: number;
    bigWin: number;
    fruitsMatched: number;
    chestsOpened: number;
  };
  achievementStats: {
    spins: number;
    wins: number;
    bigWin: number;
    fruitsMatched: number;
    bestStreak: number;
    chestsOpened: number;
  };
  challengeClaims: Record<string, StoredChallengeProgress>;
  history: HistoryRecord[];
}

interface PersistedState {
  jackpotPool: number;
  seasonEndAt: number;
  players: Record<string, StoredPlayer>;
}

const CHALLENGE_TEMPLATES: Array<{
  id: string;
  titleAr: string;
  descriptionAr: string;
  kind: 'daily' | 'achievement';
  metric: ChallengeItem['metric'];
  target: number;
  rewardPoints: number;
  rewardFreeSpins: number;
  iconAsset: string;
}> = [
  {
    id: 'daily_spin_5',
    titleAr: 'انطلاقة اليوم',
    descriptionAr: 'أكمل 5 جولات تحدٍ اليوم للحصول على مكافأة ترفيهية.',
    kind: 'daily',
    metric: 'spins',
    target: 5,
    rewardPoints: 1500,
    rewardFreeSpins: 2,
    iconAsset: '/assets/tomox/symbols/strawberry.svg',
  },
  {
    id: 'daily_win_3',
    titleAr: 'سلسلة التطابق',
    descriptionAr: 'حقق 3 جولات فائزة اليوم عبر أي خط من الخطوط الـ 9.',
    kind: 'daily',
    metric: 'wins',
    target: 3,
    rewardPoints: 2500,
    rewardFreeSpins: 3,
    iconAsset: '/assets/tomox/symbols/cherry.svg',
  },
  {
    id: 'daily_fruit_10',
    titleAr: 'جامع الفواكه',
    descriptionAr: 'طابق 10 رموز فواكه داخل خطوط فائزة اليوم.',
    kind: 'daily',
    metric: 'symbols_fruit',
    target: 10,
    rewardPoints: 3000,
    rewardFreeSpins: 2,
    iconAsset: '/assets/tomox/symbols/orange.svg',
  },
  {
    id: 'daily_chest_1',
    titleAr: 'صائد الكنز',
    descriptionAr: 'افتح صندوق الكنز التفاعلي مرة واحدة اليوم.',
    kind: 'daily',
    metric: 'chest',
    target: 1,
    rewardPoints: 4000,
    rewardFreeSpins: 5,
    iconAsset: '/assets/tomox/symbols/chest.svg',
  },
  {
    id: 'ach_first_win',
    titleAr: 'أول انتصار ملكي',
    descriptionAr: 'حقق أول فوز لك في TOMOX FRUIT JACKPOT.',
    kind: 'achievement',
    metric: 'wins',
    target: 1,
    rewardPoints: 1200,
    rewardFreeSpins: 1,
    iconAsset: '/assets/tomox/symbols/banana.svg',
  },
  {
    id: 'ach_spins_25',
    titleAr: 'نجم التحديات',
    descriptionAr: 'أكمل 25 جولة لعب متواصلة داخل الحساب.',
    kind: 'achievement',
    metric: 'spins',
    target: 25,
    rewardPoints: 5000,
    rewardFreeSpins: 5,
    iconAsset: '/assets/tomox/symbols/dice.svg',
  },
  {
    id: 'ach_streak_3',
    titleAr: 'إيقاع متواصل',
    descriptionAr: 'حقق 3 انتصارات متتالية بدون انقطاع.',
    kind: 'achievement',
    metric: 'streak',
    target: 3,
    rewardPoints: 6000,
    rewardFreeSpins: 4,
    iconAsset: '/assets/tomox/symbols/clover.svg',
  },
  {
    id: 'ach_big_win_2500',
    titleAr: 'انفجار النقاط',
    descriptionAr: 'احصل على فوز واحد بقيمة 2,500 نقطة أو أكثر.',
    kind: 'achievement',
    metric: 'big_win',
    target: 2500,
    rewardPoints: 7500,
    rewardFreeSpins: 5,
    iconAsset: '/assets/tomox/symbols/pizza.svg',
  },
  {
    id: 'ach_level_5',
    titleAr: 'عضو القاعة الملكية',
    descriptionAr: 'صل إلى المستوى 5 داخل TOMOX FRUIT JACKPOT.',
    kind: 'achievement',
    metric: 'level',
    target: 5,
    rewardPoints: 10000,
    rewardFreeSpins: 8,
    iconAsset: '/assets/tomox/symbols/fun.svg',
  },
];

const SEASON_BOTS: Array<{
  userId: string;
  displayName: string;
  seasonScore: number;
  coinHighlight: number;
  level: number;
  badgeTitle: string;
}> = [
  { userId: 'tomox_seed_1', displayName: 'سارة الملكة', seasonScore: 976330000, coinHighlight: 12109682, level: 99, badgeTitle: 'المركز الأول' },
  { userId: 'tomox_seed_2', displayName: 'ندى', seasonScore: 701789400, coinHighlight: 5189858, level: 84, badgeTitle: 'الوصيفة' },
  { userId: 'tomox_seed_3', displayName: 'بو فهد', seasonScore: 636336000, coinHighlight: 2883254, level: 78, badgeTitle: 'المركز الثالث' },
  { userId: 'tomox_seed_4', displayName: 'علي', seasonScore: 468936000, coinHighlight: 1441627, level: 65, badgeTitle: 'متصدر' },
  { userId: 'tomox_seed_5', displayName: 'أيمن', seasonScore: 439992000, coinHighlight: 1441627, level: 61, badgeTitle: 'متصدر' },
  { userId: 'tomox_seed_6', displayName: 'الأسطورة عمر', seasonScore: 402192000, coinHighlight: 720813, level: 55, badgeTitle: 'نجم' },
  { userId: 'tomox_seed_7', displayName: 'نور النجوم', seasonScore: 381942000, coinHighlight: 720813, level: 52, badgeTitle: 'نجم' },
  { userId: 'tomox_seed_8', displayName: 'رامي', seasonScore: 294500000, coinHighlight: 485200, level: 47, badgeTitle: 'متحدٍ' },
];

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialState(): PersistedState {
  return {
    jackpotPool: 9969470127,
    seasonEndAt: Date.now() + 1000 * 60 * 60 * 9 + 1000 * 60 * 18,
    players: {},
  };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadState(): PersistedState {
  try {
    ensureDataDir();
    if (!STATE_FILE.startsWith(DATA_DIR + path.sep)) {
      return createInitialState();
    }
    if (!fs.existsSync(STATE_FILE)) {
      return createInitialState();
    }
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed || typeof parsed !== 'object' || !parsed.players) {
      return createInitialState();
    }
    return {
      jackpotPool: Number.isFinite(parsed.jackpotPool) ? parsed.jackpotPool : 9969470127,
      seasonEndAt:
        Number.isFinite(parsed.seasonEndAt) && parsed.seasonEndAt > Date.now()
          ? parsed.seasonEndAt
          : Date.now() + 1000 * 60 * 60 * 9,
      players: parsed.players,
    };
  } catch {
    return createInitialState();
  }
}

let state: PersistedState = loadState();
let saveTimer: NodeJS.Timeout | null = null;

function persistStateNow(): void {
  try {
    ensureDataDir();
    if (!STATE_FILE.startsWith(DATA_DIR + path.sep)) return;
    const tmpFile = path.resolve(DATA_DIR, `tomox-state.${crypto.randomUUID()}.tmp`);
    if (!tmpFile.startsWith(DATA_DIR + path.sep)) return;
    fs.writeFileSync(tmpFile, JSON.stringify(state), 'utf8');
    fs.renameSync(tmpFile, STATE_FILE);
  } catch (err) {
    console.error('Failed to persist TOMOX state:', err);
  }
}

function scheduleSave(): void {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    persistStateNow();
  }, 250);
}

function sanitizeAvatarUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return null;
  if (trimmed.startsWith('/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeUserId(raw: unknown): string {
  if (typeof raw !== 'string') return `guest_${crypto.randomBytes(6).toString('hex')}`;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned.length >= 3 ? cleaned : `guest_${crypto.randomBytes(6).toString('hex')}`;
}

function sanitizeDisplayName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/[<>]/g, '').slice(0, 40);
  return cleaned.length > 0 ? cleaned : fallback;
}

function createPlayer(
  userId: string,
  displayName: string,
  avatarUrl: string | null,
  authMode: 'tomox-verified' | 'guest-preview',
): StoredPlayer {
  return {
    userId,
    displayName,
    avatarUrl,
    balance: DEFAULT_BALANCE,
    freeSpins: 3,
    totalXp: 120,
    seasonScore: 18450,
    totalSpins: 0,
    totalWinsCount: 0,
    biggestWin: 0,
    totalPointsEarned: 0,
    winStreak: 0,
    bestStreak: 0,
    dailyStreak: 1,
    pendingBonusChest: false,
    bonusChestSeed: [1000, 2500, 5000],
    authMode,
    lastRefillAt: null,
    lastPlayedAt: Date.now(),
    lastDailyResetKey: getTodayKey(),
    dailyStats: {
      spins: 0,
      wins: 0,
      bigWin: 0,
      fruitsMatched: 0,
      chestsOpened: 0,
    },
    achievementStats: {
      spins: 0,
      wins: 0,
      bigWin: 0,
      fruitsMatched: 0,
      bestStreak: 0,
      chestsOpened: 0,
    },
    challengeClaims: {},
    history: [],
  };
}

function ensureDailyReset(player: StoredPlayer): void {
  const today = getTodayKey();
  if (player.lastDailyResetKey !== today) {
    player.lastDailyResetKey = today;
    player.dailyStreak = Math.min(30, player.dailyStreak + 1);
    player.dailyStats = {
      spins: 0,
      wins: 0,
      bigWin: 0,
      fruitsMatched: 0,
      chestsOpened: 0,
    };
    for (const tpl of CHALLENGE_TEMPLATES) {
      if (tpl.kind === 'daily') {
        delete player.challengeClaims[tpl.id];
      }
    }
  }
}

function signSessionToken(payload: { userId: string; authMode: 'tomox-verified' | 'guest-preview' }): string {
  const data = Buffer.from(
    JSON.stringify({
      userId: payload.userId,
      authMode: payload.authMode,
      exp: Date.now() + 1000 * 60 * 60 * 24,
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string, secret: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [dataB64, sigB64] = parts;
  if (!dataB64 || !sigB64) return null;
  const expected = crypto.createHmac('sha256', secret).update(dataB64).digest('base64url');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(sigB64, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return null;
  if (!crypto.timingSafeEqual(expectedBuf, actualBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(dataB64, 'base64url').toString('utf8')) as Record<
      string,
      unknown
    >;
    if (typeof parsed.exp === 'number' && parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function buildChallenges(player: StoredPlayer): ChallengeItem[] {
  ensureDailyReset(player);
  const { level } = computeLevelProgress(player.totalXp);

  return CHALLENGE_TEMPLATES.map((tpl) => {
    const source = tpl.kind === 'daily' ? player.dailyStats : player.achievementStats;
    let progress = 0;
    if (tpl.metric === 'spins') progress = source.spins;
    else if (tpl.metric === 'wins') progress = source.wins;
    else if (tpl.metric === 'big_win') progress = source.bigWin;
    else if (tpl.metric === 'symbols_fruit') progress = source.fruitsMatched;
    else if (tpl.metric === 'chest') progress = source.chestsOpened;
    else if (tpl.metric === 'streak') progress = player.bestStreak;
    else if (tpl.metric === 'level') progress = level;

    const claimed = Boolean(player.challengeClaims[tpl.id]?.claimed);
    const completed = progress >= tpl.target;

    return {
      ...tpl,
      progress: Math.min(progress, tpl.target),
      completed,
      claimed,
    };
  });
}

function buildLeaderboard(currentUserId: string): LeaderboardEntry[] {
  const realPlayers = Object.values(state.players).map((p) => {
    const { level } = computeLevelProgress(p.totalXp);
    return {
      userId: p.userId,
      displayName: p.displayName,
      avatarUrl: p.avatarUrl,
      seasonScore: p.seasonScore,
      coinHighlight: p.biggestWin || p.balance,
      level,
      isCurrentUser: p.userId === currentUserId,
    };
  });

  const combined = [
    ...SEASON_BOTS.map((b) => ({
      ...b,
      avatarUrl: null as string | null,
      isCurrentUser: b.userId === currentUserId,
    })),
    ...realPlayers,
  ].sort((a, b) => b.seasonScore - a.seasonScore);

  return combined.slice(0, 50).map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

function serializeProfile(player: StoredPlayer): TomoxUserProfile {
  const { level, xpInLevel, xpToNextLevel } = computeLevelProgress(player.totalXp);
  const board = buildLeaderboard(player.userId);
  const myEntry = board.find((e) => e.userId === player.userId);
  const rank = myEntry ? myEntry.rank : board.length + 1;

  return {
    userId: player.userId,
    displayName: player.displayName,
    avatarUrl: player.avatarUrl,
    level,
    xp: xpInLevel,
    xpToNextLevel,
    balance: player.balance,
    freeSpins: player.freeSpins,
    seasonScore: player.seasonScore,
    totalSpins: player.totalSpins,
    totalWinsCount: player.totalWinsCount,
    biggestWin: player.biggestWin,
    totalPointsEarned: player.totalPointsEarned,
    winStreak: player.winStreak,
    bestStreak: player.bestStreak,
    dailyStreak: player.dailyStreak,
    pendingBonusChest: player.pendingBonusChest,
    authMode: player.authMode,
    lastRefillAt: player.lastRefillAt,
    lastPlayedAt: player.lastPlayedAt,
    rank,
  };
}

interface AuthedRequest extends Request {
  tomoxPlayer?: StoredPlayer;
}

function requireSession(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'جلسة TOMOX مطلوبة للمتابعة.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyToken(token, getSessionSecret());
  if (!payload || typeof payload.userId !== 'string') {
    res.status(401).json({ error: 'انتهت صلاحية الجلسة، يرجى إعادة الاتصال.' });
    return;
  }
  const player = state.players[payload.userId];
  if (!player) {
    res.status(401).json({ error: 'الملف غير موجود على الخادم.' });
    return;
  }
  ensureDailyReset(player);
  req.tomoxPlayer = player;
  next();
}

const FRUIT_IDS = new Set<SymbolId>(['strawberry', 'cherry', 'orange', 'banana']);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'tomox-fruit-jackpot' });
  });

  // Public integration contract documentation for TOMOX CHAT engineers
  app.get('/api/tomox/integration-spec', (_req, res) => {
    res.json({
      module: 'tomox-fruit-jackpot',
      version: '1.0.0',
      authScheme: 'HMAC-SHA256 signed hostToken -> Bearer session token',
      hostSecretConfigured: HAS_HOST_SECRET,
      endpoints: [
        { method: 'POST', path: '/api/tomox/session', summary: 'Verify TOMOX hostToken or open guest preview session' },
        { method: 'GET', path: '/api/tomox/profile', summary: 'Read authoritative player balance, level, XP, and stats' },
        { method: 'PATCH', path: '/api/tomox/profile', summary: 'Update displayName/avatarUrl (points are strictly read-only)' },
        { method: 'POST', path: '/api/tomox/spin', summary: 'Server-authoritative 5x3 round resolution using CSPRNG' },
        { method: 'POST', path: '/api/tomox/bonus-chest', summary: 'Resolve interactive Treasure Chest bonus pick' },
        { method: 'POST', path: '/api/tomox/challenges/claim', summary: 'Claim verified daily challenge or achievement reward' },
        { method: 'POST', path: '/api/tomox/refill', summary: 'Free virtual entertainment points refill (anti-gambling)' },
        { method: 'GET', path: '/api/tomox/history', summary: 'Read persisted spin & reward history' },
        { method: 'GET', path: '/api/tomox/leaderboard', summary: 'Read live seasonal Ranking Jackpot podium & standings' },
      ],
      webViewBridge: {
        inboundEvent: 'TOMOX_INIT_SESSION',
        payload: { hostToken: '<base64url.hmac_sha256>', userId: 'string', displayName: 'string', avatarUrl: 'https://...' },
        outboundEvents: ['TOMOX_GAME_READY', 'TOMOX_BALANCE_SYNC', 'TOMOX_CLOSE_REQUEST'],
      },
    });
  });

  // Session creation & verification endpoint
  app.post('/api/tomox/session', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const hostToken = typeof body.hostToken === 'string' ? body.hostToken.trim() : '';

    let userId: string;
    let displayName: string;
    let avatarUrl: string | null;
    let authMode: 'tomox-verified' | 'guest-preview';

    if (hostToken) {
      if (!HAS_HOST_SECRET) {
        res.status(503).json({
          error: 'مفتاح التحقق TOMOX_SESSION_SECRET غير مضبوط على الخادم بعد.',
        });
        return;
      }
      const verified = verifyToken(hostToken, getSessionSecret());
      if (!verified || typeof verified.userId !== 'string') {
        res.status(401).json({ error: 'فشل التحقق من رمز جلسة TOMOX.' });
        return;
      }
      userId = sanitizeUserId(verified.userId);
      displayName = sanitizeDisplayName(verified.displayName ?? body.displayName, 'لاعب TOMOX');
      avatarUrl = sanitizeAvatarUrl(verified.avatarUrl ?? body.avatarUrl);
      authMode = 'tomox-verified';
    } else {
      // Guest preview session (keeps points server-authoritative without requiring a separate login)
      const requestedId = typeof body.guestId === 'string' ? sanitizeUserId(body.guestId) : '';
      userId = requestedId || 'tomox_guest_player';
      displayName = sanitizeDisplayName(body.displayName, 'لاعب TOMOX');
      avatarUrl = sanitizeAvatarUrl(body.avatarUrl);
      authMode = 'guest-preview';
    }

    let player = state.players[userId];
    if (!player) {
      player = createPlayer(userId, displayName, avatarUrl, authMode);
      state.players[userId] = player;
    } else {
      player.authMode = authMode;
      if (authMode === 'tomox-verified') {
        player.displayName = displayName;
        player.avatarUrl = avatarUrl;
      }
      player.lastPlayedAt = Date.now();
    }
    ensureDailyReset(player);
    scheduleSave();

    const sessionToken = signSessionToken({ userId: player.userId, authMode });
    res.json({
      sessionToken,
      profile: serializeProfile(player),
      challenges: buildChallenges(player),
      jackpotPool: state.jackpotPool,
      seasonEndAt: state.seasonEndAt,
      history: player.history.slice(0, 40),
      leaderboard: buildLeaderboard(player.userId),
    });
  });

  app.get('/api/tomox/profile', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    res.json({
      profile: serializeProfile(player),
      challenges: buildChallenges(player),
      jackpotPool: state.jackpotPool,
      seasonEndAt: state.seasonEndAt,
    });
  });

  app.patch('/api/tomox/profile', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (body.displayName !== undefined) {
      player.displayName = sanitizeDisplayName(body.displayName, player.displayName);
    }
    if (body.avatarUrl !== undefined) {
      player.avatarUrl = sanitizeAvatarUrl(body.avatarUrl);
    }
    player.lastPlayedAt = Date.now();
    scheduleSave();
    res.json({
      profile: serializeProfile(player),
      leaderboard: buildLeaderboard(player.userId),
    });
  });

  // Server-authoritative Spin endpoint — clients can NEVER pass outcomes or points
  app.post('/api/tomox/spin', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    const body = (req.body ?? {}) as Record<string, unknown>;

    const rawLines = Number(body.lines ?? MAX_LINES);
    const lines = Math.max(1, Math.min(MAX_LINES, Number.isFinite(rawLines) ? Math.floor(rawLines) : MAX_LINES));

    const rawEnergy = Number(body.energyPerLine ?? STAKE_STEPS[1]);
    const validStake = STAKE_STEPS.find((s) => s === rawEnergy);
    if (!validStake) {
      res.status(400).json({ error: 'قيمة طاقة الخط غير صالحة.' });
      return;
    }

    const useFreeSpin = player.freeSpins > 0;
    const requiredCost = useFreeSpin ? 0 : lines * validStake;

    if (!useFreeSpin && player.balance < requiredCost) {
      res.status(402).json({
        code: 'INSUFFICIENT_POINTS',
        error: 'لا توجد نقاط ترفيهية كافية لهذه الجولة. يمكنك طلب إعادة تعبئة مجانية.',
        requiredCost,
        balance: player.balance,
      });
      return;
    }

    if (useFreeSpin) {
      player.freeSpins -= 1;
    } else {
      player.balance -= requiredCost;
      state.jackpotPool += Math.max(10, Math.round(requiredCost * 0.15));
    }

    const grid = generateGrid((max) => crypto.randomInt(max));
    const evaluation = evaluateSpin({
      grid,
      linesPlayed: lines,
      energyPerLine: validStake,
      jackpotPool: state.jackpotPool,
      isFreeSpin: useFreeSpin,
    });

    player.balance += evaluation.totalWin;
    player.freeSpins += evaluation.freeSpinsAwarded;
    player.totalSpins += 1;
    player.totalXp += evaluation.xpEarned;
    player.seasonScore += Math.round(evaluation.totalWin + evaluation.xpEarned * 2);
    player.totalPointsEarned += evaluation.totalWin;
    player.lastPlayedAt = Date.now();

    player.dailyStats.spins += 1;
    player.achievementStats.spins += 1;

    if (evaluation.totalWin > 0) {
      player.totalWinsCount += 1;
      player.winStreak += 1;
      player.bestStreak = Math.max(player.bestStreak, player.winStreak);
      player.achievementStats.bestStreak = player.bestStreak;
      player.dailyStats.wins += 1;
      player.achievementStats.wins += 1;
      player.biggestWin = Math.max(player.biggestWin, evaluation.totalWin);
      player.dailyStats.bigWin = Math.max(player.dailyStats.bigWin, evaluation.totalWin);
      player.achievementStats.bigWin = Math.max(player.achievementStats.bigWin, evaluation.totalWin);
    } else {
      player.winStreak = 0;
    }

    let fruitsMatched = 0;
    for (const line of evaluation.winningLines) {
      if (FRUIT_IDS.has(line.symbol)) {
        fruitsMatched += line.count;
      }
    }
    if (fruitsMatched > 0) {
      player.dailyStats.fruitsMatched += fruitsMatched;
      player.achievementStats.fruitsMatched += fruitsMatched;
    }

    if (evaluation.bonusTriggered) {
      player.pendingBonusChest = true;
      const tiers = [1200, 2800, 6500].map((base) => base + crypto.randomInt(800));
      // Shuffle 3 chest rewards on server
      for (let i = tiers.length - 1; i > 0; i -= 1) {
        const j = crypto.randomInt(i + 1);
        [tiers[i], tiers[j]] = [tiers[j], tiers[i]];
      }
      player.bonusChestSeed = tiers;
    }

    const topWinningLine = [...evaluation.winningLines].sort((a, b) => b.payout - a.payout)[0];

    const record: HistoryRecord = {
      id: `spin_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      timestamp: Date.now(),
      lines,
      energyPerLine: validStake,
      totalEnergy: evaluation.totalEnergy,
      totalWin: evaluation.totalWin,
      wasFreeSpin: useFreeSpin,
      freeSpinsAwarded: evaluation.freeSpinsAwarded,
      bonusTriggered: evaluation.bonusTriggered,
      funJackpotTriggered: evaluation.funJackpotTriggered,
      winningLineIds: evaluation.winningLines.map((w) => w.lineId),
      topSymbol: topWinningLine ? topWinningLine.symbol : null,
      netDelta: evaluation.totalWin - evaluation.totalEnergy,
    };

    player.history.unshift(record);
    if (player.history.length > 60) {
      player.history = player.history.slice(0, 60);
    }

    scheduleSave();

    res.json({
      evaluation,
      wasFreeSpin: useFreeSpin,
      historyRecord: record,
      profile: serializeProfile(player),
      challenges: buildChallenges(player),
      jackpotPool: state.jackpotPool,
      seasonEndAt: state.seasonEndAt,
    });
  });

  // Server-authoritative Treasure Chest bonus pick
  app.post('/api/tomox/bonus-chest', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    if (!player.pendingBonusChest) {
      res.status(409).json({ error: 'لا يوجد تحدي صندوق كنز نشط حاليًا.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawIdx = Number(body.chestIndex);
    if (!Number.isInteger(rawIdx) || rawIdx < 0 || rawIdx > 2) {
      res.status(400).json({ error: 'اختر صندوقًا صالحًا من 0 إلى 2.' });
      return;
    }

    const rewards = player.bonusChestSeed.length === 3 ? player.bonusChestSeed : [1500, 3000, 6000];
    const awarded = rewards[rawIdx];
    player.pendingBonusChest = false;
    player.balance += awarded;
    player.seasonScore += awarded * 2;
    player.totalPointsEarned += awarded;
    player.totalXp += 80;
    player.dailyStats.chestsOpened += 1;
    player.achievementStats.chestsOpened += 1;
    player.lastPlayedAt = Date.now();
    scheduleSave();

    res.json({
      pickedIndex: rawIdx,
      awardedPoints: awarded,
      allRewards: rewards,
      profile: serializeProfile(player),
      challenges: buildChallenges(player),
    });
  });

  // Claim completed Daily Challenge or Achievement
  app.post('/api/tomox/challenges/claim', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const challengeId = typeof body.challengeId === 'string' ? body.challengeId.trim() : '';
    const list = buildChallenges(player);
    const target = list.find((c) => c.id === challengeId);

    if (!target) {
      res.status(404).json({ error: 'المهمة غير موجودة.' });
      return;
    }
    if (!target.completed) {
      res.status(409).json({ error: 'لم تكتمل متطلبات هذه المهمة بعد.' });
      return;
    }
    if (target.claimed) {
      res.status(409).json({ error: 'تم استلام مكافأة هذه المهمة مسبقًا.' });
      return;
    }

    player.challengeClaims[target.id] = { progress: target.progress, claimed: true };
    player.balance += target.rewardPoints;
    player.freeSpins += target.rewardFreeSpins;
    player.seasonScore += target.rewardPoints;
    player.totalPointsEarned += target.rewardPoints;
    player.totalXp += 50;
    player.lastPlayedAt = Date.now();
    scheduleSave();

    res.json({
      claimedId: target.id,
      rewardPoints: target.rewardPoints,
      rewardFreeSpins: target.rewardFreeSpins,
      profile: serializeProfile(player),
      challenges: buildChallenges(player),
    });
  });

  // Free entertainment virtual-point refill (strictly non-monetary)
  app.post('/api/tomox/refill', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    const now = Date.now();
    const canRefillForLowBalance = player.balance < REFILL_THRESHOLD;
    const cooldownPassed =
      player.lastRefillAt === null || now - player.lastRefillAt >= DAILY_REFILL_COOLDOWN_MS;

    if (!canRefillForLowBalance && !cooldownPassed) {
      const remainingMin = Math.ceil(
        (DAILY_REFILL_COOLDOWN_MS - (now - (player.lastRefillAt ?? now))) / 60000,
      );
      res.status(429).json({
        error: `رصيدك الحالي ممتاز! التعبئة المجانية التالية متاحة بعد ${remainingMin} دقيقة أو عند انخفاض الرصيد عن ${REFILL_THRESHOLD}.`,
      });
      return;
    }

    player.balance += REFILL_AMOUNT;
    player.freeSpins += 2;
    player.lastRefillAt = now;
    player.lastPlayedAt = now;
    scheduleSave();

    res.json({
      addedPoints: REFILL_AMOUNT,
      addedFreeSpins: 2,
      profile: serializeProfile(player),
    });
  });

  app.get('/api/tomox/history', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    res.json({ history: player.history });
  });

  app.get('/api/tomox/leaderboard', requireSession, (req: AuthedRequest, res) => {
    const player = req.tomoxPlayer!;
    res.json({
      leaderboard: buildLeaderboard(player.userId),
      jackpotPool: state.jackpotPool,
      seasonEndAt: state.seasonEndAt,
      currentPlayerRank: serializeProfile(player).rank,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TOMOX FRUIT JACKPOT server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot failed:', err);
  process.exit(1);
});

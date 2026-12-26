export type SymbolId =
  | 'strawberry'
  | 'cherry'
  | 'orange'
  | 'banana'
  | 'pizza'
  | 'burger'
  | 'fries'
  | 'soda'
  | 'dice'
  | 'clover'
  | 'chest'
  | 'fun';

export type RegularSymbolId =
  | 'strawberry'
  | 'cherry'
  | 'orange'
  | 'banana'
  | 'pizza'
  | 'burger'
  | 'fries'
  | 'soda';

export interface SymbolMeta {
  id: SymbolId;
  nameAr: string;
  nameEn: string;
  assetPath: string;
  category: 'fruit' | 'snack' | 'special';
  descriptionAr: string;
  weight: number;
  multipliers: Partial<Record<2 | 3 | 4 | 5, number>>;
  accentColor: string;
}

export const TOMOX_LOGO_PATH = '/assets/aistudio/file_0000000010fc9210bb3a46dd511e56bf_44f948eb.png';

export const GRID_COLS = 5;
export const GRID_ROWS = 3;
export const MAX_LINES = 9;
export const STAKE_STEPS = [50, 100, 200, 300, 600, 1000, 5000, 24000, 120000] as const;
export const DEFAULT_STAKE = 600;
export const DEFAULT_BALANCE = 12500;
export const REFILL_AMOUNT = 5000;
export const REFILL_THRESHOLD = 1000;

export const SYMBOL_LIST: SymbolMeta[] = [
  {
    id: 'strawberry',
    nameAr: 'فراولة',
    nameEn: 'Strawberry',
    assetPath: '/assets/tomox/cropped/strawberry.png',
    category: 'fruit',
    descriptionAr: 'رمز الفاكهة الملكي الأكثر طلبًا، يمنح نقاطًا بداية من تطابق رمزين على نفس الخط.',
    weight: 16,
    multipliers: { 2: 3, 3: 20, 4: 30, 5: 40 },
    accentColor: '#ff4769',
  },
  {
    id: 'cherry',
    nameAr: 'كرز',
    nameEn: 'Cherry',
    assetPath: '/assets/tomox/cropped/cherry.png',
    category: 'fruit',
    descriptionAr: 'كرز مزدوج لامع يمنح مكافآت متوازنة عند ظهور رمزين أو أكثر.',
    weight: 17,
    multipliers: { 2: 2, 3: 15, 4: 20, 5: 30 },
    accentColor: '#e11d48',
  },
  {
    id: 'orange',
    nameAr: 'ليمون',
    nameEn: 'Lemon',
    assetPath: '/assets/tomox/cropped/lemon.png',
    category: 'fruit',
    descriptionAr: 'ليمون ذهبي سريع التطابق لبناء سلاسل انتصارات متتالية.',
    weight: 19,
    multipliers: { 2: 2, 3: 10, 4: 15, 5: 20 },
    accentColor: '#f59e0b',
  },
  {
    id: 'banana',
    nameAr: 'موز',
    nameEn: 'Banana',
    assetPath: '/assets/tomox/cropped/banana.png',
    category: 'fruit',
    descriptionAr: 'رمز شائع مثالي لإكمال مهام التحديات اليومية ومضاعفة النقاط.',
    weight: 21,
    multipliers: { 2: 1, 3: 5, 4: 8, 5: 10 },
    accentColor: '#eab308',
  },
  {
    id: 'pizza',
    nameAr: 'بيتزا',
    nameEn: 'Pizza',
    assetPath: '/assets/tomox/cropped/pizza.png',
    category: 'snack',
    descriptionAr: 'أعلى الرموز العادية قيمة! خمسة رموز على خط واحد تمنح ×300.',
    weight: 7,
    multipliers: { 3: 50, 4: 100, 5: 300 },
    accentColor: '#f97316',
  },
  {
    id: 'burger',
    nameAr: 'برجر',
    nameEn: 'Burger',
    assetPath: '/assets/tomox/cropped/burger.png',
    category: 'snack',
    descriptionAr: 'رمز نادر ذو عائد ترفيهي كبير يصل إلى ×200 عند اكتمال الصف.',
    weight: 8,
    multipliers: { 3: 40, 4: 80, 5: 200 },
    accentColor: '#d97706',
  },
  {
    id: 'fries',
    nameAr: 'بطاطس',
    nameEn: 'Fries',
    assetPath: '/assets/tomox/cropped/fries.png',
    category: 'snack',
    descriptionAr: 'رمز كلاسيكي يمنح ×150 عند تطابق 5 رموز متتالية من اليسار.',
    weight: 10,
    multipliers: { 3: 30, 4: 60, 5: 150 },
    accentColor: '#fbbf24',
  },
  {
    id: 'soda',
    nameAr: 'مشروب',
    nameEn: 'Soda',
    assetPath: '/assets/tomox/cropped/soda.png',
    category: 'snack',
    descriptionAr: 'رمز منعش يكمل مجموعة الوجبات الملكية ويصل إلى ×60.',
    weight: 12,
    multipliers: { 3: 25, 4: 40, 5: 60 },
    accentColor: '#ef4444',
  },
  {
    id: 'dice',
    nameAr: 'نرد الحظ الذهبي',
    nameEn: 'Wild Dice',
    assetPath: '/assets/tomox/cropped/dice.png',
    category: 'special',
    descriptionAr: 'يحل محل أي رمز عادي (عدا الرموز الخاصة) لإكمال الخطوط الفائزة، كما يضاعف حتى ×1000.',
    weight: 4,
    multipliers: { 3: 100, 4: 500, 5: 1000 },
    accentColor: '#facc15',
  },
  {
    id: 'clover',
    nameAr: 'ورقة البرسيم',
    nameEn: 'Clover Free Spins',
    assetPath: '/assets/tomox/cropped/clover.png',
    category: 'special',
    descriptionAr: 'ظهور 3 أو 4 أو 5 أوراق برسيم في أي مكان يمنحك 5 أو 10 أو 20 دورة مجانية فورًا.',
    weight: 3,
    multipliers: {},
    accentColor: '#22c55e',
  },
  {
    id: 'chest',
    nameAr: 'صندوق الكنز',
    nameEn: 'Treasure Bonus',
    assetPath: '/assets/tomox/cropped/chest.png',
    category: 'special',
    descriptionAr: 'ظهور 3 صناديق أو أكثر يفتح تحدي الكنز التفاعلي لاختيار أحد الصناديق الذهبية.',
    weight: 3,
    multipliers: {},
    accentColor: '#a855f7',
  },
  {
    id: 'fun',
    nameAr: 'شعار TOMOX',
    nameEn: 'TOMOX Jackpot',
    assetPath: TOMOX_LOGO_PATH,
    category: 'special',
    descriptionAr: '5 رموز TOMOX متتالية على خط فائز تمنحك جائزة الحوض الترفيهي الكبرى بنسبة خاصة.',
    weight: 2,
    multipliers: { 5: 500 },
    accentColor: '#ffd02b',
  },
];

export const SYMBOL_MAP: Record<SymbolId, SymbolMeta> = SYMBOL_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SymbolId, SymbolMeta>,
);

export const SPECIAL_SYMBOL_IDS = new Set<SymbolId>(['clover', 'chest', 'fun']);

export const PAYLINE_COLORS = [
  '#ffd02b',
  '#ff4d94',
  '#38bdf8',
  '#4ade80',
  '#f97316',
  '#c084fc',
  '#f43f5e',
  '#2dd4bf',
  '#fde047',
] as const;

export interface PaylineDefinition {
  id: number;
  labelAr: string;
  rows: [number, number, number, number, number];
  color: string;
}

export const PAYLINES: PaylineDefinition[] = [
  { id: 1, labelAr: 'الصف 1', rows: [1, 1, 1, 1, 1], color: PAYLINE_COLORS[0] },
  { id: 2, labelAr: 'الصف 2', rows: [0, 0, 0, 0, 0], color: PAYLINE_COLORS[1] },
  { id: 3, labelAr: 'الصف 3', rows: [2, 2, 2, 2, 2], color: PAYLINE_COLORS[2] },
  { id: 4, labelAr: 'الصف 4', rows: [0, 1, 2, 1, 0], color: PAYLINE_COLORS[3] },
  { id: 5, labelAr: 'الصف 5', rows: [2, 1, 0, 1, 2], color: PAYLINE_COLORS[4] },
  { id: 6, labelAr: 'الصف 6', rows: [0, 0, 1, 0, 0], color: PAYLINE_COLORS[5] },
  { id: 7, labelAr: 'الصف 7', rows: [2, 2, 1, 2, 2], color: PAYLINE_COLORS[6] },
  { id: 8, labelAr: 'الصف 8', rows: [1, 2, 2, 2, 1], color: PAYLINE_COLORS[7] },
  { id: 9, labelAr: 'الصف 9', rows: [1, 0, 0, 0, 1], color: PAYLINE_COLORS[8] },
];

export const INITIAL_DEMO_GRID: SymbolId[][] = [
  ['fun', 'chest', 'banana', 'cherry', 'fries'],
  ['strawberry', 'banana', 'cherry', 'cherry', 'banana'],
  ['chest', 'fries', 'cherry', 'burger', 'strawberry'],
];

export interface WinningLineResult {
  lineId: number;
  symbol: SymbolId;
  count: 2 | 3 | 4 | 5;
  multiplier: number;
  payout: number;
  cells: Array<{ col: number; row: number }>;
  color: string;
}

export interface SpinEvaluation {
  grid: SymbolId[][];
  linesPlayed: number;
  energyPerLine: number;
  totalEnergy: number;
  winningLines: WinningLineResult[];
  cloverCount: number;
  freeSpinsAwarded: number;
  chestCount: number;
  bonusTriggered: boolean;
  funJackpotTriggered: boolean;
  funJackpotBonus: number;
  lineWinTotal: number;
  totalWin: number;
  xpEarned: number;
}

export type PageId =
  | 'home'
  | 'howto'
  | 'rules'
  | 'symbols'
  | 'history'
  | 'leaderboard'
  | 'rewards'
  | 'profile';

export interface TomoxUserProfile {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  level: number;
  xp: number;
  xpToNextLevel: number;
  balance: number;
  freeSpins: number;
  seasonScore: number;
  totalSpins: number;
  totalWinsCount: number;
  biggestWin: number;
  totalPointsEarned: number;
  winStreak: number;
  bestStreak: number;
  dailyStreak: number;
  pendingBonusChest: boolean;
  authMode: 'tomox-verified' | 'guest-preview';
  lastRefillAt: number | null;
  lastPlayedAt: number;
  rank: number;
}

export interface HistoryRecord {
  id: string;
  timestamp: number;
  lines: number;
  energyPerLine: number;
  totalEnergy: number;
  totalWin: number;
  wasFreeSpin: boolean;
  freeSpinsAwarded: number;
  bonusTriggered: boolean;
  funJackpotTriggered: boolean;
  winningLineIds: number[];
  topSymbol: SymbolId | null;
  netDelta: number;
}

export interface ChallengeItem {
  id: string;
  titleAr: string;
  descriptionAr: string;
  kind: 'daily' | 'achievement';
  metric: 'spins' | 'wins' | 'big_win' | 'symbols_fruit' | 'streak' | 'level' | 'chest';
  target: number;
  progress: number;
  rewardPoints: number;
  rewardFreeSpins: number;
  completed: boolean;
  claimed: boolean;
  iconAsset: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  seasonScore: number;
  coinHighlight: number;
  level: number;
  isCurrentUser: boolean;
  badgeTitle?: string;
}

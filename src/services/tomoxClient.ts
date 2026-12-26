import type {
  ChallengeItem,
  HistoryRecord,
  LeaderboardEntry,
  SpinEvaluation,
  TomoxUserProfile,
} from '../game/constants';

export interface TomoxSessionPayload {
  hostToken?: string;
  guestId?: string;
  displayName?: string;
  avatarUrl?: string;
}

export interface TomoxSessionResponse {
  sessionToken: string;
  profile: TomoxUserProfile;
  challenges: ChallengeItem[];
  jackpotPool: number;
  seasonEndAt: number;
  history: HistoryRecord[];
  leaderboard: LeaderboardEntry[];
}

export interface TomoxSpinResponse {
  evaluation: SpinEvaluation;
  wasFreeSpin: boolean;
  historyRecord: HistoryRecord;
  profile: TomoxUserProfile;
  challenges: ChallengeItem[];
  jackpotPool: number;
  seasonEndAt: number;
}

export interface TomoxBonusResponse {
  pickedIndex: number;
  awardedPoints: number;
  allRewards: number[];
  profile: TomoxUserProfile;
  challenges: ChallengeItem[];
}

export interface TomoxIntegrationSpec {
  module: string;
  version: string;
  authScheme: string;
  hostSecretConfigured: boolean;
  endpoints: Array<{ method: string; path: string; summary: string }>;
  webViewBridge: {
    inboundEvent: string;
    payload: Record<string, string>;
    outboundEvents: string[];
  };
}

export class TomoxApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Held strictly in JS memory (never written to localStorage for safer session boundaries)
let activeBearerToken: string | null = null;

export function setSessionToken(token: string | null): void {
  activeBearerToken = token;
}

export function getSessionToken(): string | null {
  return activeBearerToken;
}

function emitToTomoxHost(eventName: string, detail: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  try {
    const message = { source: 'tomox-fruit-jackpot', type: eventName, payload: detail };
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(message, '*');
    }
    const win = window as unknown as {
      TomoxNativeBridge?: { postMessage?: (msg: string) => void };
      webkit?: { messageHandlers?: { tomox?: { postMessage?: (msg: unknown) => void } } };
    };
    win.TomoxNativeBridge?.postMessage?.(JSON.stringify(message));
    win.webkit?.messageHandlers?.tomox?.postMessage?.(message);
  } catch {
    // Non-blocking when running standalone
  }
}

export const notifyTomoxReady = () => emitToTomoxHost('TOMOX_GAME_READY');
export const notifyTomoxBalanceSync = (balance: number, level: number) =>
  emitToTomoxHost('TOMOX_BALANCE_SYNC', { balance, level });
export const requestTomoxClose = () => emitToTomoxHost('TOMOX_CLOSE_REQUEST');

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };
  if (activeBearerToken) {
    headers.Authorization = `Bearer ${activeBearerToken}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new TomoxApiError(
      typeof data.error === 'string' ? data.error : 'تعذر الاتصال بخادم اللعبة.',
      res.status,
      typeof data.code === 'string' ? data.code : undefined,
    );
  }
  return data as T;
}

export async function initTomoxSession(
  payload: TomoxSessionPayload = {},
): Promise<TomoxSessionResponse> {
  const data = await requestJson<TomoxSessionResponse>('/api/tomox/session', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setSessionToken(data.sessionToken);
  notifyTomoxReady();
  notifyTomoxBalanceSync(data.profile.balance, data.profile.level);
  return data;
}

export async function executeServerSpin(
  lines: number,
  energyPerLine: number,
): Promise<TomoxSpinResponse> {
  const data = await requestJson<TomoxSpinResponse>('/api/tomox/spin', {
    method: 'POST',
    body: JSON.stringify({ lines, energyPerLine }),
  });
  notifyTomoxBalanceSync(data.profile.balance, data.profile.level);
  return data;
}

export async function openBonusChest(chestIndex: number): Promise<TomoxBonusResponse> {
  const data = await requestJson<TomoxBonusResponse>('/api/tomox/bonus-chest', {
    method: 'POST',
    body: JSON.stringify({ chestIndex }),
  });
  notifyTomoxBalanceSync(data.profile.balance, data.profile.level);
  return data;
}

export async function claimChallengeReward(challengeId: string): Promise<{
  claimedId: string;
  rewardPoints: number;
  rewardFreeSpins: number;
  profile: TomoxUserProfile;
  challenges: ChallengeItem[];
}> {
  const data = await requestJson<{
    claimedId: string;
    rewardPoints: number;
    rewardFreeSpins: number;
    profile: TomoxUserProfile;
    challenges: ChallengeItem[];
  }>('/api/tomox/challenges/claim', {
    method: 'POST',
    body: JSON.stringify({ challengeId }),
  });
  notifyTomoxBalanceSync(data.profile.balance, data.profile.level);
  return data;
}

export async function requestFreeRefill(): Promise<{
  addedPoints: number;
  addedFreeSpins: number;
  profile: TomoxUserProfile;
}> {
  const data = await requestJson<{
    addedPoints: number;
    addedFreeSpins: number;
    profile: TomoxUserProfile;
  }>('/api/tomox/refill', {
    method: 'POST',
  });
  notifyTomoxBalanceSync(data.profile.balance, data.profile.level);
  return data;
}

export async function fetchLeaderboard(): Promise<{
  leaderboard: LeaderboardEntry[];
  jackpotPool: number;
  seasonEndAt: number;
  currentPlayerRank: number;
}> {
  return requestJson('/api/tomox/leaderboard');
}

export async function updateTomoxProfileDisplay(payload: {
  displayName: string;
  avatarUrl?: string;
}): Promise<{ profile: TomoxUserProfile; leaderboard: LeaderboardEntry[] }> {
  return requestJson('/api/tomox/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchIntegrationSpec(): Promise<TomoxIntegrationSpec> {
  return requestJson('/api/tomox/integration-spec');
}

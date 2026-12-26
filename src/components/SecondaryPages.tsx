import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  Trophy,
  Gift,
  Coins,
  TrendingUp,
} from 'lucide-react';
import {
  SYMBOL_LIST,
  SYMBOL_MAP,
  type ChallengeItem,
  type HistoryRecord,
  type TomoxUserProfile,
} from '../game/constants';
import { formatNumber } from '../game/engine';
import { fetchIntegrationSpec, type TomoxIntegrationSpec } from '../services/tomoxClient';
import { PlayerAvatar } from './PlayerAvatar';
import { SymbolIcon } from './SymbolIcon';

function PageShell({
  title,
  subtitle,
  onBack,
  children,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-[780px] mx-auto pb-24 lg:pb-10 pt-3 px-3 sm:px-4">
      <div className="rounded-[28px] royal-surface-card p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-white/15">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة إلى اللعبة"
            className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center text-white shrink-0"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="text-center min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#ffe26a] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-[#e9d5ff]/85 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <div className="w-10 shrink-0" />
        </div>
        {children}
      </div>
    </div>
  );
}

/* 2. صفحة شرح اللعبة */
export function HowToPlayPage({
  onBack,
  onStartPlaying,
}: {
  onBack: () => void;
  onStartPlaying: () => void;
}) {
  const steps = [
    {
      num: '1',
      title: 'اختر عدد الخطوط وطاقة الجولة',
      text: 'اضغط على مربع الخطوط لتفعيل من 1 إلى 9 خطوط تحدٍ، واستخدم أزرار (+) و(-) لضبط طاقة كل خط من نقاطك الترفيهية.',
    },
    {
      num: '2',
      title: 'ابدأ الدوران أو التشغيل التلقائي',
      text: 'اضغط على زر «قم بالدوران» لبدء جولة جديدة تُحسب نتائجها على خادم TOMOX، أو فعّل «أتوماتيكيا» لسلسلة جولات متواصلة.',
    },
    {
      num: '3',
      title: 'فعّل الرموز الخاصة والتحديات',
      text: 'اجمع 3 أوراق برسيم لدورات مجانية، و3 صناديق كنز لفتح التحدي التفاعلي، واستفد من نرد الحظ الذهبي لإكمال الخطوط.',
    },
    {
      num: '4',
      title: 'أنجز المهام اليومية وارتقِ في الترتيب',
      text: 'كل جولة تمنحك نقاط خبرة XP وتقدمًا في التحديات اليومية والإنجازات لتتصدر منصة Ranking Jackpot داخل TOMOX CHAT.',
    },
  ];

  return (
    <PageShell
      title="شرح اللعبة"
      subtitle="دليل سريع للانطلاق في تحديات TOMOX FRUIT JACKPOT"
      onBack={onBack}
    >
      <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-center mb-6">
        <div className="md:col-span-2 flex justify-center">
          <img
            src="/src/assets/images/tomox_fruit_hero_1798211109008.jpg"
            alt="رموز الفواكه الملكية"
            referrerPolicy="no-referrer"
            className="w-48 h-48 rounded-3xl object-cover ring-2 ring-[#ffd02b]/65 shadow-xl"
          />
        </div>
        <div className="md:col-span-3 space-y-3 text-sm text-[#f3e8ff] leading-relaxed">
          <h2 className="font-display text-lg font-extrabold text-white">
            تجربة ترفيهية ملكية بالكامل
          </h2>
          <p>
            تم تصميم لعبة <strong className="text-[#ffe26a]">TOMOX FRUIT JACKPOT</strong> لتكون وحدة ترفيهية متكاملة داخل تطبيق <strong className="text-white">TOMOX CHAT</strong> تعتمد على التحديات والإنجازات وجمع النقاط الافتراضية.
          </p>
          <div className="rounded-2xl bg-[#1e084a]/80 ring-1 ring-[#86efac]/35 p-3.5 flex items-start gap-2.5 text-xs text-[#dcfce7]">
            <ShieldCheck className="w-5 h-5 text-[#4ade80] shrink-0 mt-0.5" />
            <span>
              لا توجد أي مراهنات مالية أو شراء فرص عشوائية أو سحب أموال. عند انخفاض النقاط يمكنك طلب تعبئة مجانية فورًا.
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {steps.map((s) => (
          <div key={s.num} className="rounded-2xl bg-[#27095e]/80 ring-1 ring-white/15 p-4">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-7 h-7 rounded-full bg-[#ffd02b] text-[#3d1c00] font-mono-num text-sm font-extrabold flex items-center justify-center shrink-0">
                {s.num}
              </span>
              <h3 className="font-bold text-sm text-white">{s.title}</h3>
            </div>
            <p className="text-xs text-[#e9d5ff]/90 leading-relaxed">{s.text}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onStartPlaying}
        className="royal-btn-spin w-full h-12 rounded-full font-display text-base font-extrabold text-white"
      >
        ابدأ اللعب الآن
      </button>
    </PageShell>
  );
}

/* 4. صفحة رموز الفواكه وقيمها */
export function SymbolsPage({ onBack }: { onBack: () => void }) {
  const [filter, setFilter] = useState<'all' | 'fruit' | 'snack' | 'special'>('all');
  const filtered = filter === 'all' ? SYMBOL_LIST : SYMBOL_LIST.filter((s) => s.category === filter);

  const tabs: Array<{ id: typeof filter; label: string }> = [
    { id: 'all', label: 'الكل' },
    { id: 'fruit', label: 'الفواكه' },
    { id: 'snack', label: 'المقرمشات' },
    { id: 'special', label: 'الرموز الخاصة' },
  ];

  return (
    <PageShell
      title="رموز الفواكه وقيمها"
      subtitle="مكتبة الأصول الرسومية الأصلية بصيغة SVG عالية الدقة"
      onBack={onBack}
    >
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-[#20064f] ring-1 ring-white/15 mb-5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`flex-1 min-w-[78px] h-9 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              filter === t.id
                ? 'bg-[#7c3aed] text-white shadow'
                : 'text-[#e9d5ff]/80 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((sym) => (
          <div
            key={sym.id}
            className="rounded-2xl bg-[#26095c]/85 ring-1 ring-white/15 p-4 flex flex-col gap-2.5"
          >
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl royal-tile p-1.5 shrink-0">
                <SymbolIcon symbolId={sym.id} />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-white truncate">{sym.nameAr}</h3>
                <p className="text-[11px] text-[#c084fc] font-semibold">
                  {sym.category === 'fruit'
                    ? 'فاكهة ملكية'
                    : sym.category === 'snack'
                      ? 'وجبة كلاسيكية'
                      : 'رمز خاص'}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#e9d5ff]/90 leading-relaxed flex-1">
              {sym.descriptionAr}
            </p>

            {Object.keys(sym.multipliers).length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-white/10">
                {([2, 3, 4, 5] as const).map((cnt) => {
                  const val = sym.multipliers[cnt];
                  if (!val) return null;
                  return (
                    <div
                      key={cnt}
                      className="flex items-center justify-between text-[11px] font-mono-num bg-[#1a0540]/70 rounded-lg px-2 py-1"
                    >
                      <span className="text-[#d8b4fe]">{cnt}x</span>
                      <span className="font-bold text-[#ffe26a]">×{val}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </PageShell>
  );
}

/* 5. صفحة سجل النتائج */
export function HistoryPage({
  history,
  onBack,
  onStartPlaying,
}: {
  history: HistoryRecord[];
  onBack: () => void;
  onStartPlaying: () => void;
}) {
  const [filter, setFilter] = useState<'all' | 'wins' | 'special'>('all');
  const filtered = history.filter((item) => {
    if (filter === 'wins') return item.totalWin > 0;
    if (filter === 'special')
      return item.wasFreeSpin || item.freeSpinsAwarded > 0 || item.bonusTriggered || item.funJackpotTriggered;
    return true;
  });

  const totalWonSum = history.reduce((sum, h) => sum + h.totalWin, 0);
  const winCount = history.filter((h) => h.totalWin > 0).length;

  return (
    <PageShell
      title="سجل النتائج"
      subtitle="نتائج جولاتك المحفوظة والموثّقة على الخادم"
      onBack={onBack}
    >
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="rounded-2xl bg-[#240859]/80 ring-1 ring-white/15 p-3 text-center">
          <div className="text-[11px] text-[#d8b4fe]">إجمالي الجولات</div>
          <div className="font-mono-num text-lg font-bold text-white mt-0.5">{history.length}</div>
        </div>
        <div className="rounded-2xl bg-[#240859]/80 ring-1 ring-white/15 p-3 text-center">
          <div className="text-[11px] text-[#d8b4fe]">الجولات الفائزة</div>
          <div className="font-mono-num text-lg font-bold text-[#4ade80] mt-0.5">{winCount}</div>
        </div>
        <div className="rounded-2xl bg-[#240859]/80 ring-1 ring-white/15 p-3 text-center">
          <div className="text-[11px] text-[#d8b4fe]">مجموع الفوز</div>
          <div className="font-mono-num text-lg font-bold text-[#ffe26a] mt-0.5">
            {formatNumber(totalWonSum)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#20064f] ring-1 ring-white/15 mb-4">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`h-9 rounded-xl text-xs font-bold ${filter === 'all' ? 'bg-[#7c3aed] text-white' : 'text-[#e9d5ff]/80'}`}
        >
          الكل
        </button>
        <button
          type="button"
          onClick={() => setFilter('wins')}
          className={`h-9 rounded-xl text-xs font-bold ${filter === 'wins' ? 'bg-[#7c3aed] text-white' : 'text-[#e9d5ff]/80'}`}
        >
          الانتصارات
        </button>
        <button
          type="button"
          onClick={() => setFilter('special')}
          className={`h-9 rounded-xl text-xs font-bold ${filter === 'special' ? 'bg-[#7c3aed] text-white' : 'text-[#e9d5ff]/80'}`}
        >
          الخاصة
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#20064f]/60 ring-1 ring-white/10 p-8 text-center">
          <p className="text-sm text-[#e9d5ff] mb-4">لا توجد نتائج مطابقة لهذا التصنيف بعد.</p>
          <button
            type="button"
            onClick={onStartPlaying}
            className="royal-btn-gold h-10 px-6 rounded-full text-[#4a1d00] font-extrabold text-sm"
          >
            ابدأ جولة الآن
          </button>
        </div>
      ) : (
        <div className="space-y-2 max-h-[480px] overflow-y-auto pl-1">
          {filtered.map((item) => {
            const timeStr = new Date(item.timestamp).toLocaleTimeString('ar-EG', {
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#25095a]/85 ring-1 ring-white/12 p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl royal-tile p-1 shrink-0">
                    {item.topSymbol ? (
                      <SymbolIcon symbolId={item.topSymbol} />
                    ) : (
                      <img src="/assets/tomox/ui/coin.svg" alt="" className="w-full h-full object-contain opacity-65" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {item.totalWin > 0
                        ? `فوز · ${item.topSymbol ? SYMBOL_MAP[item.topSymbol].nameAr : 'مكافأة'}`
                        : 'جولة تحدٍ'}
                      {item.bonusTriggered ? ' · صندوق كنز' : ''}
                      {item.freeSpinsAwarded > 0 ? ` · +${item.freeSpinsAwarded} مجانية` : ''}
                    </div>
                    <div className="text-[11px] text-[#d8b4fe]">
                      <span className="font-mono-num">{timeStr}</span> · <span className="font-mono-num">{item.lines}</span> خطوط ·{' '}
                      {item.wasFreeSpin ? 'مجاني' : (
                        <>طاقة <span className="font-mono-num">{formatNumber(item.totalEnergy)}</span></>
                      )}
                    </div>
                  </div>
                </div>
                <div
                  className={`font-mono-num text-sm font-extrabold shrink-0 ${
                    item.totalWin > 0 ? 'text-[#ffe26a]' : 'text-[#c4b5fd]'
                  }`}
                >
                  {item.totalWin > 0 ? `+${formatNumber(item.totalWin)}` : '0'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}

/* 7. صفحة الجوائز والإنجازات */
export function RewardsPage({
  challenges,
  onClaim,
  claimingId,
  onRefill,
  refillBusy,
  onBack,
}: {
  challenges: ChallengeItem[];
  onClaim: (id: string) => void;
  claimingId: string | null;
  onRefill: () => void;
  refillBusy: boolean;
  onBack: () => void;
}) {
  const daily = challenges.filter((c) => c.kind === 'daily');
  const achievements = challenges.filter((c) => c.kind === 'achievement');

  const renderItem = (c: ChallengeItem) => {
    const pct = Math.min(100, Math.round((c.progress / Math.max(1, c.target)) * 100));
    return (
      <div
        key={c.id}
        className={`rounded-2xl p-3.5 flex items-center gap-3 ${
          c.claimed
            ? 'bg-[#1c0742]/75 ring-1 ring-[#4ade80]/30 opacity-85'
            : c.completed
              ? 'bg-[#4c1d95]/80 ring-2 ring-[#ffd02b]'
              : 'bg-[#26095c]/85 ring-1 ring-white/15'
        }`}
      >
        <div className="w-12 h-12 rounded-xl royal-tile p-1 shrink-0">
          <img src={c.iconAsset} alt={c.titleAr} className="w-full h-full object-contain" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-sm text-white truncate">{c.titleAr}</h3>
            <span className="font-mono-num text-[11px] font-bold text-[#ffe26a] shrink-0">
              {formatNumber(c.progress)}/{formatNumber(c.target)}
            </span>
          </div>
          <p className="text-[11px] text-[#e9d5ff]/85 mt-0.5 leading-snug">{c.descriptionAr}</p>
          <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden mt-2">
            <div
              className="h-full bg-gradient-to-l from-[#ffe066] to-[#a855f7] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-[11px] text-[#fde047] font-semibold mt-1.5">
            المكافأة: {formatNumber(c.rewardPoints)} نقطة
            {c.rewardFreeSpins > 0 ? ` · ${c.rewardFreeSpins} دورات مجانية` : ''}
          </div>
        </div>
        <div className="shrink-0">
          {c.claimed ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4ade80]">
              <CheckCircle2 className="w-4 h-4" /> مستلم
            </span>
          ) : c.completed ? (
            <button
              type="button"
              disabled={claimingId === c.id}
              onClick={() => onClaim(c.id)}
              className="royal-btn-gold h-9 px-3.5 rounded-full text-[#4a1d00] text-xs font-extrabold disabled:opacity-60"
            >
              {claimingId === c.id ? '...' : 'استلام'}
            </button>
          ) : (
            <span className="text-[11px] text-[#d8b4fe] font-semibold">قيد التنفيذ</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <PageShell
      title="الجوائز والإنجازات"
      subtitle="مكافآت يومية وإنجازات موثّقة بدون أي مدفوعات"
      onBack={onBack}
    >
      {/* Free Refill Banner with Treasure Chest Artwork */}
      <div className="rounded-2xl bg-gradient-to-l from-[#5c20c7] to-[#2e0c70] ring-1.5 ring-[#ffd02b]/55 p-4 mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/src/assets/images/golden_treasure_chest_1798211108623.jpg"
            alt="صندوق المكافآت"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#ffd02b]/70 shrink-0"
          />
          <div className="min-w-0">
            <h2 className="font-bold text-sm sm:text-base text-[#ffe26a]">
              تعبئة نقاط الترفيه المجانية
            </h2>
            <p className="text-xs text-[#f3e8ff]/90 mt-0.5 leading-snug">
              احصل على 5,000 نقطة افتراضية + دورتين مجانيتين لدعم رحلتك في التحديات اليومية.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefill}
          disabled={refillBusy}
          className="royal-btn-gold h-10 px-4 rounded-full text-[#4a1d00] text-xs font-extrabold whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {refillBusy ? 'جارٍ...' : 'احصل الآن'}
        </button>
      </div>

      <section className="mb-6">
        <h2 className="font-bold text-sm text-[#ffe26a] mb-2.5 flex items-center gap-1.5">
          <Gift className="w-4 h-4" /> التحديات اليومية
        </h2>
        <div className="space-y-2.5">{daily.map(renderItem)}</div>
      </section>

      <section>
        <h2 className="font-bold text-sm text-[#ffe26a] mb-2.5 flex items-center gap-1.5">
          <Trophy className="w-4 h-4" /> الإنجازات الملكية
        </h2>
        <div className="space-y-2.5">{achievements.map(renderItem)}</div>
      </section>
    </PageShell>
  );
}

/* 8. صفحة الملف الشخصي للاعب + تكامل TOMOX CHAT */
export function ProfilePage({
  profile,
  onSaveDisplay,
  saving,
  onBack,
}: {
  profile: TomoxUserProfile;
  onSaveDisplay: (name: string, avatarUrl: string) => void;
  saving: boolean;
  onBack: () => void;
}) {
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [avatarDraft, setAvatarDraft] = useState(profile.avatarUrl ?? '');
  const [spec, setSpec] = useState<TomoxIntegrationSpec | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setNameDraft(profile.displayName);
    setAvatarDraft(profile.avatarUrl ?? '');
  }, [profile.displayName, profile.avatarUrl]);

  useEffect(() => {
    fetchIntegrationSpec().then(setSpec).catch(() => {});
  }, []);

  const xpPct = Math.min(100, Math.round((profile.xp / Math.max(1, profile.xpToNextLevel)) * 100));

  const copySnippet = () => {
    const snippet = `// دمج TOMOX FRUIT JACKPOT داخل WebView في TOMOX CHAT
window.postMessage({
  source: 'tomox-chat',
  type: 'TOMOX_INIT_SESSION',
  payload: {
    hostToken: '<HMAC_SHA256_TOKEN>',
    userId: '${profile.userId}',
    displayName: '${profile.displayName}',
    avatarUrl: '${profile.avatarUrl ?? ''}'
  }
}, '*');`;
    navigator.clipboard?.writeText(snippet).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  return (
    <PageShell
      title="الملف الشخصي للاعب"
      subtitle="إدارة الهوية ومتابعة الإحصائيات وربط TOMOX CHAT"
      onBack={onBack}
    >
      {/* Hero Profile Header */}
      <div className="rounded-2xl bg-[#250959]/85 ring-1 ring-[#ffd02b]/40 p-4 mb-5 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative">
          <PlayerAvatar
            name={profile.displayName}
            avatarUrl={profile.avatarUrl}
            sizeClass="w-20 h-20"
            ringClass="ring-3 ring-[#ffd02b]"
          />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#ff4d94] text-[11px] font-bold text-white font-mono-num whitespace-nowrap">
            مستوى {profile.level}
          </span>
        </div>
        <div className="flex-1 text-center sm:text-right min-w-0 w-full">
          <h2 className="font-display text-xl font-extrabold text-white truncate">
            {profile.displayName}
          </h2>
          <p className="text-xs text-[#d8b4fe] font-mono-num mt-0.5">
            ID: {profile.userId} · {profile.authMode === 'tomox-verified' ? 'جلسة TOMOX موثّقة' : 'وضع المعاينة التفاعلي'}
          </p>
          <div className="w-full h-2.5 rounded-full bg-black/45 overflow-hidden mt-3">
            <div
              className="h-full bg-gradient-to-l from-[#ffe066] to-[#ff4d94] transition-all duration-300"
              style={{ width: `${xpPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono-num text-[#e9d5ff] mt-1">
            <span>XP {formatNumber(profile.xp)} / {formatNumber(profile.xpToNextLevel)}</span>
            <span>الترتيب #{profile.rank}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        <div className="rounded-2xl bg-[#25095a]/80 ring-1 ring-white/15 p-3 text-center">
          <Coins className="w-4 h-4 text-[#ffe26a] mx-auto mb-1" />
          <div className="text-[11px] text-[#d8b4fe]">رصيد النقاط</div>
          <div className="font-mono-num text-base font-bold text-[#ffe26a]">
            {formatNumber(profile.balance)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#25095a]/80 ring-1 ring-white/15 p-3 text-center">
          <Sparkles className="w-4 h-4 text-[#c084fc] mx-auto mb-1" />
          <div className="text-[11px] text-[#d8b4fe]">مجموع الجولات</div>
          <div className="font-mono-num text-base font-bold text-white">
            {formatNumber(profile.totalSpins)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#25095a]/80 ring-1 ring-white/15 p-3 text-center">
          <Trophy className="w-4 h-4 text-[#4ade80] mx-auto mb-1" />
          <div className="text-[11px] text-[#d8b4fe]">أعلى فوز</div>
          <div className="font-mono-num text-base font-bold text-[#4ade80]">
            {formatNumber(profile.biggestWin)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#25095a]/80 ring-1 ring-white/15 p-3 text-center">
          <TrendingUp className="w-4 h-4 text-[#38bdf8] mx-auto mb-1" />
          <div className="text-[11px] text-[#d8b4fe]">أفضل سلسلة</div>
          <div className="font-mono-num text-base font-bold text-[#38bdf8]">
            {profile.bestStreak}
          </div>
        </div>
      </div>

      {/* Edit Profile Display Info */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!nameDraft.trim()) return;
          onSaveDisplay(nameDraft.trim(), avatarDraft.trim());
        }}
        className="rounded-2xl bg-[#240859]/80 ring-1 ring-white/15 p-4 mb-5 space-y-3"
      >
        <h3 className="font-bold text-sm text-[#ffe26a]">تحديث الاسم والصورة (وضع المعاينة)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs text-[#e9d5ff] mb-1 block">اسم العرض</span>
            <input
              type="text"
              value={nameDraft}
              maxLength={40}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#160438] ring-1 ring-white/20 px-3 text-sm text-white focus:outline-none focus:ring-[#ffd02b]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#e9d5ff] mb-1 block">رابط صورة اللاعب (اختياري)</span>
            <input
              type="url"
              dir="ltr"
              placeholder="https://..."
              value={avatarDraft}
              onChange={(e) => setAvatarDraft(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#160438] ring-1 ring-white/20 px-3 text-sm text-white focus:outline-none focus:ring-[#ffd02b]"
            />
          </label>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !nameDraft.trim()}
            className="royal-btn-gold h-9 px-5 rounded-full text-[#4a1d00] text-xs font-extrabold disabled:opacity-60"
          >
            {saving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      </form>

      {/* TOMOX CHAT Integration Spec Panel */}
      <div className="rounded-2xl bg-[#18053b] ring-1 ring-[#a855f7]/45 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-sm text-[#e9d5ff] flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-[#ffe26a]" /> واجهة تكامل TOMOX CHAT
          </h3>
          <button
            type="button"
            onClick={copySnippet}
            className="h-8 px-3 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-bold text-white flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#4ade80]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'تم النسخ' : 'نسخ كود الدمج'}</span>
          </button>
        </div>
        <p className="text-xs text-[#d8b4fe] leading-relaxed">
          الرصيد والنتائج محمية بالكامل على الخادم ولا يمكن تعديلها من جهة العميل. يستقبل التطبيق جلسة TOMOX الموقعة عبر HMAC-SHA256 أو حدث WebView التالي:
        </p>
        {spec && (
          <div className="space-y-1.5 text-[11px] font-mono-num" dir="ltr">
            {spec.endpoints.slice(0, 6).map((ep) => (
              <div
                key={`${ep.method}-${ep.path}`}
                className="flex items-center gap-2 bg-black/30 rounded-lg px-2.5 py-1.5"
              >
                <span className="text-[#ffe26a] font-bold w-12 shrink-0">{ep.method}</span>
                <span className="text-white truncate">{ep.path}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

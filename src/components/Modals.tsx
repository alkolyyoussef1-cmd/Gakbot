import { X, BookOpen, Award, History, ScrollText, Sparkles, Trophy, User, Home, Gift } from 'lucide-react';
import { type PageId } from '../game/constants';
import { formatNumber } from '../game/engine';

interface InsufficientModalProps {
  open: boolean;
  onClose: () => void;
  onRefill: () => void;
  refillBusy: boolean;
}

export function InsufficientPointsModal({
  open,
  onClose,
  onRefill,
  refillBusy,
}: InsufficientModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="insufficient-title"
    >
      <div className="w-full max-w-[340px] rounded-[24px] p-6 text-center bg-gradient-to-b from-[#6929e8] to-[#3a128a] ring-2 ring-[#d8b4fe]/75 shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
        <img
          src="/assets/tomox/cropped/coin.png"
          alt="نقاط ترفيهية"
          className="w-16 h-16 mx-auto mb-3 drop-shadow object-contain"
        />
        <h2 id="insufficient-title" className="text-lg font-extrabold text-white mb-2">
          لا توجد نقاط ترفيهية كافية
        </h2>
        <p className="text-sm text-[#e9d5ff] leading-relaxed mb-5">
          هذه اللعبة ترفيهية بالكامل ولا تستخدم أموالًا حقيقية. يمكنك الحصول على تعبئة نقاط مجانية للاستمرار في التحديات!
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full bg-[#7c3aed]/70 hover:bg-[#8b5cf6] ring-1.5 ring-white/40 text-white font-bold text-sm transition-colors"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onRefill}
            disabled={refillBusy}
            className="royal-btn-gold h-11 rounded-full text-[#4a1d00] font-extrabold text-sm disabled:opacity-60"
          >
            {refillBusy ? 'جارٍ الإضافة...' : 'تعبئة مجانية'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface BonusChestModalProps {
  open: boolean;
  onPick: (index: number) => void;
  pickedResult: { pickedIndex: number; awardedPoints: number; allRewards: number[] } | null;
  onClose: () => void;
  busy: boolean;
}

export function BonusChestModal({
  open,
  onPick,
  pickedResult,
  onClose,
  busy,
}: BonusChestModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bonus-chest-title"
    >
      <div className="w-full max-w-[400px] rounded-[28px] p-6 text-center bg-gradient-to-b from-[#5d20cc] to-[#26095c] ring-2 ring-[#ffd02b] shadow-[0_24px_70px_rgba(0,0,0,0.8)]">
        <img
          src="/assets/tomox/ui/crown.svg"
          alt=""
          className="w-20 h-14 mx-auto -mt-12 mb-2 drop-shadow-lg"
        />
        <h2 id="bonus-chest-title" className="font-display text-2xl font-extrabold text-[#ffe26a]">
          تحدي صندوق الكنز الملكي!
        </h2>
        <p className="text-sm text-[#e9d5ff] mt-1 mb-5">
          {pickedResult
            ? `رائع! ربحت ${formatNumber(pickedResult.awardedPoints)} نقطة ترفيهية!`
            : 'اختر أحد الصناديق الذهبية الثلاثة لكشف مكافأتك الترفيهية.'}
        </p>

        <div className="grid grid-cols-3 gap-3 mb-5">
          {[0, 1, 2].map((idx) => {
            const revealed = Boolean(pickedResult);
            const isPicked = pickedResult?.pickedIndex === idx;
            const amount = pickedResult?.allRewards[idx];
            return (
              <button
                key={idx}
                type="button"
                disabled={busy || revealed}
                onClick={() => onPick(idx)}
                className={`rounded-2xl p-3 flex flex-col items-center justify-center gap-2 transition-all min-h-[124px] ${
                  isPicked
                    ? 'bg-gradient-to-b from-[#fde047] to-[#d97706] ring-2 ring-white text-[#451a03] scale-105'
                    : revealed
                      ? 'bg-[#2a0c66]/70 ring-1 ring-white/25 text-[#d8b4fe] opacity-75'
                      : 'bg-[#421599] hover:bg-[#5520bd] ring-2 ring-[#ffd02b]/80 hover:-translate-y-1'
                }`}
              >
                <img
                  src="/assets/tomox/cropped/chest.png"
                  alt={`صندوق ${idx + 1}`}
                  className="w-16 h-16 object-contain"
                />
                {revealed ? (
                  <span dir="ltr" className="font-mono-num text-sm font-extrabold">
                    +{formatNumber(amount ?? 0)}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-[#ffe27a]">صندوق {idx + 1}</span>
                )}
              </button>
            );
          })}
        </div>

        {pickedResult && (
          <button
            type="button"
            onClick={onClose}
            className="royal-btn-gold w-full h-12 rounded-full text-[#4a1d00] font-extrabold text-base"
          >
            متابعة اللعب
          </button>
        )}
      </div>
    </div>
  );
}

interface HubDrawerProps {
  open: boolean;
  currentPage: PageId;
  onSelectPage: (page: PageId) => void;
  onClose: () => void;
}

const HUB_ITEMS: Array<{ id: PageId; label: string; desc: string; icon: typeof Home; accent: string }> = [
  { id: 'home', label: 'الصفحة الرئيسية', desc: 'ساحة TOMOX FRUIT JACKPOT', icon: Home, accent: 'from-[#a855f7] to-[#6d28d9]' },
  { id: 'howto', label: 'شرح اللعبة', desc: 'كيف تبدأ التحديات والنقاط', icon: BookOpen, accent: 'from-[#38bdf8] to-[#1d4ed8]' },
  { id: 'rules', label: 'قواعد اللعب', desc: 'الخطوط الـ 9 والمضاعفات', icon: ScrollText, accent: 'from-[#f59e0b] to-[#b45309]' },
  { id: 'symbols', label: 'رموز الفواكه وقيمها', desc: 'مكتبة الأصول الرسومية', icon: Sparkles, accent: 'from-[#fb7185] to-[#be123c]' },
  { id: 'history', label: 'سجل النتائج', desc: 'تاريخ جولاتك المحفوظ', icon: History, accent: 'from-[#2dd4bf] to-[#0f766e]' },
  { id: 'leaderboard', label: 'ترتيب اللاعبين', desc: 'منصة Ranking Jackpot', icon: Trophy, accent: 'from-[#facc15] to-[#ca8a04]' },
  { id: 'rewards', label: 'الجوائز والإنجازات', desc: 'التحديات اليومية والمكافآت', icon: Award, accent: 'from-[#c084fc] to-[#7e22ce]' },
  { id: 'profile', label: 'الملف الشخصي', desc: 'بيانات اللاعب وربط TOMOX', icon: User, accent: 'from-[#60a5fa] to-[#3730a3]' },
];

export function HubDrawer({ open, currentPage, onSelectPage, onClose }: HubDrawerProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/70 p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="قائمة أقسام TOMOX FRUIT JACKPOT"
    >
      <div className="w-full max-w-[520px] rounded-t-[28px] md:rounded-[28px] bg-gradient-to-b from-[#4919a8] to-[#210754] ring-2 ring-[#d8b4fe]/50 p-5 max-h-[88vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#ffe26a]" />
            <h2 className="font-display text-xl font-extrabold text-white">أقسام TOMOX FRUIT JACKPOT</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {HUB_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id);
                  onClose();
                }}
                className={`rounded-2xl p-3.5 text-right flex flex-col gap-1.5 transition-transform active:scale-95 ${
                  active
                    ? 'bg-white/20 ring-2 ring-[#ffd02b]'
                    : 'bg-white/10 hover:bg-white/15 ring-1 ring-white/20'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.accent} flex items-center justify-center text-white shadow`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-bold text-sm text-white leading-tight">{item.label}</span>
                <span className="text-[11px] text-[#e9d5ff]/85 leading-snug">{item.desc}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

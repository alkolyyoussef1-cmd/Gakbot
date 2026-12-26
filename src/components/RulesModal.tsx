import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PAYLINES, SYMBOL_LIST } from '../game/constants';
import { SymbolIcon } from './SymbolIcon';

interface RulesPageProps {
  onBack: () => void;
}

export function RulesPage({ onBack }: RulesPageProps) {
  const [tab, setTab] = useState<'multipliers' | 'lines'>('multipliers');
  const regularSymbols = SYMBOL_LIST.filter((s) => s.category !== 'special');
  const specialSymbols = SYMBOL_LIST.filter((s) => s.category === 'special');

  return (
    <div className="w-full max-w-[680px] mx-auto pb-20 lg:pb-8 pt-6 px-3 sm:px-4">
      <div className="relative rounded-[28px] bg-gradient-to-b from-[#5c1dc9] via-[#411299] to-[#280966] ring-2 ring-[#facc15]/80 shadow-[0_24px_60px_rgba(8,2,28,0.8)] pt-12 pb-6 px-4 sm:px-6 mt-6">
        {/* Crown Crest + Purple Oval Gold-Rimmed Ribbon Title (Exact Reference Screenshots 1 & 5) */}
        <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
          <img
            src="/assets/tomox/ui/crown.svg"
            alt=""
            className="w-20 h-14 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] -mb-3 z-10"
          />
          <div className="px-10 py-1.5 rounded-full bg-gradient-to-b from-[#a855f7] via-[#7e22ce] to-[#4c1d95] ring-2.5 ring-[#ffd02b] shadow-[0_6px_20px_rgba(0,0,0,0.6),inset_0_2px_0_rgba(255,255,255,0.55)]">
            <h1 className="font-display text-xl font-extrabold text-[#ffe26a] whitespace-nowrap">
              القواعد
            </h1>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة إلى اللعبة"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="text-[11px] font-bold text-[#e9d5ff]/90">TOMOX FRUIT JACKPOT</div>
          <div className="w-9" />
        </div>

        {/* Two-Tab Segmented Switcher (Exact Reference Video Tabs) */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#240859] ring-1 ring-white/20 mb-5">
          <button
            type="button"
            onClick={() => setTab('multipliers')}
            className={`h-10 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
              tab === 'multipliers'
                ? 'bg-gradient-to-b from-[#9c5bff] to-[#6a25db] text-white shadow'
                : 'text-[#e9d5ff]/80 hover:text-white'
            }`}
          >
            القواعد والمضاعفات
          </button>
          <button
            type="button"
            onClick={() => setTab('lines')}
            className={`h-10 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
              tab === 'lines'
                ? 'bg-gradient-to-b from-[#9c5bff] to-[#6a25db] text-white shadow'
                : 'text-[#e9d5ff]/80 hover:text-white'
            }`}
          >
            تعليمات الفوز
          </button>
        </div>

        {tab === 'multipliers' ? (
          <div className="space-y-6">
            <section>
              <h2 className="text-center font-bold text-[#ffe26a] text-sm mb-3">
                قواعد النقاط الترفيهية
              </h2>
              <ol className="space-y-2 text-[13px] text-[#f3e8ff] leading-relaxed list-decimal list-inside bg-[#250959]/60 rounded-2xl p-4 ring-1 ring-white/15">
                <li>تُحتسب المطابقة على كل خط نشط من اليسار إلى اليمين عند ظهور رمزين أو أكثر حسب الجدول.</li>
                <li>تظهر 9 خطوط تحدٍ كحد أقصى ويمكنك التحكم في عدد الخطوط النشطة وطاقة كل خط.</li>
                <li>تُحسب مكافأة الخط الواحد عبر: طاقة الخط × مضاعف الرمز المطابق.</li>
                <li>في حال الفوز على أكثر من خط في نفس الجولة، تُجمع جميع المكافآت تلقائيًا.</li>
                <li>جميع النقاط افتراضية للترفيه والتحدي داخل TOMOX CHAT ولا توجد أي مراهنات مالية أو سحب أموال.</li>
                <li>يُضاف حساب النتائج وتحديث الرصيد على الخادم مباشرة لضمان النزاهة ومنع التعديل من العميل.</li>
              </ol>
            </section>

            <section>
              <h2 className="text-center font-bold text-[#ffe26a] text-sm mb-3">
                جدول مضاعفات الشكل المشترك
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {regularSymbols.map((sym) => (
                  <div
                    key={sym.id}
                    className="rounded-2xl bg-[#27095e]/80 ring-1 ring-[#c084fc]/35 p-3 flex flex-col items-center text-center"
                  >
                    <div className="w-14 h-14 mb-2">
                      <SymbolIcon symbolId={sym.id} />
                    </div>
                    <span className="text-xs font-bold text-white mb-1.5">{sym.nameAr}</span>
                    <div className="w-full space-y-0.5 text-[11px] font-mono-num text-[#e9d5ff]">
                      {([2, 3, 4, 5] as const).map((cnt) => {
                        const val = sym.multipliers[cnt];
                        if (!val) return null;
                        return (
                          <div key={cnt} className="flex justify-between px-1.5">
                            <span className="text-[#c084fc]">{cnt}x</span>
                            <span className="font-bold text-[#ffe26a]">×{val}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-center font-bold text-[#ffe26a] text-sm mb-3">
                جدول مضاعفات النمط المخصص
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {specialSymbols.map((sym) => (
                  <div
                    key={sym.id}
                    className="rounded-2xl bg-[#27095e]/85 ring-1 ring-[#ffd02b]/40 p-3.5 flex items-center gap-3"
                  >
                    <div className="w-16 h-16 shrink-0">
                      <SymbolIcon symbolId={sym.id} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[#ffe26a]">{sym.nameAr}</h3>
                      <p className="text-[12px] text-[#f3e8ff]/90 leading-relaxed mt-0.5">
                        {sym.descriptionAr}
                      </p>
                      {sym.id === 'dice' && (
                        <div className="text-[11px] font-mono-num text-[#fde047] mt-1 font-bold">
                          3→×100 · 4→×500 · 5→×1000
                        </div>
                      )}
                      {sym.id === 'clover' && (
                        <div className="text-[11px] font-mono-num text-[#86efac] mt-1 font-bold">
                          3→5 · 4→10 · 5→20 دورة مجانية
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="text-center text-sm text-[#f3e8ff] leading-relaxed">
              تُقرأ الخطوط الـ 9 من أقصى اليسار إلى اليمين. إذا تطابقت الرموز على أي مسار مفعّل ستحصل على المضاعف المقابل فورًا:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {PAYLINES.map((line) => (
                <div
                  key={line.id}
                  className="rounded-2xl bg-[#260859]/80 ring-1 ring-white/20 p-3 flex flex-col items-center"
                >
                  <span className="text-xs font-bold mb-2" style={{ color: line.color }}>
                    {line.labelAr}
                  </span>
                  <div dir="ltr" className="grid grid-cols-5 gap-1 w-full">
                    {[0, 1, 2].map((row) =>
                      [0, 1, 2, 3, 4].map((col) => {
                        const active = line.rows[col] === row;
                        return (
                          <span
                            key={`${row}-${col}`}
                            className={`aspect-square rounded-[4px] ${
                              active ? 'shadow-[0_0_8px_rgba(255,208,43,0.5)]' : 'bg-[#4b1fa3]/55'
                            }`}
                            style={active ? { backgroundColor: line.color } : undefined}
                          />
                        );
                      }),
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#250959]/70 ring-1 ring-white/15 p-4 space-y-2 text-[13px] text-[#e9d5ff] leading-relaxed">
              <div className="font-bold text-[#ffe26a]">ملاحظات إضافية</div>
              <p>يُمنح كل خط فائز أعلى تطابق فقط، بينما تُجمع مكافآت الخطوط المختلفة معًا في نفس الجولة.</p>
              <p>لا يستبدل نرد الحظ الذهبي (Wild) رموز البرسيم أو صندوق الكنز أو شعار TOMOX.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

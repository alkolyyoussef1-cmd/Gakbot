import { SYMBOL_MAP, type SymbolId } from '../game/constants';

interface SymbolIconProps {
  symbolId: SymbolId;
  className?: string;
}

export function SymbolIcon({ symbolId, className = 'w-full h-full' }: SymbolIconProps) {
  const meta = SYMBOL_MAP[symbolId];
  if (symbolId === 'fun') {
    return (
      <div className={`${className} relative flex items-center justify-center select-none pointer-events-none`}>
        <img
          src={meta.assetPath}
          alt={meta.nameAr}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(92,29,201,0.45)]"
        />
      </div>
    );
  }
  return (
    <img
      src={meta.assetPath}
      alt={meta.nameAr}
      draggable={false}
      referrerPolicy="no-referrer"
      className={`${className} object-contain select-none pointer-events-none drop-shadow-[0_2px_3px_rgba(55,16,120,0.22)]`}
    />
  );
}

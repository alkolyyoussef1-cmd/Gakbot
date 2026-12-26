import { useState } from 'react';

interface PlayerAvatarProps {
  name: string;
  avatarUrl?: string | null;
  sizeClass?: string;
  ringClass?: string;
}

const AVATAR_GRADIENTS = [
  'from-[#a855f7] to-[#4c1d95]',
  'from-[#f59e0b] to-[#9a3412]',
  'from-[#ec4899] to-[#701a75]',
  'from-[#38bdf8] to-[#1e3a8a]',
  'from-[#10b981] to-[#065f46]',
];

function hashName(name: string): number {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return sum;
}

export function PlayerAvatar({
  name,
  avatarUrl,
  sizeClass = 'w-10 h-10',
  ringClass = 'ring-2 ring-[#ffd02b]/80',
}: PlayerAvatarProps) {
  const [failed, setFailed] = useState(false);
  const initial = (name || 'T').trim().charAt(0).toUpperCase();
  const gradient = AVATAR_GRADIENTS[hashName(name || 'T') % AVATAR_GRADIENTS.length];

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 ${ringClass}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center font-display font-bold text-white shrink-0 select-none ${ringClass}`}
      aria-label={name}
    >
      <span className="text-sm leading-none drop-shadow">{initial}</span>
    </div>
  );
}

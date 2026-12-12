import { Heart } from 'lucide-react';
import { AFFECTION_MAX, getAffectionLabel, type RomanceState } from '../game/affection';

/** Heart + affection stage name + points, shared by every NPC header. */
export function AffectionBadge({
  points,
  romance,
  className = '',
}: {
  points: number;
  romance?: RomanceState;
  className?: string;
}) {
  const label = getAffectionLabel(points, romance);
  return (
    <span
      className={`inline-flex items-center gap-1 tabular-nums shrink-0 ${className}`}
      title={`Thiện cảm ${points}/${AFFECTION_MAX}`}
    >
      <Heart className={`w-3.5 h-3.5 fill-current ${romance === 'romance' ? 'text-[#db2777]' : ''}`} />
      {label} · {points}
    </span>
  );
}

import { CheckCircle2, Sparkles } from 'lucide-react';
import type { CSSProperties } from 'react';

export interface CelebrationEvent {
  id: number;
  label: string;
  milestone?: 'goal70' | 'all100';
}

const BASE_PARTICLES = [
  { x: -118, y: -96, rot: -140, color: '#6F5FF8', size: 10, shape: 'rounded-sm' },
  { x: -72, y: -132, rot: 120, color: '#F5B942', size: 9, shape: 'rounded-full' },
  { x: -24, y: -146, rot: -90, color: '#FFFFFF', size: 8, shape: 'rounded-full' },
  { x: 28, y: -142, rot: 160, color: '#452ECD', size: 11, shape: 'rounded-sm' },
  { x: 78, y: -124, rot: -115, color: '#F5B942', size: 10, shape: 'rounded-sm' },
  { x: 122, y: -92, rot: 135, color: '#9C8FFF', size: 9, shape: 'rounded-full' },
  { x: -134, y: -38, rot: -180, color: '#38BDF8', size: 9, shape: 'rounded-sm' },
  { x: 134, y: -34, rot: 175, color: '#34D399', size: 9, shape: 'rounded-full' },
  { x: -96, y: 18, rot: 95, color: '#F5B942', size: 8, shape: 'rounded-full' },
  { x: 96, y: 22, rot: -95, color: '#6F5FF8', size: 8, shape: 'rounded-sm' },
  { x: -52, y: -74, rot: 210, color: '#34D399', size: 8, shape: 'rounded-sm' },
  { x: 54, y: -70, rot: -200, color: '#E4DFFF', size: 10, shape: 'rounded-full' },
];

const EXTRA_MILESTONE_PARTICLES = [
  { x: -158, y: -112, rot: 220, color: '#F5B942', size: 11, shape: 'rounded-sm' },
  { x: 158, y: -108, rot: -220, color: '#F5B942', size: 11, shape: 'rounded-sm' },
  { x: -8, y: -178, rot: 180, color: '#34D399', size: 10, shape: 'rounded-full' },
  { x: -142, y: 24, rot: -160, color: '#9C8FFF', size: 9, shape: 'rounded-sm' },
  { x: 146, y: 28, rot: 160, color: '#38BDF8', size: 9, shape: 'rounded-full' },
  { x: -54, y: -166, rot: -140, color: '#FFFFFF', size: 9, shape: 'rounded-full' },
  { x: 58, y: -164, rot: 140, color: '#6F5FF8', size: 10, shape: 'rounded-sm' },
];

export function TaskCelebration({ event }: { event: CelebrationEvent | null }) {
  if (!event) return null;

  const isMilestone = Boolean(event.milestone);
  const particles = isMilestone
    ? [...BASE_PARTICLES, ...EXTRA_MILESTONE_PARTICLES]
    : BASE_PARTICLES;

  return (
    <div
      key={event.id}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden"
    >
      {/* Halo lumineux */}
      <div
        className={`absolute rounded-full animate-celebration-halo ${
          isMilestone
            ? 'w-56 h-56 bg-gradient-to-tr from-primary/30 via-amber-300/25 to-emerald-300/25'
            : 'w-40 h-40 bg-primary/20'
        }`}
      />

      {/* Confettis & étincelles */}
      {particles.map((p, idx) => (
        <span
          key={idx}
          style={
            {
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              '--tx': `${p.x}px`,
              '--ty': `${p.y}px`,
              '--rot': `${p.rot}deg`,
              animationDelay: `${(idx % 5) * 28}ms`,
            } as CSSProperties
          }
          className={`absolute ${p.shape} animate-confetti-burst shadow-sm`}
        />
      ))}

      {/* Badge flottant */}
      <div
        className={`relative px-5 py-2.5 rounded-full shadow-xl inline-flex items-center gap-2 font-semibold animate-float-xp ${
          isMilestone
            ? 'bg-primary text-on-primary text-[15px] ring-4 ring-secondary-container/70'
            : 'bg-surface-lowest text-primary border border-primary/30 text-[14px]'
        }`}
      >
        {isMilestone ? (
          <Sparkles className="w-4 h-4 fill-current text-amber-300" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        )}
        <span className="font-mono tabular-nums">{event.label}</span>
      </div>
    </div>
  );
}

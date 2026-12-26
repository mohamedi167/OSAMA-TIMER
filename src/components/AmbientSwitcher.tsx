import {
  CloudRain,
  CloudSnow,
  Flame,
  MoonStar,
  Volume2,
  VolumeX,
  Waves,
  XCircle,
} from 'lucide-react';
import { AMBIENT_SOUNDS } from '../data/cities';
import type { AmbientSoundId } from '../types';

interface AmbientSwitcherProps {
  activeSound: AmbientSoundId;
  volume: number;
  muted: boolean;
  onSelect: (id: AmbientSoundId) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

function getSoundIcon(id: AmbientSoundId) {
  switch (id) {
    case 'rain':
      return CloudRain;
    case 'fire':
      return Flame;
    case 'snow':
      return CloudSnow;
    case 'ocean':
      return Waves;
    case 'night':
      return MoonStar;
    default:
      return XCircle;
  }
}

export function AmbientSwitcher({
  activeSound,
  volume,
  muted,
  onSelect,
  onVolumeChange,
  onToggleMute,
}: AmbientSwitcherProps) {
  const isPlaying = activeSound !== 'none';

  return (
    <div
      role="group"
      aria-label="أصوات وأجواء الخلفية"
      className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2 px-3 py-1.5"
    >
      <div className="flex items-center gap-0.5 sm:gap-1 flex-wrap justify-center">
        {AMBIENT_SOUNDS.map((item) => {
          const Icon = getSoundIcon(item.id);
          const isActive = activeSound === item.id;

          const activeColor =
            item.id === 'fire'
              ? 'text-orange-300 bg-orange-500/18'
              : item.id === 'rain'
              ? 'text-sky-300 bg-sky-500/16'
              : item.id === 'snow'
              ? 'text-blue-200 bg-blue-300/16'
              : item.id === 'ocean'
              ? 'text-cyan-300 bg-cyan-500/16'
              : item.id === 'night'
              ? 'text-amber-200 bg-indigo-400/20'
              : 'text-neutral-200 bg-white/10';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              title={item.subtitleAr}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
                isActive
                  ? activeColor
                  : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/6'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
              <span>{item.labelAr}</span>
            </button>
          );
        })}
      </div>

      {/* Inline ambient volume slider appears smoothly whenever an atmosphere is active */}
      {isPlaying && (
        <div className="flex items-center gap-2 pr-2 sm:pr-3 mr-1 border-r border-white/12 animate-gentle-fade">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'إلغاء كتم صوت الخلفية' : 'كتم صوت الخلفية'}
            title={muted ? 'إلغاء الكتم' : 'كتم الصوت'}
            className={`p-1 rounded transition-colors cursor-pointer ${
              muted
                ? 'text-neutral-500 hover:text-neutral-200'
                : 'text-neutral-200 hover:text-white'
            }`}
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5" strokeWidth={1.8} />
            ) : (
              <Volume2 className="w-3.5 h-3.5" strokeWidth={1.8} />
            )}
          </button>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="مستوى صوت الخلفية"
            className="w-20 clean-range"
          />
        </div>
      )}
    </div>
  );
}

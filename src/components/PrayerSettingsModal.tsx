import { Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PRAYER_CITIES, PRAYER_ORDER } from '../data/seedData';
import type { PrayerName } from '../types';
import { getCityPrayerTimes } from '../utils/helpers';
import { ModalSheet } from './Overlays';

interface PrayerSettingsModalProps {
  open: boolean;
  onClose: () => void;
  selectedCity: string;
  prayerOffsets: Record<PrayerName, number>;
  onSave: (city: string, offsets: Record<PrayerName, number>) => void;
}

export function PrayerSettingsModal({
  open,
  onClose,
  selectedCity,
  prayerOffsets,
  onSave,
}: PrayerSettingsModalProps) {
  const [city, setCity] = useState(selectedCity);
  const [offsets, setOffsets] = useState<Record<PrayerName, number>>(prayerOffsets);

  useEffect(() => {
    if (open) {
      setCity(selectedCity);
      setOffsets({ ...prayerOffsets });
    }
  }, [open, selectedCity, prayerOffsets]);

  const computedTimes = getCityPrayerTimes(city, offsets);

  const adjust = (prayer: PrayerName, delta: number) => {
    setOffsets((prev) => ({
      ...prev,
      [prayer]: Math.max(-30, Math.min(30, (prev[prayer] || 0) + delta)),
    }));
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Horaires de prières">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="prayer-city-select" className="text-[13px] font-semibold text-ink">
            Ville de référence
          </label>
          <select
            id="prayer-city-select"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-[14px] border border-outline-soft bg-surface-canvas px-4 py-3 text-[14px] text-ink focus:border-primary focus:outline-none"
          >
            {PRAYER_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[13px] font-semibold text-ink">
            Ajustement manuel (minutes)
          </span>
          <div className="flex flex-col gap-2">
            {PRAYER_ORDER.map((prayer) => {
              const offset = offsets[prayer] || 0;
              return (
                <div
                  key={prayer}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-[14px] bg-surface-low"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-semibold text-[15px] text-ink">{prayer}</span>
                    <span className="font-mono text-[14px] font-semibold text-primary tabular-nums">
                      {computedTimes[prayer]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjust(prayer, -1)}
                      aria-label={`Reculer ${prayer} d'une minute`}
                      className="w-8 h-8 rounded-full bg-surface-lowest border border-outline-soft/50 inline-flex items-center justify-center text-ink hover:text-primary cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-[13px] font-semibold w-10 text-center text-ink-muted tabular-nums">
                      {offset > 0 ? `+${offset}` : `${offset}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjust(prayer, 1)}
                      aria-label={`Avancer ${prayer} d'une minute`}
                      className="w-8 h-8 rounded-full bg-surface-lowest border border-outline-soft/50 inline-flex items-center justify-center text-ink hover:text-primary cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onSave(city, offsets);
            onClose();
          }}
          className="min-h-[48px] w-full rounded-full bg-primary text-on-primary text-[15px] font-semibold hover:opacity-95 transition-opacity cursor-pointer"
        >
          Enregistrer les horaires
        </button>
      </div>
    </ModalSheet>
  );
}

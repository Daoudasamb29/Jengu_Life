import {
  BarChart3,
  CalendarDays,
  CalendarRange,
  Download,
  Focus,
  MapPin,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import type { TabId } from '../types';

interface NavigationProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  selectedCity: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenPrayerModal: () => void;
  onOpenInstallModal: () => void;
  isAppInstalled: boolean;
  streakDays: number;
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'aujourdhui', label: "Aujourd'hui" },
  { id: 'programme', label: 'Programme' },
  { id: 'focus', label: 'Focus' },
  { id: 'progres', label: 'Progrès' },
  { id: 'profil', label: 'Profil' },
];

export function BottomNav({
  activeTab,
  onSelectTab,
}: Pick<NavigationProps, 'activeTab' | 'onSelectTab'>) {
  return (
    <nav
      aria-label="Navigation principale"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface-lowest/95 backdrop-blur-md border-t border-outline-soft/50 safe-pb"
    >
      <div className="max-w-[430px] mx-auto px-3 h-20 grid grid-cols-5 items-center">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          if (item.id === 'focus') {
            return (
              <div key={item.id} className="flex flex-col items-center justify-center -mt-6">
                <button
                  type="button"
                  onClick={() => onSelectTab('focus')}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label="Focus"
                  className="w-14 h-14 rounded-full bg-primary text-on-primary shadow-md border-4 border-surface-canvas flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Focus
                    className={`w-6 h-6 ${isActive ? 'text-on-primary' : 'text-secondary-container dark:text-on-primary'}`}
                    strokeWidth={isActive ? 2.4 : 2}
                  />
                </button>
                <span
                  className={`text-[12px] font-semibold mt-1 whitespace-nowrap ${
                    isActive ? 'text-primary' : 'text-ink-muted'
                  }`}
                >
                  Focus
                </span>
              </div>
            );
          }

          const Icon =
            item.id === 'aujourdhui'
              ? CalendarDays
              : item.id === 'programme'
              ? CalendarRange
              : item.id === 'progres'
              ? BarChart3
              : User;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 cursor-pointer ${
                isActive ? 'text-primary' : 'text-ink-muted hover:text-primary'
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-transform duration-150 ${
                  isActive ? 'scale-110' : ''
                }`}
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <span className="text-[12px] font-semibold leading-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function DesktopSidebar({
  activeTab,
  onSelectTab,
  selectedCity,
  darkMode,
  onToggleDarkMode,
  onOpenPrayerModal,
  onOpenInstallModal,
  isAppInstalled,
  streakDays,
}: NavigationProps) {
  return (
    <aside
      aria-label="Navigation principale"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-surface-lowest border-r border-outline-soft/40 p-6 justify-between"
    >
      <div className="flex flex-col gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('aujourdhui')}
          className="text-left group cursor-pointer"
        >
          <span className="font-headline text-[26px] font-semibold tracking-tight text-ink leading-none block">
            Sérénité &amp; Élan
          </span>
        </button>

        <nav className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const Icon =
              item.id === 'aujourdhui'
                ? CalendarDays
                : item.id === 'programme'
                ? CalendarRange
                : item.id === 'focus'
                ? Focus
                : item.id === 'progres'
                ? BarChart3
                : User;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3 px-4 py-3 rounded-[14px] text-[15px] font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'text-ink-muted hover:bg-surface-low hover:text-ink hover:translate-x-0.5'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.3 : 1.9} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-3 pt-5 border-t border-outline-soft/40">
        <div className="flex items-center justify-between text-[13px] text-ink-muted px-1">
          <span>Série actuelle</span>
          <span className="font-mono font-semibold text-primary tabular-nums">{streakDays} j</span>
        </div>

        <button
          type="button"
          onClick={onOpenPrayerModal}
          className="flex items-center justify-between px-3 py-2.5 rounded-[12px] bg-surface-low hover:bg-surface-container text-[13px] font-medium text-ink transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <MapPin className="w-4 h-4 text-primary shrink-0" />
            <span className="truncate">{selectedCity}</span>
          </span>
          <span className="text-[12px] text-primary font-semibold shrink-0">Ajuster</span>
        </button>

        {!isAppInstalled && (
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="flex items-center justify-between px-3 py-2.5 rounded-[12px] bg-primary text-on-primary hover:opacity-95 text-[13px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Download className="w-4 h-4 shrink-0" />
              <span className="truncate">Installer sur mobile</span>
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="flex items-center justify-between px-3 py-2.5 rounded-[12px] bg-surface-low hover:bg-surface-container text-[13px] font-medium text-ink transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {darkMode ? (
              <Sun className="w-4 h-4 text-primary" />
            ) : (
              <Moon className="w-4 h-4 text-primary" />
            )}
            <span>{darkMode ? 'Mode clair' : 'Mode sombre'}</span>
          </span>
          <span
            className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
              darkMode ? 'bg-primary justify-end' : 'bg-surface-highest justify-start'
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-surface-lowest shadow-sm" />
          </span>
        </button>
      </div>
    </aside>
  );
}

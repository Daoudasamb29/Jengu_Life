import {
  Award,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronRight,
  Coffee,
  Download,
  Dumbbell,
  FileSpreadsheet,
  Flame,
  Gift,
  Heart,
  MapPin,
  Mic,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Sunrise,
  Timer,
  Trash2,
  Upload,
  BadgeCheck,
} from 'lucide-react';
import type { ChangeEvent } from 'react';
import type { User } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { GoogleAccountCard } from '../components/GoogleAccountCard';
import { ModalSheet } from '../components/Overlays';
import type { BadgeItem, BookItem, RewardItem } from '../types';
import { formatHours, getLevelFromXp } from '../utils/helpers';
import type { AppNotificationPermission } from '../utils/notifications';

const AVATAR_URL = '/src/assets/images/avatar_amadou_1798638851123.jpg';

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function resizeImageToDataUrl(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_error'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode_error'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('canvas_error'));
          return;
        }
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = (img.naturalHeight - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

interface ProfilScreenProps {
  fullName: string;
  avatarDataUrl?: string;
  xpPoints: number;
  streakDays: number;
  totalFocusMinutes: number;
  selectedCity: string;
  darkMode: boolean;
  notificationsEnabled: boolean;
  notificationPermission: AppNotificationPermission;
  pushActive?: boolean;
  rewards: RewardItem[];
  books: BookItem[];
  badges: BadgeItem[];
  onUpdateProfile: (payload: { fullName: string; avatarDataUrl?: string | null }) => void;
  onClaimReward: (id: string) => void;
  onAddReward: (title: string, targetDays: number) => void;
  onAddBook: (title: string, author: string, totalPages: number) => void;
  onUpdateBookProgress: (bookId: string, nextPage: number) => void;
  onOpenPrayerModal: () => void;
  onOpenImportModal: () => void;
  onOpenInstallModal: () => void;
  isAppInstalled: boolean;
  authUser: User | null;
  authReady: boolean;
  signingIn: boolean;
  accountError: string | null;
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
  onToggleNotifications: () => void;
  onToggleDarkMode: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => boolean;
  onOpenFullReset: () => void;
  onToast: (msg: string) => void;
}

function BadgeGlyph({ icon, unlocked }: { icon: BadgeItem['icon']; unlocked: boolean }) {
  const cls = `w-6 h-6 ${unlocked ? 'text-primary' : 'text-ink-muted/60'}`;
  switch (icon) {
    case 'verified':
      return <BadgeCheck className={cls} />;
    case 'sunrise':
      return <Sunrise className={cls} />;
    case 'timer':
      return <Timer className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'book':
      return <BookOpen className={cls} />;
    case 'heart':
      return <Heart className={cls} />;
    case 'mic':
      return <Mic className={cls} />;
    case 'dumbbell':
      return <Dumbbell className={cls} />;
    case 'award':
    default:
      return <Award className={cls} />;
  }
}

export function ProfilScreen({
  fullName,
  avatarDataUrl,
  xpPoints,
  streakDays,
  totalFocusMinutes,
  selectedCity,
  darkMode,
  notificationsEnabled,
  notificationPermission,
  pushActive = false,
  rewards,
  books,
  badges,
  onUpdateProfile,
  onClaimReward,
  onAddReward,
  onAddBook,
  onUpdateBookProgress,
  onOpenPrayerModal,
  onOpenImportModal,
  onOpenInstallModal,
  isAppInstalled,
  authUser,
  authReady,
  signingIn,
  accountError,
  onSignInGoogle,
  onSignOutGoogle,
  onToggleNotifications,
  onToggleDarkMode,
  onExportBackup,
  onImportBackup,
  onOpenFullReset,
  onToast,
}: ProfilScreenProps) {
  const [avatarError, setAvatarError] = useState(false);
  const [showAllBadges, setShowAllBadges] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);

  // Edit profile form
  const [draftName, setDraftName] = useState(fullName);
  const [draftAvatar, setDraftAvatar] = useState<string | null | undefined>(undefined);
  const [draftAvatarError, setDraftAvatarError] = useState(false);

  // Reward form
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardDays, setRewardDays] = useState(28);

  // Book form
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookPages, setBookPages] = useState(240);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAvatarError(false);
  }, [avatarDataUrl, authUser?.photoURL]);

  const fallbackAvatarSrc = authUser?.photoURL || AVATAR_URL;
  const activeAvatarSrc = avatarDataUrl || fallbackAvatarSrc;
  const initials = getInitials(fullName);

  const openEditProfile = () => {
    setDraftName(fullName);
    setDraftAvatar(undefined);
    setDraftAvatarError(false);
    setProfileModalOpen(true);
  };

  const handleAvatarFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onToast('Veuillez choisir une image (JPG, PNG, WebP…)');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setDraftAvatar(dataUrl);
      setDraftAvatarError(false);
    } catch {
      onToast('Impossible de charger cette image');
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (!cleaned) {
      onToast('Veuillez saisir un nom');
      return;
    }
    onUpdateProfile({
      fullName: cleaned,
      avatarDataUrl: draftAvatar,
    });
    setProfileModalOpen(false);
  };

  const levelInfo = getLevelFromXp(xpPoints);
  const finishedBooksCount = books.filter((b) => b.finished).length;
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const visibleBadges = showAllBadges ? badges : badges.slice(0, 3);

  const handleRewardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardTitle.trim()) return;
    onAddReward(rewardTitle.trim(), rewardDays);
    onToast('Récompense ajoutée');
    setRewardTitle('');
    setRewardDays(28);
    setRewardModalOpen(false);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;
    onAddBook(bookTitle.trim(), bookAuthor.trim(), bookPages);
    onToast('Livre ajouté à ta bibliothèque');
    setBookTitle('');
    setBookAuthor('');
    setBookPages(240);
    setBookModalOpen(false);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      onToast(
        ok
          ? 'Sauvegarde restaurée avec succès'
          : 'Fichier de sauvegarde invalide'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Colonne gauche : En-tête profil + Badges */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <header className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col items-center text-center gap-4 card-hover">
            <div className="relative">
              <button
                type="button"
                onClick={openEditProfile}
                aria-label="Modifier la photo de profil"
                className="w-24 h-24 rounded-full overflow-hidden bg-secondary-container shadow-sm border border-outline-soft/40 flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer"
              >
                {!avatarError ? (
                  <img
                    src={activeAvatarSrc}
                    alt={`Photo de profil de ${fullName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-headline text-[30px] font-semibold text-on-secondary-container">
                    {initials}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={openEditProfile}
                aria-label="Changer la photo"
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-on-primary shadow-md border-2 border-surface-lowest inline-flex items-center justify-center transition-transform duration-150 hover:scale-110 active:scale-95 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={openEditProfile}
                aria-label="Modifier le nom du profil"
                className="group inline-flex items-center gap-2 rounded-xl px-2.5 py-0.5 hover:bg-surface-low transition-colors cursor-pointer"
              >
                <h1 className="font-headline text-[32px] leading-tight font-semibold text-ink">
                  {fullName}
                </h1>
                <Pencil className="w-4 h-4 text-ink-muted group-hover:text-primary transition-colors shrink-0" />
              </button>
              <span className="px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold">
                Niveau {levelInfo.level} · {levelInfo.title}
              </span>
            </div>

            <div className="w-full flex flex-col gap-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium text-ink-muted">Progression niveau</span>
                <span className="font-mono font-semibold text-primary tabular-nums">
                  {levelInfo.currentXp} / {levelInfo.nextXp} pts
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-surface-container overflow-hidden">
                <div
                  style={{ width: `${levelInfo.pct}%` }}
                  className="h-full rounded-full bg-primary transition-all duration-300 animate-bar-x"
                />
              </div>
            </div>

            <div className="w-full grid grid-cols-3 gap-3 pt-4 border-t border-outline-soft/40">
              <div className="flex flex-col items-center">
                <span className="font-headline text-[24px] font-semibold text-ink tabular-nums leading-none">
                  {streakDays}
                </span>
                <span className="text-[12px] font-semibold text-ink-muted mt-1">
                  Série
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-headline text-[24px] font-semibold text-ink tabular-nums leading-none whitespace-nowrap">
                  {formatHours(totalFocusMinutes)}
                </span>
                <span className="text-[12px] font-semibold text-ink-muted mt-1">
                  Focus
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-headline text-[24px] font-semibold text-ink tabular-nums leading-none">
                  {finishedBooksCount}
                </span>
                <span className="text-[12px] font-semibold text-ink-muted mt-1">
                  Livres
                </span>
              </div>
            </div>
          </header>

          {/* Badges */}
          <section
            aria-label="Badges"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4 card-hover"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-semibold text-ink">Badges obtenus</h2>
              <button
                type="button"
                onClick={() => setShowAllBadges((v) => !v)}
                className="font-mono text-[13px] font-semibold text-primary tabular-nums hover:underline cursor-pointer"
              >
                {unlockedBadgesCount} / {badges.length}{' '}
                {showAllBadges ? '· Réduire' : '· Tout voir'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              {visibleBadges.map((badge) => (
                <div
                  key={badge.id}
                  title={badge.description}
                  className={`rounded-[14px] p-3.5 flex flex-col items-center gap-1.5 transition-all duration-200 ${
                    badge.unlocked
                      ? 'bg-surface-variant text-ink hover:-translate-y-0.5 hover:scale-[1.02]'
                      : 'bg-surface-low text-ink-muted opacity-70'
                  }`}
                >
                  <BadgeGlyph icon={badge.icon} unlocked={badge.unlocked} />
                  <span className="text-[12px] font-semibold leading-tight">
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Colonne droite : Compte Google, Récompenses, Livres lus, Réglages */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <GoogleAccountCard
            user={authUser}
            authReady={authReady}
            signingIn={signingIn}
            error={accountError}
            onSignIn={onSignInGoogle}
            onSignOut={onSignOutGoogle}
          />

          {/* Récompenses */}
          <section
            aria-label="Mes récompenses"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-semibold text-ink">Mes récompenses</h2>
              <button
                type="button"
                onClick={() => setRewardModalOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface-low hover:bg-surface-container text-primary text-[12px] font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {rewards.map((reward) => {
                const unlocked = streakDays >= reward.targetDays;
                const Icon =
                  reward.icon === 'coffee'
                    ? Coffee
                    : reward.icon === 'book'
                    ? BookOpen
                    : reward.icon === 'spark'
                    ? Sparkles
                    : Gift;
                return (
                  <div
                    key={reward.id}
                    className="rounded-[14px] bg-surface-low p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-5 h-5 shrink-0 ${
                          unlocked ? 'text-primary' : 'text-ink-muted'
                        }`}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="text-[14px] font-medium text-ink truncate">
                          {reward.title}
                        </span>
                        <span
                          className={`text-[12px] font-semibold ${
                            unlocked ? 'text-primary' : 'text-ink-muted'
                          }`}
                        >
                          {reward.claimed
                            ? 'Savourée'
                            : unlocked
                            ? `Débloquée à ${reward.targetDays} jours`
                            : `Palier ${reward.targetDays} jours (${streakDays} / ${reward.targetDays})`}
                        </span>
                      </div>
                    </div>

                    {unlocked && (
                      <button
                        type="button"
                        disabled={reward.claimed}
                        onClick={() => {
                          onClaimReward(reward.id);
                          onToast('Récompense savourée · Bravo !');
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold shrink-0 transition-opacity cursor-pointer ${
                          reward.claimed
                            ? 'bg-surface-variant text-primary cursor-default'
                            : 'bg-primary text-on-primary hover:opacity-95'
                        }`}
                      >
                        {reward.claimed ? 'Réclamée' : 'Profiter'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Livres lus */}
          <section
            aria-label="Livres lus"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-semibold text-ink">Livres lus</h2>
              <button
                type="button"
                onClick={() => setBookModalOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface-low hover:bg-surface-container text-primary text-[12px] font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Livre</span>
              </button>
            </div>

            <div className="flex flex-col divide-y divide-outline-soft/30">
              {books.slice(0, 4).map((book) => (
                <div
                  key={book.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {book.finished ? (
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0 fill-primary/15" />
                    ) : (
                      <BookOpen className="w-5 h-5 text-primary shrink-0" />
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="text-[14px] font-medium text-ink truncate">
                        {book.title}
                      </span>
                      <span className="text-[12px] text-ink-muted tabular-nums">
                        {book.author} ·{' '}
                        {book.finished
                          ? 'Terminé'
                          : `En cours (${book.currentPage} / ${book.totalPages} p.)`}
                      </span>
                    </div>
                  </div>

                  {!book.finished && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.min(book.totalPages, book.currentPage + 20);
                        onUpdateBookProgress(book.id, next);
                        onToast(
                          next >= book.totalPages
                            ? `Terminé : ${book.title} !`
                            : `+20 pages sur ${book.title}`
                        );
                      }}
                      className="px-3 py-1.5 rounded-full bg-surface-low hover:bg-surface-container text-primary text-[12px] font-semibold shrink-0 whitespace-nowrap cursor-pointer tabular-nums"
                    >
                      +20 p.
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Réglages & Sauvegarde locale */}
          <section
            aria-label="Réglages et sauvegarde"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4"
          >
            <h2 className="text-[18px] font-semibold text-ink">Réglages</h2>

            <div className="flex flex-col divide-y divide-outline-soft/30">
              <button
                type="button"
                onClick={onOpenPrayerModal}
                className="flex items-center justify-between py-3 first:pt-0 text-left w-full hover:opacity-85 transition-opacity cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[14px] font-medium text-ink">
                      Ville des prières
                    </span>
                    <span className="text-[12px] text-ink-muted">
                      {selectedCity} · Ajustement manuel actif
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-ink-muted" />
              </button>

              <button
                type="button"
                onClick={onOpenImportModal}
                className="flex items-center justify-between py-3 text-left w-full hover:opacity-85 transition-opacity cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[14px] font-medium text-ink">
                      Importer un planning (Excel / CSV)
                    </span>
                    <span className="text-[12px] text-ink-muted">
                      Modèle pré-rempli et ajout sans écrasement
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-ink-muted" />
              </button>

              <button
                type="button"
                onClick={onOpenInstallModal}
                className="flex items-center justify-between py-3 text-left w-full hover:opacity-85 transition-opacity cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="Icône de l’application"
                    className="w-7 h-7 rounded-[8px] shadow-sm shrink-0 object-cover"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[14px] font-medium text-ink truncate">
                      {isAppInstalled
                        ? 'Application installée'
                        : 'Installer sur mobile'}
                    </span>
                    <span className="text-[12px] text-ink-muted truncate">
                      {isAppInstalled
                        ? 'Active en plein écran sur votre appareil'
                        : 'Ajouter l’icône sur l’écran d’accueil'}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-ink-muted shrink-0" />
              </button>

              <div className="flex items-center justify-between py-3 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Bell className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[14px] font-medium text-ink">
                      Notifications d&apos;alarmes
                    </span>
                    <span className="text-[12px] text-ink-muted truncate">
                      {notificationPermission === 'unsupported'
                        ? 'Non supportées par ce navigateur'
                        : notificationPermission === 'denied'
                        ? 'Bloquées dans les réglages du navigateur'
                        : notificationsEnabled && notificationPermission === 'granted'
                        ? pushActive
                          ? 'Actives même l’app fermée (Push)'
                          : 'Actives quand l’app est ouverte'
                        : 'Recevoir un rappel à l’heure de vos tâches'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleNotifications}
                  disabled={notificationPermission === 'unsupported'}
                  role="switch"
                  aria-checked={
                    notificationsEnabled && notificationPermission === 'granted'
                  }
                  aria-label="Activer les notifications d’alarmes"
                  className={`w-12 h-7 rounded-full p-1 flex items-center transition-colors shrink-0 disabled:opacity-50 cursor-pointer ${
                    notificationsEnabled && notificationPermission === 'granted'
                      ? 'bg-primary justify-end'
                      : 'bg-surface-highest justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-surface-lowest shadow-sm transition-transform" />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <Moon className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-[14px] font-medium text-ink">Mode sombre</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  role="switch"
                  aria-checked={darkMode}
                  aria-label="Activer le mode sombre"
                  className={`w-12 h-7 rounded-full p-1 flex items-center transition-colors cursor-pointer ${
                    darkMode ? 'bg-primary justify-end' : 'bg-surface-highest justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-surface-lowest shadow-sm transition-transform" />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-outline-soft/40 flex flex-col gap-3">
              <span className="text-[12px] font-semibold text-ink-muted">
                Données stockées sur l&apos;appareil
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="min-h-[44px] px-4 rounded-full bg-primary text-on-primary text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Sauvegarder</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-4 rounded-full bg-surface-low text-primary border border-outline-soft text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-surface-container transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Restaurer</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="button"
                onClick={onOpenFullReset}
                className="min-h-[44px] w-full mt-1 px-4 rounded-full bg-red-500/10 hover:bg-red-500/15 border border-red-500/25 text-red-600 dark:text-red-400 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Tout recommencer à zéro</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Modale Ajouter récompense */}
      <ModalSheet
        open={rewardModalOpen}
        onClose={() => setRewardModalOpen(false)}
        title="Nouvelle récompense"
      >
        <form onSubmit={handleRewardSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reward-title" className="text-[13px] font-semibold text-ink">
              Ce que tu t&apos;offres
            </label>
            <input
              id="reward-title"
              type="text"
              required
              value={rewardTitle}
              onChange={(e) => setRewardTitle(e.target.value)}
              placeholder="Ex. Matinée café tranquille"
              className="rounded-[12px] border border-outline-soft bg-surface-canvas px-4 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reward-days" className="text-[13px] font-semibold text-ink">
              Palier de série (jours)
            </label>
            <input
              id="reward-days"
              type="number"
              min={1}
              max={365}
              value={rewardDays}
              onChange={(e) => setRewardDays(Number(e.target.value))}
              className="rounded-[12px] border border-outline-soft bg-surface-canvas px-4 py-2.5 text-[14px] font-mono tabular-nums text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] rounded-full bg-primary text-on-primary text-[15px] font-semibold cursor-pointer"
          >
            Enregistrer la récompense
          </button>
        </form>
      </ModalSheet>

      {/* Modale Ajouter livre */}
      <ModalSheet
        open={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title="Ajouter un livre"
      >
        <form onSubmit={handleBookSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="book-title" className="text-[13px] font-semibold text-ink">
              Titre
            </label>
            <input
              id="book-title"
              type="text"
              required
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Ex. L’art de la simplicité"
              className="rounded-[12px] border border-outline-soft bg-surface-canvas px-4 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="book-author" className="text-[13px] font-semibold text-ink">
                Auteur
              </label>
              <input
                id="book-author"
                type="text"
                value={bookAuthor}
                onChange={(e) => setBookAuthor(e.target.value)}
                placeholder="Ex. Dominique Loreau"
                className="rounded-[12px] border border-outline-soft bg-surface-canvas px-3 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="book-pages" className="text-[13px] font-semibold text-ink">
                Pages
              </label>
              <input
                id="book-pages"
                type="number"
                min={10}
                max={2000}
                value={bookPages}
                onChange={(e) => setBookPages(Number(e.target.value))}
                className="rounded-[12px] border border-outline-soft bg-surface-canvas px-3 py-2.5 text-[14px] font-mono tabular-nums text-ink focus:border-primary focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="min-h-[48px] rounded-full bg-primary text-on-primary text-[15px] font-semibold cursor-pointer"
          >
            Ajouter à mes livres
          </button>
        </form>
      </ModalSheet>

      {/* Modale Modifier le profil (photo & nom) */}
      <ModalSheet
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Modifier le profil"
      >
        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col items-center gap-3">
            <div className="w-28 h-28 rounded-full overflow-hidden bg-secondary-container shadow-sm border border-outline-soft/40 flex items-center justify-center">
              {!draftAvatarError ? (
                <img
                  src={
                    draftAvatar === undefined
                      ? activeAvatarSrc
                      : draftAvatar === null
                      ? fallbackAvatarSrc
                      : draftAvatar
                  }
                  alt="Aperçu de la photo de profil"
                  referrerPolicy="no-referrer"
                  onError={() => setDraftAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-headline text-[34px] font-semibold text-on-secondary-container">
                  {getInitials(draftName || fullName)}
                </span>
              )}
            </div>

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              className="sr-only"
              aria-label="Importer une photo de profil"
            />

            <div className="flex items-center gap-2 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-low hover:bg-surface-container border border-outline-soft/50 text-primary text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Changer la photo</span>
              </button>

              {((draftAvatar === undefined && Boolean(avatarDataUrl)) ||
                (typeof draftAvatar === 'string' && draftAvatar.length > 0)) && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftAvatar(null);
                    setDraftAvatarError(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-low hover:bg-surface-container text-ink-muted hover:text-ink text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{authUser?.photoURL ? 'Photo Google' : 'Par défaut'}</span>
                </button>
              )}

              {(authUser?.displayName || authUser?.photoURL) && (
                <button
                  type="button"
                  onClick={() => {
                    if (authUser?.displayName) {
                      setDraftName(authUser.displayName);
                    }
                    setDraftAvatar(null);
                    setDraftAvatarError(false);
                    onToast('Profil Google repris — cliquez sur Enregistrer');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-secondary-container text-on-secondary-container text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>Reprendre Google</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="profile-fullname" className="text-[13px] font-semibold text-ink">
              Nom complet
            </label>
            <input
              id="profile-fullname"
              type="text"
              required
              maxLength={60}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Ex. Amadou Diallo"
              className="rounded-[12px] border border-outline-soft bg-surface-canvas px-4 py-2.5 text-[15px] text-ink focus:border-primary focus:outline-none"
            />
            <span className="text-[12px] text-ink-muted">
              Prénom utilisé pour l’accueil :{' '}
              <strong className="text-ink font-semibold">
                {draftName.trim().split(/\s+/)[0] || fullName.split(/\s+/)[0]}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              className="min-h-[46px] rounded-full bg-surface-low hover:bg-surface-container text-ink text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[46px] rounded-full bg-primary text-on-primary text-[14px] font-semibold transition-transform active:scale-95 cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
}

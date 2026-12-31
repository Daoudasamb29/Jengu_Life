import type {
  AppState,
  DomainName,
  FocusModeId,
  PrayerCityPreset,
  PrayerName,
  WisdomEntry,
} from '../types';

export const PRAYER_ORDER: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const DOMAIN_LIST: DomainName[] = [
  'Spirituel',
  'Corps',
  'Mental',
  'Parole & Confiance',
  'Lecture',
  'Création',
];

export const PRAYER_CITIES: PrayerCityPreset[] = [
  {
    name: 'Dakar',
    times: { Fajr: '06:08', Dhuhr: '13:14', Asr: '16:12', Maghrib: '18:47', Isha: '19:56' },
  },
  {
    name: 'Abidjan',
    times: { Fajr: '05:17', Dhuhr: '12:19', Asr: '15:39', Maghrib: '18:10', Isha: '19:18' },
  },
  {
    name: 'Bamako',
    times: { Fajr: '05:38', Dhuhr: '12:34', Asr: '15:38', Maghrib: '18:11', Isha: '19:19' },
  },
  {
    name: 'Casablanca',
    times: { Fajr: '06:58', Dhuhr: '13:34', Asr: '16:08', Maghrib: '18:30', Isha: '19:50' },
  },
  {
    name: 'Paris',
    times: { Fajr: '06:48', Dhuhr: '12:53', Asr: '14:46', Maghrib: '17:04', Isha: '18:42' },
  },
  {
    name: 'Tunis',
    times: { Fajr: '05:56', Dhuhr: '12:22', Asr: '14:52', Maghrib: '17:13', Isha: '18:37' },
  },
  {
    name: 'Montréal',
    times: { Fajr: '05:58', Dhuhr: '11:57', Asr: '14:00', Maghrib: '16:20', Isha: '17:48' },
  },
];

export interface TimerPreset {
  id: string;
  label: string;
  seconds: number;
  cue: string;
  badge: string;
}

export const FOCUS_MODES: Record<
  FocusModeId,
  { label: string; presets: TimerPreset[] }
> = {
  travail: {
    label: 'Travail',
    presets: [
      {
        id: 't-25',
        label: '25 / 5 min',
        seconds: 25 * 60,
        cue: 'Pause 5 min ensuite',
        badge: 'Travail profond · 25/5',
      },
      {
        id: 't-45',
        label: '45 / 10 min',
        seconds: 45 * 60,
        cue: 'Pause 10 min ensuite',
        badge: 'Travail long · 45/10',
      },
    ],
  },
  sport: {
    label: 'Sport',
    presets: [
      {
        id: 's-45',
        label: 'Effort 45 s',
        seconds: 45,
        cue: 'Série 1 sur 4 · Repos 30 s',
        badge: 'Sport · Série 1 / 4',
      },
      {
        id: 's-30',
        label: 'Repos 30 s',
        seconds: 30,
        cue: 'Récupération active',
        badge: 'Sport · Repos',
      },
    ],
  },
  respiration: {
    label: 'Respire',
    presets: [
      {
        id: 'r-1',
        label: '1 min',
        seconds: 60,
        cue: 'Inspirez 4 s · Expirez 6 s',
        badge: 'Respiration · 1 min',
      },
      {
        id: 'r-3',
        label: '3 min',
        seconds: 180,
        cue: 'Inspirez 4 s · Retenez 4 s · Expirez 4 s',
        badge: 'Respiration · 3 min',
      },
      {
        id: 'r-5',
        label: '5 min',
        seconds: 300,
        cue: 'Cohérence cardiaque calme',
        badge: 'Respiration · 5 min',
      },
    ],
  },
  lecture: {
    label: 'Lecture',
    presets: [
      {
        id: 'l-20',
        label: '20 min',
        seconds: 20 * 60,
        cue: 'Lecture sans téléphone',
        badge: 'Lecture calme · 20 min',
      },
      {
        id: 'l-30',
        label: '30 min',
        seconds: 30 * 60,
        cue: 'Session lecture longue',
        badge: 'Lecture calme · 30 min',
      },
    ],
  },
};

export const WISDOM_DAYS: WisdomEntry[] = [
  {
    id: 'w14',
    dayLabel: 'Jour 14 · Lecture guidée',
    powerBadge: '48 Lois du Pouvoir · Loi n°1',
    powerTitle: 'Ne surpassez jamais le maître',
    powerExplain:
      "Ceux qui occupent une position d'autorité ont besoin de se sentir légitimes et respectés. Si vous brillez de façon à les mettre dans l'ombre, vous éveillez leur méfiance plutôt que leur soutien. Valorisez leur expérience pour grandir en sécurité.",
    powerAction:
      "Lors d'un échange avec un responsable ou un aîné, citez d'abord une de ses idées utiles avant de proposer votre propre piste.",
    friendsBadge: 'Comment se faire des amis · Principe n°1',
    friendsTitle: 'Ne critiquez pas, ne condamnez pas, ne vous plaignez pas',
    friendsExplain:
      "La critique frontale met l'autre sur la défensive et blesse son orgueil sans corriger le problème. Chercher à comprendre pourquoi une personne agit ainsi crée un climat d'écoute et rend votre influence durable.",
    friendsAction:
      "Si quelqu'un fait une erreur aujourd'hui, remplacez le reproche par une question calme pour comprendre son contexte.",
  },
  {
    id: 'w15',
    dayLabel: 'Jour 15 · Lecture guidée',
    powerBadge: '48 Lois du Pouvoir · Loi n°4',
    powerTitle: 'Dites-en toujours moins que nécessaire',
    powerExplain:
      'Plus vous parlez, plus vous risquez de dire une parole inutile ou de dévoiler vos intentions trop tôt. Le silence maîtrisé donne du poids à vos mots et invite les autres à se livrer davantage.',
    powerAction:
      "Dans votre prochaine discussion importante, écoutez jusqu'au bout et répondez en deux phrases claires maximum.",
    friendsBadge: 'Comment se faire des amis · Principe n°2',
    friendsTitle: 'Donnez des marques d’appréciation sincères',
    friendsExplain:
      'Chaque personne a besoin de sentir que son effort est reconnu. Contrairement à la flatterie intéressée, un compliment précis et sincère touche profondément et renforce le lien.',
    friendsAction:
      "Remerciez une personne de votre entourage pour un effort précis qu'elle a fourni cette semaine.",
  },
  {
    id: 'w16',
    dayLabel: 'Jour 16 · Lecture guidée',
    powerBadge: '48 Lois du Pouvoir · Loi n°9',
    powerTitle: 'Remportez la victoire par vos actes, jamais par vos discours',
    powerExplain:
      "Une dispute verbale laisse souvent de la rancune même quand vous avez raison sur le fond. Démontrer votre valeur par un résultat concret convainc sans humilier personne.",
    powerAction:
      "Plutôt que de débattre sur une idée aujourd'hui, préparez un petit exemple concret qui montre qu'elle fonctionne.",
    friendsBadge: 'Comment se faire des amis · Principe n°4',
    friendsTitle: 'Intéressez-vous sincèrement aux autres',
    friendsExplain:
      "On gagne plus d'alliés en s'intéressant véritablement aux autres qu'en essayant de paraître brillant. L'attention authentique est rare et crée une confiance immédiate.",
    friendsAction:
      "Posez une question ouverte sur le projet ou la famille d'un proche et écoutez sans ramener la conversation à vous.",
  },
  {
    id: 'w17',
    dayLabel: 'Jour 17 · Lecture guidée',
    powerBadge: '48 Lois du Pouvoir · Loi n°13',
    powerTitle: 'Parlez à l’intérêt personnel de votre interlocuteur',
    powerExplain:
      "Lorsque vous demandez de l'aide ou proposez une collaboration, évoquer votre besoin suffit rarement. Montrez calmement ce que l'autre y gagne aussi en clarté, en temps ou en sérénité.",
    powerAction:
      'Reformulez une demande du jour en commençant par le bénéfice concret pour la personne en face de vous.',
    friendsBadge: 'Comment se faire des amis · Principe n°6',
    friendsTitle: 'Retenez et utilisez le prénom des autres',
    friendsExplain:
      "Le prénom d'une personne est pour elle le son le plus doux et le plus important. Le prononcer naturellement avec respect rend l'échange plus chaleureux et mémorable.",
    friendsAction:
      'Saluez au moins trois interlocuteurs par leur prénom aujourd’hui en maintenant un regard calme.',
  },
];

const BASE_CHALLENGES = [
  { domain: 'Spirituel' as DomainName, title: '10 min de recueillement après Fajr' },
  { domain: 'Corps' as DomainName, title: '4 séries de renforcement (15 min)' },
  { domain: 'Mental' as DomainName, title: '3 min de respiration guidée' },
  { domain: 'Parole & Confiance' as DomainName, title: 'Lire à voix haute 5 min avec assurance' },
  { domain: 'Lecture' as DomainName, title: 'Lire 20 pages sans distraction' },
  { domain: 'Création' as DomainName, title: 'Avancer 45 min sur le projet mobile' },
];

export const INITIAL_STATE: AppState = {
  version: 1,
  userName: 'Amadou',
  fullName: 'Amadou Diallo',
  levelTitle: 'Niveau 7 · Bâtisseur',
  xpPoints: 420,
  streakDays: 14,
  bestStreak: 21,
  totalFocusMinutes: 38 * 60,
  focusMinutesByMode: {
    travail: 20 * 60,
    sport: 6 * 60,
    respiration: 2 * 60,
    lecture: 10 * 60,
  },
  focusSessions: [],
  selectedCity: 'Dakar',
  prayerOffsets: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
  currentPrayer: 'Dhuhr',
  prayersDone: {
    Fajr: false,
    Dhuhr: false,
    Asr: false,
    Maghrib: false,
    Isha: false,
  },
  tasks: [
    {
      id: 't1',
      title: 'Invocation & intention du matin',
      prayer: 'Fajr',
      domain: 'Spirituel',
      durationMin: 10,
      alarmTime: '06:20',
      alarmEnabled: true,
      done: true,
    },
    {
      id: 't2',
      title: 'Session travail profond (45/10)',
      prayer: 'Dhuhr',
      domain: 'Création',
      durationMin: 45,
      alarmTime: '13:30',
      alarmEnabled: true,
      done: true,
    },
    {
      id: 't3',
      title: 'Lecture concentrée — 20 pages',
      prayer: 'Dhuhr',
      domain: 'Lecture',
      durationMin: 25,
      alarmTime: '14:30',
      alarmEnabled: true,
      done: false,
    },
    {
      id: 't4',
      title: 'Renforcement par séries (4 × 12)',
      prayer: 'Asr',
      domain: 'Corps',
      durationMin: 15,
      alarmTime: '16:40',
      alarmEnabled: true,
      done: false,
    },
    {
      id: 't5',
      title: 'Respiration guidée — 3 min',
      prayer: 'Maghrib',
      domain: 'Mental',
      durationMin: 5,
      alarmTime: '19:00',
      alarmEnabled: true,
      done: true,
      note: 'Fait en avance',
    },
    {
      id: 't6',
      title: 'Préparer les priorités de demain',
      prayer: 'Isha',
      domain: 'Mental',
      durationMin: 10,
      alarmTime: '20:30',
      alarmEnabled: true,
      done: false,
    },
  ],
  programDays: [
    {
      dayIndex: 0,
      shortLabel: 'Lun',
      dayNumber: '28',
      themeLabel: 'Thème du lundi',
      themeTitle: 'Ancrage & Élan',
      themeSubtitle: 'Poser des bases calmes pour toute la semaine.',
      challenges: [
        { id: 'd0-c1', domain: 'Spirituel', title: 'Définir une intention claire après Fajr', done: true },
        { id: 'd0-c2', domain: 'Corps', title: 'Marche rapide de 20 minutes', done: true },
        { id: 'd0-c3', domain: 'Mental', title: 'Journal de 3 lignes le matin', done: true },
        { id: 'd0-c4', domain: 'Parole & Confiance', title: 'Prendre la parole avec calme en réunion', done: false },
        { id: 'd0-c5', domain: 'Lecture', title: '15 pages d’un essai inspirant', done: true },
        { id: 'd0-c6', domain: 'Création', title: 'Planifier les 3 priorités de la semaine', done: true },
      ],
    },
    {
      dayIndex: 1,
      shortLabel: 'Mar',
      dayNumber: '29',
      themeLabel: 'Thème du mardi',
      themeTitle: 'Discipline Douce',
      themeSubtitle: 'Avancer bloc par bloc sans dispersion.',
      challenges: [
        { id: 'd1-c1', domain: 'Spirituel', title: 'Lecture apaisée d’une sourate au matin', done: true },
        { id: 'd1-c2', domain: 'Corps', title: 'Étirements complets — 12 min', done: true },
        { id: 'd1-c3', domain: 'Mental', title: '5 min sans écran après Dhuhr', done: true },
        { id: 'd1-c4', domain: 'Parole & Confiance', title: 'Résumer une idée en 60 secondes', done: true },
        { id: 'd1-c5', domain: 'Lecture', title: '20 pages en fin d’après-midi', done: false },
        { id: 'd1-c6', domain: 'Création', title: 'Un bloc Focus de 45 min sans notification', done: true },
      ],
    },
    {
      dayIndex: 2,
      shortLabel: 'Mer',
      dayNumber: '30',
      themeLabel: 'Thème du mercredi',
      themeTitle: 'Clarté & Constance',
      themeSubtitle: "Un geste simple par domaine suffit pour entretenir l'élan.",
      challenges: BASE_CHALLENGES.map((c, idx) => ({
        id: `d2-c${idx + 1}`,
        domain: c.domain,
        title: c.title,
        done: idx === 0 || idx === 2 || idx === 5,
      })),
    },
    {
      dayIndex: 3,
      shortLabel: 'Jeu',
      dayNumber: '31',
      themeLabel: 'Thème du jeudi',
      themeTitle: 'Présence & Parole',
      themeSubtitle: "Écouter avec attention et s'exprimer avec justesse.",
      challenges: [
        { id: 'd3-c1', domain: 'Spirituel', title: 'Gratitude du soir avant Isha', done: false },
        { id: 'd3-c2', domain: 'Corps', title: 'Gainage & mobilité — 10 min', done: false },
        { id: 'd3-c3', domain: 'Mental', title: 'Cohérence cardiaque — 3 min', done: false },
        { id: 'd3-c4', domain: 'Parole & Confiance', title: 'Écouter sans interrompre pendant un échange', done: false },
        { id: 'd3-c5', domain: 'Lecture', title: 'Lire 20 pages avant Maghrib', done: false },
        { id: 'd3-c6', domain: 'Création', title: 'Finaliser une petite tâche en attente', done: false },
      ],
    },
    {
      dayIndex: 4,
      shortLabel: 'Ven',
      dayNumber: '01',
      themeLabel: 'Thème du vendredi',
      themeTitle: 'Gratitude & Lien',
      themeSubtitle: 'Soigner le spirituel et partager autour de soi.',
      challenges: [
        { id: 'd4-c1', domain: 'Spirituel', title: 'Recueillement et préparation tôt pour Jumuah', done: false },
        { id: 'd4-c2', domain: 'Corps', title: 'Marche tranquille en plein air (25 min)', done: false },
        { id: 'd4-c3', domain: 'Mental', title: 'Écrire 3 choses positives de la semaine', done: false },
        { id: 'd4-c4', domain: 'Parole & Confiance', title: 'Appeler un proche pour prendre des nouvelles', done: false },
        { id: 'd4-c5', domain: 'Lecture', title: 'Relire ses passages soulignés', done: false },
        { id: 'd4-c6', domain: 'Création', title: 'Ranger son espace de travail pour lundi', done: false },
      ],
    },
    {
      dayIndex: 5,
      shortLabel: 'Sam',
      dayNumber: '02',
      themeLabel: 'Thème du samedi',
      themeTitle: 'Énergie & Création',
      themeSubtitle: 'Libérer du temps pour le corps et les projets personnels.',
      challenges: [
        { id: 'd5-c1', domain: 'Spirituel', title: 'Moment calme de méditation au lever', done: false },
        { id: 'd5-c2', domain: 'Corps', title: 'Séance sport complète — 30 min', done: false },
        { id: 'd5-c3', domain: 'Mental', title: 'Demi-journée sans réseaux sociaux', done: false },
        { id: 'd5-c4', domain: 'Parole & Confiance', title: 'Partager un apprentissage avec un ami', done: false },
        { id: 'd5-c5', domain: 'Lecture', title: '30 pages de lecture plaisir', done: false },
        { id: 'd5-c6', domain: 'Création', title: 'Session créative libre de 60 min', done: false },
      ],
    },
    {
      dayIndex: 6,
      shortLabel: 'Dim',
      dayNumber: '03',
      themeLabel: 'Thème du dimanche',
      themeTitle: 'Bilan & Repos',
      themeSubtitle: 'Observer la semaine sans jugement et préparer lundi.',
      challenges: [
        { id: 'd6-c1', domain: 'Spirituel', title: 'Prières apaisées & lecture de fin de semaine', done: false },
        { id: 'd6-c2', domain: 'Corps', title: 'Étirements doux & hydratation', done: false },
        { id: 'd6-c3', domain: 'Mental', title: 'Compléter le bilan du dimanche', done: false },
        { id: 'd6-c4', domain: 'Parole & Confiance', title: 'Exprimer une gratitude sincère à la famille', done: false },
        { id: 'd6-c5', domain: 'Lecture', title: 'Préparer le livre de la semaine suivante', done: false },
        { id: 'd6-c6', domain: 'Création', title: 'Choisir les 3 objectifs phares de lundi', done: false },
      ],
    },
  ],
  selectedProgramDay: 2,
  readWisdomPowerIds: [],
  readWisdomFriendsIds: [],
  readHabitChapterIds: [],
  lastHabitChapterIndex: 0,
  soundEnabled: true,
  vibrationEnabled: true,
  notificationsEnabled: false,
  darkMode: false,
  sundayNote: 'Les créneaux après Dhuhr fonctionnent le mieux pour la lecture.',
  rewards: [
    {
      id: 'rw1',
      title: 'Soirée lecture au calme',
      targetDays: 14,
      claimed: false,
      icon: 'gift',
    },
    {
      id: 'rw2',
      title: 'Nouveau carnet papier',
      targetDays: 21,
      claimed: false,
      icon: 'coffee',
    },
  ],
  books: [
    {
      id: 'bk1',
      title: 'Deep Work',
      author: 'Cal Newport',
      currentPage: 142,
      totalPages: 280,
      finished: false,
    },
    {
      id: 'bk2',
      title: 'Un rien peut tout changer',
      author: 'James Clear',
      currentPage: 320,
      totalPages: 320,
      finished: true,
    },
    {
      id: 'bk3',
      title: 'Les 48 lois du pouvoir',
      author: 'Robert Greene',
      currentPage: 452,
      totalPages: 452,
      finished: true,
    },
    {
      id: 'bk4',
      title: 'Comment se faire des amis',
      author: 'Dale Carnegie',
      currentPage: 256,
      totalPages: 256,
      finished: true,
    },
    {
      id: 'bk5',
      title: 'Méditer, jour après jour',
      author: 'Christophe André',
      currentPage: 304,
      totalPages: 304,
      finished: true,
    },
    {
      id: 'bk6',
      title: 'L’alchimiste',
      author: 'Paulo Coelho',
      currentPage: 192,
      totalPages: 192,
      finished: true,
    },
  ],
  badges: [
    { id: 'b1', label: 'Cap 70 %', description: 'Valider 7 journées au-dessus de 70 %.', unlocked: true, icon: 'verified' },
    { id: 'b2', label: 'Fajr 7 j', description: 'Accomplir une intention après Fajr 7 jours de suite.', unlocked: true, icon: 'sunrise' },
    { id: 'b3', label: 'Focus 45', description: 'Terminer une session de travail profond de 45 min.', unlocked: true, icon: 'timer' },
    { id: 'b4', label: 'Série 21 j', description: 'Maintenir le cap pendant 21 jours.', unlocked: false, icon: 'flame' },
    { id: 'b5', label: 'Lecteur assidu', description: 'Lire 10 livres complets.', unlocked: false, icon: 'book' },
    { id: 'b6', label: 'Souffle calme', description: 'Compléter 10 sessions de respiration guidée.', unlocked: false, icon: 'heart' },
    { id: 'b7', label: 'Voix posée', description: 'Valider 15 défis Parole & Confiance.', unlocked: false, icon: 'mic' },
    { id: 'b8', label: 'Corps régulier', description: 'Tenir 4 semaines d’exercices.', unlocked: false, icon: 'dumbbell' },
    { id: 'b9', label: 'Bâtisseur', description: 'Atteindre le niveau 10.', unlocked: false, icon: 'award' },
  ],
  weeklyHistory: [85, 75, 60, 60, 90, 72, 80],
  monthlyHistory: [74, 79, 85, 82],
  domainBaseStats: {
    Spirituel: 88,
    Création: 84,
    Lecture: 76,
    Mental: 72,
    Corps: 65,
    'Parole & Confiance': 60,
  },
};

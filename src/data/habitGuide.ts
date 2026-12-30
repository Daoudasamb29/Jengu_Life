import type { DomainName, PrayerName } from '../types';

export interface HabitGuideChapter {
  id: string;
  number: number;
  partLabel: string;
  title: string;
  summary: string;
  takeaways: string[];
  exerciseTitle: string;
  exerciseTask: string;
  exerciseDescription: string;
  domain: DomainName;
  suggestedPrayer: PrayerName;
  durationMin: number;
}

export const HABIT_GUIDE_PARTS = [
  'Fondements',
  '1re Loi · Rendre évident',
  '2e Loi · Rendre attrayant',
  '3e Loi · Rendre facile',
  '4e Loi · Rendre satisfaisant',
  'Maîtrise avancée',
] as const;

export const HABIT_GUIDE_CHAPTERS: HabitGuideChapter[] = [
  // Fondements (1-3)
  {
    id: 'hg-01',
    number: 1,
    partLabel: 'Fondements',
    title: 'La force des petits ajustements quotidiens',
    summary:
      "Un changement durable ne naît pas d'un grand bouleversement isolé, mais de légères améliorations répétées chaque jour. À court terme, l'effet semble discret ; sur plusieurs mois, l'écart devient considérable.",
    takeaways: [
      'Un progrès modeste et régulier vaut mieux qu’un effort intense mais éphémère.',
      'Les résultats arrivent souvent avec un décalage : la persévérance précède la preuve visible.',
      'Concentrez-vous sur la trajectoire que vos habitudes dessinent plutôt que sur la note du jour.',
    ],
    exerciseTitle: 'Choisir un geste de 1 %',
    exerciseDescription:
      "Sélectionnez une habitude déjà présente dans votre journée et améliorez-la légèrement (une page de plus, deux minutes de calme en plus).",
    exerciseTask: 'Améliorer une habitude de 1 %',
    domain: 'Mental',
    suggestedPrayer: 'Dhuhr',
    durationMin: 10,
  },
  {
    id: 'hg-02',
    number: 2,
    partLabel: 'Fondements',
    title: 'Construire à partir de votre identité',
    summary:
      "Au lieu de viser uniquement un résultat ponctuel, ancrez vos routines dans la personne que vous souhaitez devenir. Chaque petite action réussie agit comme un vote concret pour cette nouvelle identité.",
    takeaways: [
      'Un objectif fixe une ligne d’arrivée ; une identité guide vos choix quotidiens.',
      'N’attendez pas la perfection : une majorité de petits gestes cohérents suffit à transformer votre regard sur vous-même.',
      'Demandez-vous face à une décision : que ferait une personne sereine, disciplinée ou attentive ?',
    ],
    exerciseTitle: 'Formuler une phrase d’identité',
    exerciseDescription:
      'Écrivez une phrase simple décrivant la personne que vous cultivez cette semaine et posez une micro-action qui la prouve dès aujourd’hui.',
    exerciseTask: 'Écrire ma phrase d’identité du jour',
    domain: 'Spirituel',
    suggestedPrayer: 'Fajr',
    durationMin: 5,
  },
  {
    id: 'hg-03',
    number: 3,
    partLabel: 'Fondements',
    title: 'Comprendre la boucle d’une habitude',
    summary:
      "Toute routine suit un enchaînement simple en quatre temps : un signal attire votre attention, une envie vous pousse à agir, une réponse accomplit le geste, puis une récompense donne envie de recommencer.",
    takeaways: [
      'Sans signal clair, une bonne intention s’oublie vite dans le tumulte de la journée.',
      'Réduire la friction rend la réponse immédiate ; augmenter la satisfaction consolide la répétition.',
      'Pour corriger une mauvaise habitude, il suffit d’inverser ces quatre leviers.',
    ],
    exerciseTitle: 'Repérer une boucle actuelle',
    exerciseDescription:
      'Observez une habitude du jour et notez rapidement ce qui la déclenche, ce que vous ressentez et ce que vous en retirez.',
    exerciseTask: 'Observer une boucle d’habitude du jour',
    domain: 'Mental',
    suggestedPrayer: 'Dhuhr',
    durationMin: 10,
  },

  // 1re Loi · Rendre évident (4-7)
  {
    id: 'hg-04',
    number: 4,
    partLabel: '1re Loi · Rendre évident',
    title: 'Prendre conscience de ses automatismes',
    summary:
      "Nous répétons chaque jour de nombreux gestes sans même y réfléchir. Mettre en lumière vos habitudes actuelles, sans jugement, est le point de départ pour décider lesquelles garder ou ajuster.",
    takeaways: [
      'Faites un inventaire honnête de votre journée, du réveil jusqu’au coucher.',
      'Nommer une action à voix haute aide à reprendre la main avant de la faire par réflexe.',
      'Un constat calme permet de progresser bien plus vite que le reproche.',
    ],
    exerciseTitle: 'Bilan rapide de 5 habitudes',
    exerciseDescription:
      'Listez cinq actions que vous faites machinalement entre le matin et le soir, puis classez-les en utiles, neutres ou à alléger.',
    exerciseTask: 'Inventorier 5 habitudes automatiques',
    domain: 'Mental',
    suggestedPrayer: 'Fajr',
    durationMin: 10,
  },
  {
    id: 'hg-05',
    number: 5,
    partLabel: '1re Loi · Rendre évident',
    title: 'Ancrer une intention et empiler les routines',
    summary:
      "Une intention précise indique quand et où agir. L'empilement consiste à rattacher une nouvelle habitude juste après un repère déjà solide de votre journée, comme une des cinq prières.",
    takeaways: [
      'Précisez toujours le moment exact et le lieu plutôt qu’un vague souhait.',
      'Utilisez vos repères fixes (prières, repas, lever) comme tremplins naturels.',
      'Choisissez une nouvelle action courte pour que la transition reste fluide.',
    ],
    exerciseTitle: 'Créer un enchaînement prière + action',
    exerciseDescription:
      'Complétez la formule : « Juste après [prière], je vais [action simple] pendant [durée courte]. » Appliquez-la aujourd’hui.',
    exerciseTask: 'Tester un enchaînement après prière',
    domain: 'Spirituel',
    suggestedPrayer: 'Fajr',
    durationMin: 10,
  },
  {
    id: 'hg-06',
    number: 6,
    partLabel: '1re Loi · Rendre évident',
    title: 'Aménager un environnement qui aide',
    summary:
      "Notre cadre influence fortement nos choix, souvent plus que notre motivation du moment. Placez ce que vous voulez utiliser à portée de vue et associez chaque espace à un usage clair.",
    takeaways: [
      'Rendez visibles les repères des bonnes habitudes (livre sur le bureau, tapis prêt).',
      'Réservez si possible un coin précis au travail calme ou à la lecture pour conditionner l’esprit.',
      'Un espace rangé diminue les distractions et facilite le démarrage.',
    ],
    exerciseTitle: 'Préparer un indice visuel',
    exerciseDescription:
      'Placez ce soir ou maintenant un objet utile bien en évidence (livre ouvert, carnet, bouteille d’eau) pour déclencher la bonne action sans effort.',
    exerciseTask: 'Préparer un indice visuel sur mon bureau',
    domain: 'Création',
    suggestedPrayer: 'Dhuhr',
    durationMin: 10,
  },
  {
    id: 'hg-07',
    number: 7,
    partLabel: '1re Loi · Rendre évident',
    title: 'Réduire les tentations plutôt que résister',
    summary:
      "Les personnes régulières ne luttent pas sans cesse contre la tentation : elles s'organisent pour y être exposées moins souvent. Retirer le déclencheur demande moins d'énergie que résister toute la journée.",
    takeaways: [
      'Éloignez le téléphone de votre espace de lecture ou de travail profond.',
      'Coupez les notifications non essentielles pour préserver votre attention.',
      'La maîtrise de soi est plus simple lorsque le cadre travaille pour vous.',
    ],
    exerciseTitle: 'Écarter une distraction',
    exerciseDescription:
      'Pendant votre prochain bloc de 25 minutes, placez votre téléphone dans une autre pièce ou en mode silencieux hors de vue.',
    exerciseTask: 'Bloc 25 min sans téléphone visible',
    domain: 'Lecture',
    suggestedPrayer: 'Dhuhr',
    durationMin: 25,
  },

  // 2e Loi · Rendre attrayant (8-10)
  {
    id: 'hg-08',
    number: 8,
    partLabel: '2e Loi · Rendre attrayant',
    title: 'Associer l’effort à un plaisir immédiat',
    summary:
      "Nous revenons naturellement vers les actions qui nous procurent une sensation agréable. Coupler une tâche nécessaire avec une activité appréciée rend le démarrage nettement plus simple.",
    takeaways: [
      'Gardez un petit plaisir sain (thé, musique douce, pause calme) pour accompagner une tâche exigeante.',
      'Respectez un ordre simple : d’abord l’action utile, ensuite la récompense choisie.',
      'Créez une ambiance apaisante autour de vos routines importantes.',
    ],
    exerciseTitle: 'Associer un rituel agréable',
    exerciseDescription:
      'Accompagnez votre prochaine session de lecture ou de création d’une boisson chaude ou d’un instant de calme préparé exprès.',
    exerciseTask: 'Rituel agréable avant ma session Focus',
    domain: 'Création',
    suggestedPrayer: 'Dhuhr',
    durationMin: 20,
  },
  {
    id: 'hg-09',
    number: 9,
    partLabel: '2e Loi · Rendre attrayant',
    title: 'S’appuyer sur son entourage',
    summary:
      "Nos habitudes reflètent souvent celles des personnes que nous fréquentons ou admirons. S'entourer de modèles calmes et encourageants rend la discipline normale et partageable.",
    takeaways: [
      'Cherchez un proche ou un petit groupe qui partage un objectif sain avec vous.',
      'Parler de ses engagements à une personne bienveillante renforce la constance.',
      'Inspirez-vous d’exemples concrets pour élever doucement vos standards.',
    ],
    exerciseTitle: 'Partager une intention utile',
    exerciseDescription:
      'Échangez quelques mots avec un ami ou un proche sur un livre lu ou une habitude que vous entretenez cette semaine.',
    exerciseTask: 'Partager un objectif avec un proche',
    domain: 'Parole & Confiance',
    suggestedPrayer: 'Maghrib',
    durationMin: 10,
  },
  {
    id: 'hg-10',
    number: 10,
    partLabel: '2e Loi · Rendre attrayant',
    title: 'Changer de regard sur une tâche exigeante',
    summary:
      "Un même effort paraît lourd ou stimulant selon les mots que vous utilisez. Passer de « je dois faire » à « j'ai la chance de construire » réduit la résistance intérieure.",
    takeaways: [
      'Mettez en avant le bénéfice réel que la tâche apporte à votre santé, votre calme ou vos projets.',
      'Créez un court rituel de motivation (respiration, intention claire) avant un moment difficile.',
      'Rappelez-vous qu’une action inconfortable aujourd’hui allège demain.',
    ],
    exerciseTitle: 'Reformuler une tâche du jour',
    exerciseDescription:
      'Prenez la tâche que vous repoussez le plus aujourd’hui et écrivez en une phrase ce qu’elle vous permet d’améliorer.',
    exerciseTask: 'Reformuler une tâche difficile positivement',
    domain: 'Mental',
    suggestedPrayer: 'Asr',
    durationMin: 5,
  },

  // 3e Loi · Rendre facile (11-14)
  {
    id: 'hg-11',
    number: 11,
    partLabel: '3e Loi · Rendre facile',
    title: 'Privilégier la répétition à la préparation',
    summary:
      "Planifier rassure, mais seule l'action répétée ancre réellement une habitude. Une ébauche imparfaite exécutée régulièrement forme un réflexe beaucoup plus vite qu'un plan idéal remis à plus tard.",
    takeaways: [
      'Fixez-vous une cadence réaliste que vous pouvez tenir même les jours chargés.',
      'Ne confondez pas se préparer à agir et agir concrètement.',
      'Chaque répétition allège l’effort mental nécessaire la fois suivante.',
    ],
    exerciseTitle: 'Passer à l’action sans sur-planifier',
    exerciseDescription:
      'Choisissez un projet en attente et réalisez immédiatement une petite étape concrète pendant 15 minutes.',
    exerciseTask: 'Avancer 15 min sur une tâche concrète',
    domain: 'Création',
    suggestedPrayer: 'Dhuhr',
    durationMin: 15,
  },
  {
    id: 'hg-12',
    number: 12,
    partLabel: '3e Loi · Rendre facile',
    title: 'Réduire la friction au maximum',
    summary:
      "Nous choisissons spontanément le chemin le moins coûteux en effort. Préparer ses affaires à l'avance simplifie les bonnes actions, tandis qu'ajouter quelques obstacles freine les distractions.",
    takeaways: [
      'Supprimez les petites étapes inutiles avant de commencer (tenue de sport prête, document ouvert).',
      'Ajoutez au contraire une étape de friction aux habitudes que vous voulez limiter.',
      'Préparer l’environnement pour demain est un cadeau offert à votre énergie matinale.',
    ],
    exerciseTitle: 'Préparer son matériel à l’avance',
    exerciseDescription:
      'Préparez dès maintenant ce qu’il vous faudra pour votre prochaine séance de sport ou de lecture (tenue, livre, verre d’eau).',
    exerciseTask: 'Préparer le matériel de ma prochaine séance',
    domain: 'Corps',
    suggestedPrayer: 'Asr',
    durationMin: 10,
  },
  {
    id: 'hg-13',
    number: 13,
    partLabel: '3e Loi · Rendre facile',
    title: 'Appliquer la règle des deux minutes',
    summary:
      "Une nouvelle habitude devrait pouvoir démarrer en moins de deux minutes. Avant de viser une longue séance, maîtrisez d'abord l'art de vous présenter et de commencer.",
    takeaways: [
      'Transformez « lire un chapitre » en « lire une page » pour vaincre l’inertie.',
      'Une petite entrée réussie lance souvent naturellement une session plus longue.',
      'Il faut d’abord stabiliser une habitude avant de chercher à l’optimiser.',
    ],
    exerciseTitle: 'Démarrer en version 2 minutes',
    exerciseDescription:
      'Ouvrez votre livre, faites deux minutes d’étirements ou écrivez trois phrases sans vous mettre de pression sur la suite.',
    exerciseTask: 'Session de démarrage de 2 minutes',
    domain: 'Lecture',
    suggestedPrayer: 'Dhuhr',
    durationMin: 5,
  },
  {
    id: 'hg-14',
    number: 14,
    partLabel: '3e Loi · Rendre facile',
    title: 'Sécuriser ses choix une fois pour toutes',
    summary:
      "Certaines décisions ponctuelles produisent des effets durables : bloquer un créneau fixe dans l'agenda, supprimer une application chronophage ou programmer un rappel calme.",
    takeaways: [
      'Un engagement unique pris à tête reposée évite de renégocier chaque jour.',
      'Automatisez ce qui peut l’être (alarmes douces, rappels, rangement récurrent).',
      'Faites en sorte qu’il soit plus simple de respecter votre routine que de l’oublier.',
    ],
    exerciseTitle: 'Poser un engagement simple',
    exerciseDescription:
      'Activez une alarme douce ou réservez un créneau fixe pour l’une de vos priorités de demain.',
    exerciseTask: 'Programmer un rappel fixe pour demain',
    domain: 'Mental',
    suggestedPrayer: 'Maghrib',
    durationMin: 5,
  },

  // 4e Loi · Rendre satisfaisant (15-17)
  {
    id: 'hg-15',
    number: 15,
    partLabel: '4e Loi · Rendre satisfaisant',
    title: 'Valoriser la réussite dès aujourd’hui',
    summary:
      "Le cerveau retient mieux ce qui procure une satisfaction immédiate. Puisque les bénéfices d'une bonne habitude sont parfois lointains, offrez-vous une petite marque de reconnaissance tout de suite.",
    takeaways: [
      'Cocher une tâche validée crée un signal clair d’avancement.',
      'Choisissez des récompenses immédiates qui restent alignées avec la personne que vous bâtissez.',
      'Célébrez la régularité plutôt que la performance exceptionnelle.',
    ],
    exerciseTitle: 'Célébrer un geste validé',
    exerciseDescription:
      'Prenez trente secondes après une tâche accomplie pour savourer le travail fait et noter votre progrès du jour.',
    exerciseTask: 'Savourer une réussite du jour (2 min)',
    domain: 'Spirituel',
    suggestedPrayer: 'Maghrib',
    durationMin: 5,
  },
  {
    id: 'hg-16',
    number: 16,
    partLabel: '4e Loi · Rendre satisfaisant',
    title: 'Suivre sa série sans casser le rythme',
    summary:
      "Voir ses progrès alignés sur une semaine motive naturellement à continuer. Gardez toutefois une règle bienveillante : si un imprévu coupe votre lancée, reprenez simplement dès le lendemain.",
    takeaways: [
      'Un suivi visuel simple (comme le seuil de 70 %) maintient le cap sans rigidité.',
      'Ne ratez jamais deux jours de suite : un écart isolé ne gâche rien.',
      'Les jours de faible énergie, une version allégée maintient la chaîne active.',
    ],
    exerciseTitle: 'Vérifier mon cap des 70 %',
    exerciseDescription:
      'Consultez votre anneau dans Aujourd’hui et validez une petite tâche pour sécuriser votre série du jour.',
    exerciseTask: 'Consolider ma série du jour (Cap 70 %)',
    domain: 'Corps',
    suggestedPrayer: 'Asr',
    durationMin: 15,
  },
  {
    id: 'hg-17',
    number: 17,
    partLabel: '4e Loi · Rendre satisfaisant',
    title: 'Se doter d’un engagement clair',
    summary:
      "Nos bonnes résolutions tiennent mieux lorsqu'elles engagent notre parole. Un simple contrat personnel ou le soutien d'une personne de confiance rend le suivi plus tangible.",
    takeaways: [
      'Écrire un engagement précis clarifie ce que vous attendez de vous-même.',
      'Rendre compte brièvement chaque semaine encourage l’honnêteté.',
      'Restez mesuré : le but est de vous soutenir, jamais de vous punir.',
    ],
    exerciseTitle: 'Rédiger un mini-engagement',
    exerciseDescription:
      'Écrivez dans votre bilan du dimanche la promesse réaliste que vous voulez tenir sur les 7 prochains jours.',
    exerciseTask: 'Rédiger mon engagement de la semaine',
    domain: 'Parole & Confiance',
    suggestedPrayer: 'Isha',
    durationMin: 10,
  },

  // Maîtrise avancée (18-20)
  {
    id: 'hg-18',
    number: 18,
    partLabel: 'Maîtrise avancée',
    title: 'Aligner ses habitudes avec ses forces',
    summary:
      "La constance devient beaucoup plus naturelle lorsque vous choisissez des méthodes adaptées à votre tempérament. Explorez plusieurs approches jusqu'à trouver le rythme où vous progressez avec le plus d'aisance.",
    takeaways: [
      'Un créneau matinal convient à certains, l’après-midi à d’autres : observez votre énergie réelle.',
      'Adaptez vos formats d’effort plutôt que de copier exactement la routine d’un autre.',
      'Trouvez le domaine où votre curiosité se renouvelle naturellement.',
    ],
    exerciseTitle: 'Identifier mon meilleur créneau',
    exerciseDescription:
      'Notez à quel moment de la journée (après Fajr, Dhuhr ou Asr) votre concentration est la plus naturelle.',
    exerciseTask: 'Repérer mon créneau d’énergie optimal',
    domain: 'Mental',
    suggestedPrayer: 'Dhuhr',
    durationMin: 5,
  },
  {
    id: 'hg-19',
    number: 19,
    partLabel: 'Maîtrise avancée',
    title: 'Trouver le juste niveau de défi',
    summary:
      "La motivation s'épanouit lorsque la tâche n'est ni trop simple (ennui) ni trop ambitieuse (découragement). Avancez juste un cran au-dessus de votre zone habituelle.",
    takeaways: [
      'L’ennui est souvent le vrai adversaire de la constance sur le long terme.',
      'Montrez-vous fidèle à votre routine même quand l’enthousiasme du début s’apaise.',
      'Ajustez légèrement la difficulté lorsque le geste devient trop facile.',
    ],
    exerciseTitle: 'Ajuster un défi d’un cran',
    exerciseDescription:
      'Ajoutez un léger défi à une routine déjà acquise (2 pages de plus, 1 série supplémentaire, lecture à voix haute).',
    exerciseTask: 'Relever légèrement une routine acquise',
    domain: 'Parole & Confiance',
    suggestedPrayer: 'Asr',
    durationMin: 15,
  },
  {
    id: 'hg-20',
    number: 20,
    partLabel: 'Maîtrise avancée',
    title: 'Réviser et affiner ses habitudes dans la durée',
    summary:
      "Une habitude libère de l'énergie, mais une pratique maîtrisée demande aussi des temps de recul. Un bilan calme permet d'ajuster vos routines à votre vie actuelle sans vous figer.",
    takeaways: [
      'Faites un court point chaque semaine pour voir ce qui fonctionne et ce qui coince.',
      'Abandonnez sans regret les objectifs devenus inutiles pour garder votre attention disponible.',
      'Évoluez par touches régulières : la constance souple bat la rigidité.',
    ],
    exerciseTitle: 'Faire un point hebdomadaire calme',
    exerciseDescription:
      'Passez 5 minutes dans Progrès pour relire votre bilan du dimanche et choisir une seule priorité pour la semaine suivante.',
    exerciseTask: 'Faire mon point hebdomadaire dans Progrès',
    domain: 'Lecture',
    suggestedPrayer: 'Isha',
    durationMin: 10,
  },
];

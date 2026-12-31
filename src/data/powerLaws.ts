export interface PowerLawEntry {
  id: string;
  number: number;
  badge: string;
  title: string;
  explain: string;
  action: string;
}

export interface FriendsPrincipleEntry {
  id: string;
  number: number;
  badge: string;
  title: string;
  explain: string;
  action: string;
}

export const POWER_LAWS_NOTE =
  'D’après les idées du livre de Robert Greene, reformulées avec nos mots. Les conseils proposent une voie constructive et honnête.';

export const FRIENDS_PRINCIPLES_NOTE =
  'D’après les idées du livre de Dale Carnegie, reformulées avec nos mots. Ce n’est pas le texte du livre.';

export const POWER_LAWS: PowerLawEntry[] = [
  {
    id: 'loi-1',
    number: 1,
    badge: '48 Lois du Pouvoir · Loi n°1',
    title: 'Ne pas éclipser ton supérieur',
    explain:
      'Celui qui se sent dépassé ou mis dans l’ombre finit par se méfier, même sans mauvaise intention de ta part. Reconnaître la légitimité et l’expérience de tes responsables ou aînés crée un climat de confiance où ton talent est encouragé plutôt que craint.',
    action:
      'Lors de ton prochain échange avec un responsable ou un aîné, reconnais et valorise d’abord une de ses idées avant de proposer la tienne.',
  },
  {
    id: 'loi-2',
    number: 2,
    badge: '48 Lois du Pouvoir · Loi n°2',
    title: 'Ne pas tout miser sur l’amitié',
    explain:
      'L’affection sincère est précieuse dans la vie, mais elle ne garantit jamais la rigueur, la compétence ni l’organisation dans un projet. Confier un rôle sensible uniquement par sympathie expose la relation autant que le résultat.',
    action:
      'Pour tes projets sérieux, choisis tes partenaires d’abord sur leur sérieux, leur fiabilité et leurs preuves concrètes, tout en gardant des relations chaleureuses.',
  },
  {
    id: 'loi-3',
    number: 3,
    badge: '48 Lois du Pouvoir · Loi n°3',
    title: 'Garder ses projets discrets',
    explain:
      'Un plan annoncé trop tôt s’expose aux doutes, aux distractions et aux blocages avant même d’avoir pris forme. La discrétion protège ton énergie et ta concentration le temps de bâtir quelque chose de solide.',
    action:
      'Avance calmement sur ton projet en cours et attends qu’il soit concret et prêt avant de l’annoncer, sans jamais mentir ni te cacher.',
  },
  {
    id: 'loi-4',
    number: 4,
    badge: '48 Lois du Pouvoir · Loi n°4',
    title: 'Parler peu',
    explain:
      'Trop de mots diluent la force de ton message et augmentent le risque de dire une parole maladroite ou inutile. Une parole sobre et précise montre ta maîtrise et donne immédiatement plus de poids à ce que tu exprimes.',
    action:
      'Aujourd’hui, dans une conversation importante, dis l’essentiel en quelques phrases claires, puis laisse un silence et écoute vraiment l’autre.',
  },
  {
    id: 'loi-5',
    number: 5,
    badge: '48 Lois du Pouvoir · Loi n°5',
    title: 'Protéger sa réputation',
    explain:
      'Ta réputation arrive dans la pièce avant toi et façonne la confiance qu’on t’accorde d’entrée. Elle se construit lentement par la constance de tes actes et se fragilise vite dès que la parole donnée n’est plus respectée.',
    action:
      'Tiens chacun de tes engagements du jour, même les plus modestes : une heure annoncée, un message promis ou une petite tâche annoncée.',
  },
  {
    id: 'loi-6',
    number: 6,
    badge: '48 Lois du Pouvoir · Loi n°6',
    title: 'Se rendre visible',
    explain:
      'Le travail accompli dans l’ombre totale finit trop souvent par être oublié ou sous-estimé. Partager sobrement ce que tu réalises permet aux autres de comprendre ta valeur sans jamais tomber dans la vantardise.',
    action:
      'Prends l’habitude de montrer au moins une réalisation concrète par semaine (un résultat, une avancée ou un prototype utile).',
  },
  {
    id: 'loi-7',
    number: 7,
    badge: '48 Lois du Pouvoir · Loi n°7',
    title: 'S’approprier le travail des autres',
    explain:
      'Cette loi rappelle que s’appuyer sur les compétences des autres décuple ce qu’on peut accomplir. Mais sur le long terme, la confiance et le respect naissent uniquement lorsque chacun voit sa contribution reconnue avec justice.',
    action:
      'Fais-toi aider sur les tâches où d’autres excellent, et cite toujours clairement le nom et l’apport de chaque personne qui a contribué.',
  },
  {
    id: 'loi-8',
    number: 8,
    badge: '48 Lois du Pouvoir · Loi n°8',
    title: 'Attirer l’autre sur son terrain',
    explain:
      'Celui qui choisit le cadre de la discussion, du rendez-vous ou de la démonstration garde naturellement l’initiative. En préparant un contexte où tu es serein et compétent, l’échange gagne en clarté et en assurance.',
    action:
      'Propose une démonstration, un support ou un lieu que tu maîtrises bien pour présenter une idée importante.',
  },
  {
    id: 'loi-9',
    number: 9,
    badge: '48 Lois du Pouvoir · Loi n°9',
    title: 'Prouver par les actes',
    explain:
      'Un débat verbal gagné par la force des arguments laisse souvent de la rancune chez celui qui a perdu. À l’inverse, une preuve concrète convainc calmement, sans blesser l’ego ni prolonger les discussions stériles.',
    action:
      'Au lieu de débattre longtemps pour défendre ton idée aujourd’hui, prépare un petit exemple ou prototype concret qui montre qu’elle fonctionne.',
  },
  {
    id: 'loi-10',
    number: 10,
    badge: '48 Lois du Pouvoir · Loi n°10',
    title: 'Fuir les influences négatives',
    explain:
      'Les humeurs, le découragement et les habitudes des gens que tu fréquentes se transmettent presque sans que tu t’en rendes compte. Préserver ton entourage protège ta paix intérieure et ton élan quotidien.',
    action:
      'Passe davantage de temps avec des personnes qui t’élèvent et t’encouragent, sans jamais abandonner un vrai ami qui traverse une passe difficile.',
  },
  {
    id: 'loi-11',
    number: 11,
    badge: '48 Lois du Pouvoir · Loi n°11',
    title: 'Se rendre indispensable',
    explain:
      'On garde toujours près de soi la personne dont les compétences rendent la vie plus simple et plus sûre. Développer un savoir-faire rare et réellement utile t’apporte autonomie, respect et stabilité.',
    action:
      'Choisis une compétence utile pour ton entourage ou ton travail et consacre-lui un vrai bloc de pratique concentrée aujourd’hui.',
  },
  {
    id: 'loi-12',
    number: 12,
    badge: '48 Lois du Pouvoir · Loi n°12',
    title: 'Désarmer par la franchise choisie',
    explain:
      'Un geste sincère de générosité ou d’honnêteté fait immédiatement baisser la méfiance et ouvre le dialogue. La vraie franchise n’a pas besoin de calcul caché : elle apaise naturellement les tensions.',
    action:
      'Fais un geste généreux ou partage une attention honnête aujourd’hui, simplement pour aider, sans rien calculer en retour.',
  },
  {
    id: 'loi-13',
    number: 13,
    badge: '48 Lois du Pouvoir · Loi n°13',
    title: 'Parler à l’intérêt de l’autre',
    explain:
      'Les gens agissent beaucoup plus volontiers lorsqu’ils comprennent clairement ce qu’une proposition change positivement pour eux. Présenter uniquement ton propre besoin convainc rarement, même avec de la bonne volonté.',
    action:
      'Reformule ta prochaine demande en expliquant d’abord le bénéfice concret qu’elle apporte à ton interlocuteur en temps, clarté ou tranquillité.',
  },
  {
    id: 'loi-14',
    number: 14,
    badge: '48 Lois du Pouvoir · Loi n°14',
    title: 'S’informer sous couvert d’amitié',
    explain:
      'Comprendre les attentes et le contexte des autres est indispensable pour bien agir. Si cette loi met en garde contre l’espionnage dissimulé, l’écoute ouverte et curieuse offre des réponses bien plus fiables et respectueuses.',
    action:
      'Pose des questions simples et ouvertes en toute transparence pour mieux comprendre la situation, sans jamais fouiller ni espionner.',
  },
  {
    id: 'loi-15',
    number: 15,
    badge: '48 Lois du Pouvoir · Loi n°15',
    title: 'Neutraliser complètement l’adversaire',
    explain:
      'Un conflit réglé seulement en surface finit presque toujours par ressurgir au pire moment. Chercher à écraser quelqu’un entretient l’hostilité ; résoudre vraiment la cause du problème apporte une paix durable.',
    action:
      'Face à un désaccord, prends le temps de régler le fond du problème calmement pour tourner la page une bonne fois pour toutes, sans chercher à nuire.',
  },
  {
    id: 'loi-16',
    number: 16,
    badge: '48 Lois du Pouvoir · Loi n°16',
    title: 'Savoir se faire rare',
    explain:
      'Une disponibilité permanente habitue les autres à te considérer comme acquis et réduit peu à peu la valeur de ta présence et de ton temps. Des limites saines préservent à la fois ton respect et ta concentration.',
    action:
      'Ne réponds pas à chaque message dans la seconde : accorde-toi des créneaux calmes et reviens vers les autres avec une réponse posée.',
  },
  {
    id: 'loi-17',
    number: 17,
    badge: '48 Lois du Pouvoir · Loi n°17',
    title: 'Rester imprévisible',
    explain:
      'La routine trop rigide rend parfois nos démarches faciles à anticiper et étouffe notre créativité. Savoir surprendre par des idées neuves maintient l’intérêt, tout en gardant un caractère stable et digne de confiance.',
    action:
      'Apporte une petite touche originale ou inattendue dans une idée ou un projet aujourd’hui, tout en restant parfaitement fiable envers les gens.',
  },
  {
    id: 'loi-18',
    number: 18,
    badge: '48 Lois du Pouvoir · Loi n°18',
    title: 'Ne pas s’isoler',
    explain:
      'S’enfermer seul pour se protéger prive d’informations précieuses, de recul et de soutien humain. L’isolement nourrit souvent les doutes et amplifie les petits obstacles.',
    action:
      'Sors de ta bulle aujourd’hui : participe à un échange, va à une rencontre ou appelle quelqu’un de confiance pour prendre des nouvelles.',
  },
  {
    id: 'loi-19',
    number: 19,
    badge: '48 Lois du Pouvoir · Loi n°19',
    title: 'Savoir à qui on a affaire',
    explain:
      'Chacun possède sa sensibilité, son parcours et sa manière de réagir sous pression. Traiter tout le monde exactement de la même façon peut provoquer des malentendus inutiles ou blesser sans le vouloir.',
    action:
      'Avant de plaisanter, de donner un conseil ou de faire une critique, prends quelques instants pour observer l’humeur et le tempérament de ton interlocuteur.',
  },
  {
    id: 'loi-20',
    number: 20,
    badge: '48 Lois du Pouvoir · Loi n°20',
    title: 'Ne pas prendre parti trop vite',
    explain:
      'S’engager précipitamment dans un camp ou une promesse réduit ta liberté de mouvement et de jugement. Garder son indépendance d’esprit permet d’agir avec sagesse et de rester juste envers chacun.',
    action:
      'Si l’on te demande une réponse immédiate aujourd’hui, réfléchis tranquillement avant de dire oui — puis tiens pleinement ta parole.',
  },
  {
    id: 'loi-21',
    number: 21,
    badge: '48 Lois du Pouvoir · Loi n°21',
    title: 'Accepter de paraître moins savant',
    explain:
      'Les gens se détendent et partagent plus volontiers lorsqu’ils sentent leur compétence reconnue. Vouloir prouver sans cesse qu’on sait tout ferme les oreilles et empêche d’apprendre de l’expérience des autres.',
    action:
      'Aujourd’hui, demande sincèrement à quelqu’un de t’expliquer un sujet qu’il maîtrise, avec humilité et vraie curiosité.',
  },
  {
    id: 'loi-22',
    number: 22,
    badge: '48 Lois du Pouvoir · Loi n°22',
    title: 'Savoir céder',
    explain:
      'Résister obstinément quand le rapport de force est défavorable épuise tes ressources sans rien résoudre. Accepter un repli calme te laisse le temps de reprendre des forces et de mieux préparer la suite.',
    action:
      'Dans une situation où tu n’as pas l’avantage aujourd’hui, évite l’affrontement inutile : négocie avec calme, prends du recul et attends un moment plus favorable.',
  },
  {
    id: 'loi-23',
    number: 23,
    badge: '48 Lois du Pouvoir · Loi n°23',
    title: 'Concentrer ses forces',
    explain:
      'La dispersion fatigue l’esprit et empêche les projets importants d’aboutir réellement. Rassembler son attention sur une seule priorité à la fois produit des résultats nettement plus solides.',
    action:
      'Choisis un seul projet prioritaire aujourd’hui et avance-le jusqu’à une étape terminée avant d’en ouvrir un nouveau.',
  },
  {
    id: 'loi-24',
    number: 24,
    badge: '48 Lois du Pouvoir · Loi n°24',
    title: 'Maîtriser les codes',
    explain:
      'Le tact, la politesse et le respect des usages ouvrent des portes bien plus facilement que le talent seul. Savoir s’adapter avec naturel aux codes d’un lieu met tout le monde à l’aise.',
    action:
      'Soigne particulièrement trois repères simples aujourd’hui : sois parfaitement à l’heure, poli dans chaque échange et mesuré dans tes réactions.',
  },
  {
    id: 'loi-25',
    number: 25,
    badge: '48 Lois du Pouvoir · Loi n°25',
    title: 'Se réinventer',
    explain:
      'Tu n’es pas condamné à répéter les étiquettes ou les anciennes habitudes qu’on t’a attribuées par le passé. Reprendre la main sur son comportement et son image permet de grandir consciemment.',
    action:
      'Choisis une habitude que tu veux transformer ce mois-ci et pose dès aujourd’hui le premier petit geste qui incarne cette nouvelle version de toi.',
  },
  {
    id: 'loi-26',
    number: 26,
    badge: '48 Lois du Pouvoir · Loi n°26',
    title: 'Garder les mains propres',
    explain:
      'Cette loi évoque la tentation de rejeter ses erreurs sur les autres pour préserver son image. En réalité, fuir ses responsabilités finit toujours par se savoir et brise durablement la confiance.',
    action:
      'Si tu commets une erreur ou un oubli, assume-le directement et calmement, puis propose aussitôt une solution concrète pour le réparer.',
  },
  {
    id: 'loi-27',
    number: 27,
    badge: '48 Lois du Pouvoir · Loi n°27',
    title: 'Créer des fidèles',
    explain:
      'Les êtres humains ont profondément besoin de sens, de repères et d’un projet auquel appartenir. Plutôt que de jouer sur les illusions, fédérer autour de valeurs vraies inspire un engagement sincère.',
    action:
      'Si tu mènes une idée ou une équipe, rassemble les autres autour d’un objectif clair, utile et honnête, sans rien enjoliver artificiellement.',
  },
  {
    id: 'loi-28',
    number: 28,
    badge: '48 Lois du Pouvoir · Loi n°28',
    title: 'Agir avec audace',
    explain:
      'L’hésitation prolongée se ressent immédiatement et fait douter les autres comme soi-même. Une action décidée, même imparfaite, crée un élan qui clarifie souvent la route mieux que mille réflexions.',
    action:
      'Repère le message ou la petite décision courageuse que tu repousses depuis plusieurs jours et envoie-le calmement aujourd’hui.',
  },
  {
    id: 'loi-29',
    number: 29,
    badge: '48 Lois du Pouvoir · Loi n°29',
    title: 'Prévoir jusqu’à la fin',
    explain:
      'Sans vision claire de l’arrivée, le moindre imprévu dévie ton parcours et fait perdre du temps. Imaginer à l’avance les étapes et les obstacles permet de garder le cap avec sérénité.',
    action:
      'Prends cinq minutes pour écrire noir sur blanc le résultat précis que tu veux atteindre sur ton projet principal, ainsi que les deux obstacles probables.',
  },
  {
    id: 'loi-30',
    number: 30,
    badge: '48 Lois du Pouvoir · Loi n°30',
    title: 'Faire paraître l’effort léger',
    explain:
      'L’aisance inspire naturellement confiance, parce qu’elle révèle une vraie préparation derrière le calme. Montrer la panique ou la fatigue donne l’impression que la tâche te dépasse.',
    action:
      'Répète ou relis calmement ton travail avant de le présenter pour avancer avec fluidité, naturel et tranquillité.',
  },
  {
    id: 'loi-31',
    number: 31,
    badge: '48 Lois du Pouvoir · Loi n°31',
    title: 'Cadrer les choix',
    explain:
      'Celui qui structure clairement les options aide tout le monde à décider plus vite et avec moins d’hésitation. Des propositions trop vagues paralysent la discussion et génèrent de la confusion.',
    action:
      'Lorsque tu soumets une proposition, présente deux solutions claires et honnêtes, en laissant toujours à l’autre la liberté de refuser ou d’ajuster.',
  },
  {
    id: 'loi-32',
    number: 32,
    badge: '48 Lois du Pouvoir · Loi n°32',
    title: 'Toucher l’imaginaire',
    explain:
      'Les gens se mobilisent rarement pour de simples listes de contraintes : ils ont besoin d’entrevoir une possibilité inspirante. Donner du relief à une vision motive bien mieux que la pression.',
    action:
      'Décris un avenir concret et positif que ton projet rend possible, tout en restant parfaitement honnête et sans promettre l’impossible.',
  },
  {
    id: 'loi-33',
    number: 33,
    badge: '48 Lois du Pouvoir · Loi n°33',
    title: 'Repérer le point sensible',
    explain:
      'Chaque personne porte en elle un besoin profond, une inquiétude ou un désir particulier. Savoir l’écouter et le reconnaître permet de créer un lien vrai — à condition d’en faire un levier d’aide et jamais d’exploitation.',
    action:
      'Écoute attentivement ce qui préoccupe vraiment une personne de ton entourage afin de l’aider concrètement, avec bienveillance et respect.',
  },
  {
    id: 'loi-34',
    number: 34,
    badge: '48 Lois du Pouvoir · Loi n°34',
    title: 'Se comporter avec dignité',
    explain:
      'Les autres finissent souvent par te traiter à la hauteur de l’estime et de la tenue que tu t’accordes toi-même. Se rabaisser en permanence invite au manque de respect, alors que le calme digne impose la considération.',
    action:
      'Tiens-toi droit, parle avec calme et respect, et ose fixer un prix ou une limite juste qui honore réellement la valeur de ton travail.',
  },
  {
    id: 'loi-35',
    number: 35,
    badge: '48 Lois du Pouvoir · Loi n°35',
    title: 'Choisir le bon moment',
    explain:
      'La précipitation coûte cher : même une excellente idée lancée quand l’autre est pressé ou fermé risque d’être rejetée. La patience stratégique multiplie les chances d’être entendu.',
    action:
      'Avant d’aborder un sujet important aujourd’hui, attends que la personne soit réellement disponible et apaisée, ou propose un créneau dédié.',
  },
  {
    id: 'loi-36',
    number: 36,
    badge: '48 Lois du Pouvoir · Loi n°36',
    title: 'Détacher son regard de l’inaccessible',
    explain:
      'S’acharner sur ce qui nous échappe ou sur une blessure passée lui donne encore plus de place dans notre esprit. Savoir laisser passer libère une énergie précieuse pour ce qui dépend vraiment de toi.',
    action:
      'Repère un petit regret ou un blocage hors de ton contrôle aujourd’hui, décide de le laisser passer et redirige ton énergie vers une action concrète.',
  },
  {
    id: 'loi-37',
    number: 37,
    badge: '48 Lois du Pouvoir · Loi n°37',
    title: 'Soigner la mise en scène',
    explain:
      'Une image claire et une présentation soignée marquent beaucoup plus durablement qu’un long discours abstrait. Quand la forme soutient le fond, ton message devient immédiatement mémorable.',
    action:
      'Accompagne ta prochaine explication d’un support simple : un schéma propre, un visuel parlant ou une courte démonstration directe.',
  },
  {
    id: 'loi-38',
    number: 38,
    badge: '48 Lois du Pouvoir · Loi n°38',
    title: 'Adapter son attitude au milieu',
    explain:
      'Contester systématiquement chaque règle ou heurter sans cesse les habitudes d’un groupe finit par isoler. Savoir respecter le cadre tout en gardant ses convictions intérieures demande du discernement.',
    action:
      'Choisis avec soin les moments où il est vraiment utile de défendre ton opinion, sans renier tes principes ni chercher la friction gratuite.',
  },
  {
    id: 'loi-39',
    number: 39,
    badge: '48 Lois du Pouvoir · Loi n°39',
    title: 'Garder son calme quand l’autre s’emporte',
    explain:
      'La colère fait perdre la clarté et conduit souvent à des mots qu’on regrette ensuite. Alors que cette loi incite à provoquer les autres, la vraie force consiste à rester maître de soi face à la tension.',
    action:
      'Ne provoque personne aujourd’hui : si une remarque t’agace, prends une longue inspiration avant de répondre avec une voix calme et posée.',
  },
  {
    id: 'loi-40',
    number: 40,
    badge: '48 Lois du Pouvoir · Loi n°40',
    title: 'Se méfier du gratuit',
    explain:
      'Un cadeau ou un service apparemment gratuit peut créer une dette implicite qui réduit ta liberté plus tard. Assumer un échange clair et équitable garde les relations propres et saines.',
    action:
      'Lorsque tu reçois un vrai service professionnel ou une aide importante, paie le juste prix ou rends un service équivalent dès que c’est juste.',
  },
  {
    id: 'loi-41',
    number: 41,
    badge: '48 Lois du Pouvoir · Loi n°41',
    title: 'Tracer sa propre voie',
    explain:
      'Suivre exactement les traces d’un grand nom ou d’un modèle t’expose à des comparaisons constantes. Tu gagnes beaucoup plus en force et en authenticité en construisant ton propre style.',
    action:
      'Inspire-toi des bons principes des autres, mais cherche aujourd’hui une manière personnelle et sincère d’exprimer ton travail.',
  },
  {
    id: 'loi-42',
    number: 42,
    badge: '48 Lois du Pouvoir · Loi n°42',
    title: 'Viser le meneur',
    explain:
      'Dans tout groupe, les décisions et les dynamiques s’organisent souvent autour d’une ou deux personnes qui donnent le ton. Chercher à convaincre tout le monde à la fois épuise inutilement.',
    action:
      'Identifie la personne la plus influente ou référente sur un sujet et adresse-toi à elle directement, avec clarté et respect.',
  },
  {
    id: 'loi-43',
    number: 43,
    badge: '48 Lois du Pouvoir · Loi n°43',
    title: 'Gagner les cœurs',
    explain:
      'La contrainte et la pression brutale provoquent tôt ou tard de la résistance passive ou ouverte. Comprendre les préoccupations des autres avant de proposer une direction crée un engagement durable.',
    action:
      'Avant d’essayer de convaincre quelqu’un aujourd’hui, commence par écouter ses craintes et ses besoins jusqu’au bout sans l’interrompre.',
  },
  {
    id: 'loi-44',
    number: 44,
    badge: '48 Lois du Pouvoir · Loi n°44',
    title: 'Faire miroir',
    explain:
      'Reproduire la posture ou les mots de quelqu’un a un fort effet psychologique : cela peut troubler si c’est moqueur, ou rassurer profondément si c’est fait avec empathie et naturel.',
    action:
      'Reformule simplement les mots clés de ton interlocuteur pour vérifier que tu l’as bien compris, avec sincérité et sans jamais caricaturer.',
  },
  {
    id: 'loi-45',
    number: 45,
    badge: '48 Lois du Pouvoir · Loi n°45',
    title: 'Changer par étapes',
    explain:
      'Les bouleversements trop brusques réveillent la peur et le rejet, même lorsqu’ils apportent du mieux. Introduire les améliorations progressivement permet à chacun — et à toi-même — de s’y habituer.',
    action:
      'Au lieu de vouloir tout transformer d’un seul coup, améliore une seule habitude ou un seul détail concret aujourd’hui.',
  },
  {
    id: 'loi-46',
    number: 46,
    badge: '48 Lois du Pouvoir · Loi n°46',
    title: 'Ne pas paraître parfait',
    explain:
      'Afficher une perfection irréprochable crée une distance froide et attire parfois la jalousie. Rester humain, accessible et reconnaissant renforce la sympathie et la loyauté autour de toi.',
    action:
      'Reconnais simplement une petite difficulté que tu as traversée et remercie chaleureusement ceux qui t’ont aidé à avancer.',
  },
  {
    id: 'loi-47',
    number: 47,
    badge: '48 Lois du Pouvoir · Loi n°47',
    title: 'Savoir s’arrêter',
    explain:
      'L’euphorie d’une réussite rend parfois imprudent et pousse à aller trop loin sans réfléchir. Prendre un temps de pause après une victoire sécurise ce qui a déjà été acquis.',
    action:
      'Une fois un objectif important atteint aujourd’hui, arrête-toi un instant pour faire le point calmement avant d’enchaîner sur un nouveau défi.',
  },
  {
    id: 'loi-48',
    number: 48,
    badge: '48 Lois du Pouvoir · Loi n°48',
    title: 'Rester adaptable',
    explain:
      'Tout ce qui est trop rigide finit par casser lorsque les circonstances évoluent. Garder des valeurs solides tout en restant souple sur la méthode permet de traverser chaque imprévu.',
    action:
      'Observe ce qui a changé dans ta semaine et ajuste avec calme ton plan du jour au lieu de t’accrocher à une méthode qui ne convient plus.',
  },
];

export const FRIENDS_PRINCIPLES: FriendsPrincipleEntry[] = [
  {
    id: 'ami-1',
    number: 1,
    badge: 'Comment se faire des amis · Principe n°1',
    title: 'Éviter les reproches et les plaintes',
    explain:
      'Un reproche frontal met immédiatement l’autre sur la défensive et blesse sa fierté sans presque jamais régler le problème. Chercher à comprendre calmement le contexte ouvre la discussion et rend ta parole constructive.',
    action:
      'Face à une erreur ou un oubli aujourd’hui, remplace le reproche par une question calme et bienveillante pour comprendre ce qui s’est passé.',
  },
  {
    id: 'ami-2',
    number: 2,
    badge: 'Comment se faire des amis · Principe n°2',
    title: 'Reconnaître sincèrement les qualités',
    explain:
      'Chaque personne a besoin de sentir que son effort et sa valeur sont vus. Contrairement à la flatterie intéressée qui sonne faux, un compliment sincère et précis touche profondément et renforce le lien.',
    action:
      'Remercie aujourd’hui une personne de ton entourage pour un geste ou un effort précis qu’elle a accompli récemment.',
  },
  {
    id: 'ami-3',
    number: 3,
    badge: 'Comment se faire des amis · Principe n°3',
    title: 'Partir de ce que l’autre veut',
    explain:
      'Les gens agissent beaucoup plus volontiers lorsqu’ils voient comment une idée répond à leurs propres besoins. Comprendre les attentes de ton interlocuteur avant de présenter les tiennes évite bien des malentendus.',
    action:
      'Avant de proposer ton projet ou ton aide aujourd’hui, demande simplement ce qui gêne ou préoccupe vraiment la personne en face de toi.',
  },
  {
    id: 'ami-4',
    number: 4,
    badge: 'Comment se faire des amis · Principe n°4',
    title: 'S’intéresser vraiment aux autres',
    explain:
      'La curiosité sincère crée beaucoup plus de liens durables que de chercher à impressionner en parlant de soi. Une attention authentique est rare et met immédiatement les autres en confiance.',
    action:
      'Demande à quelqu’un sur quoi il travaille ou ce qui le passionne en ce moment, puis écoute jusqu’au bout sans ramener la conversation à toi.',
  },
  {
    id: 'ami-5',
    number: 5,
    badge: 'Comment se faire des amis · Principe n°5',
    title: 'Sourire',
    explain:
      'Un visage ouvert et un sourire sincère apaisent immédiatement l’atmosphère avant même le premier mot. Ils envoient un signal simple de chaleur, de respect et de disponibilité.',
    action:
      'Souris naturellement en saluant la première personne que tu croises aujourd’hui, puis garde cette posture accueillante lors de tes échanges.',
  },
  {
    id: 'ami-6',
    number: 6,
    badge: 'Comment se faire des amis · Principe n°6',
    title: 'Retenir et dire les prénoms',
    explain:
      'Entendre son prénom prononcé avec respect rappelle à une personne qu’elle compte vraiment. C’est l’une des marques d’attention les plus simples et les plus mémorables.',
    action:
      'Répète naturellement le prénom d’une nouvelle rencontre pendant la conversation et note-le si besoin pour t’en souvenir la prochaine fois.',
  },
  {
    id: 'ami-7',
    number: 7,
    badge: 'Comment se faire des amis · Principe n°7',
    title: 'Écouter et faire parler l’autre',
    explain:
      'Être réellement écouté sans interruption est rare et précieux dans un quotidien pressé. Offrir une écoute attentive montre un profond respect et nourrit la confiance.',
    action:
      'Lors de ta prochaine conversation importante, range ton téléphone hors de vue et pose une vraie question de suivi sur ce que l’autre vient de dire.',
  },
  {
    id: 'ami-8',
    number: 8,
    badge: 'Comment se faire des amis · Principe n°8',
    title: 'Parler de ce qui intéresse l’autre',
    explain:
      'Les passions et les projets de ton interlocuteur sont la clé la plus naturelle pour ouvrir une conversation vivante. Quand chacun peut partager ce qui lui tient à cœur, le dialogue devient fluide.',
    action:
      'Retiens un centre d’intérêt d’un proche ou d’un collègue et demande-lui simplement où il en est ou comment cela avance.',
  },
  {
    id: 'ami-9',
    number: 9,
    badge: 'Comment se faire des amis · Principe n°9',
    title: 'Donner de l’importance, sincèrement',
    explain:
      'Tout être humain a besoin de sentir que sa présence et son savoir-faire ont de la valeur. Reconnaître honnêtement l’expérience de quelqu’un l’élève sans rien te retirer.',
    action:
      'Demande aujourd’hui un conseil sincère à quelqu’un sur un sujet qui fait réellement partie de ses points forts.',
  },
  {
    id: 'ami-10',
    number: 10,
    badge: 'Comment se faire des amis · Principe n°10',
    title: 'Éviter la dispute',
    explain:
      'Même lorsque tu gagnes une dispute sur le fond, l’amertume laisse souvent une trace durable dans la relation. Préserver le lien et le calme vaut presque toujours mieux que d’avoir le dernier mot.',
    action:
      'Si le ton commence à monter aujourd’hui, respire un instant et cherche d’abord un premier point d’accord commun.',
  },
  {
    id: 'ami-11',
    number: 11,
    badge: 'Comment se faire des amis · Principe n°11',
    title: 'Respecter l’opinion de l’autre',
    explain:
      'Dire sèchement « tu as tort » blesse l’orgueil et ferme instantanément la porte au dialogue. Respecter le point de vue de l’autre permet d’échanger avec calme et curiosité.',
    action:
      'En cas de désaccord, remplace tout jugement par une phrase ouverte comme : « Je vois les choses autrement, explique-moi la tienne. »',
  },
  {
    id: 'ami-12',
    number: 12,
    badge: 'Comment se faire des amis · Principe n°12',
    title: 'Admettre vite ses torts',
    explain:
      'La franchise immédiate désarme les tensions et inspire beaucoup plus de respect que les excuses compliquées. Reconnaître clairement une erreur montre ta maturité et ta droiture.',
    action:
      'Si tu te trompes aujourd’hui, dis-le simplement et clairement dès que tu t’en rends compte, sans te justifier longuement.',
  },
  {
    id: 'ami-13',
    number: 13,
    badge: 'Comment se faire des amis · Principe n°13',
    title: 'Commencer avec amabilité',
    explain:
      'La douceur et la chaleur ouvrent bien plus de portes que la dureté ou l’impatience. Un premier mot bienveillant prépare l’esprit de l’autre à écouter sereinement.',
    action:
      'Ouvre ta prochaine demande ou discussion délicate par une salutation chaleureuse et un mot sincèrement aimable.',
  },
  {
    id: 'ami-14',
    number: 14,
    badge: 'Comment se faire des amis · Principe n°14',
    title: 'Obtenir de petits accords',
    explain:
      'Commencer par ce qui vous réunit installe immédiatement un climat de confiance et de coopération. Une fois la base commune posée, aborder les nuances devient bien plus facile.',
    action:
      'Débute ta prochaine discussion importante par une observation ou une question simple à laquelle vous pouvez répondre oui tous les deux.',
  },
  {
    id: 'ami-15',
    number: 15,
    badge: 'Comment se faire des amis · Principe n°15',
    title: 'Laisser l’autre beaucoup parler',
    explain:
      'En s’exprimant librement, ton interlocuteur révèle ses vrais besoins et se sent réellement considéré. Vouloir monopoliser la parole empêche souvent de comprendre l’essentiel.',
    action:
      'Lors d’un rendez-vous ou d’un échange professionnel, laisse d’abord l’autre t’expliquer pleinement sa situation avant de présenter ta proposition.',
  },
  {
    id: 'ami-16',
    number: 16,
    badge: 'Comment se faire des amis · Principe n°16',
    title: 'Laisser l’idée venir de lui',
    explain:
      'On s’approprie et on défend toujours beaucoup mieux une solution à laquelle on a contribué soi-même. Imposer une réponse prête à l’emploi suscite parfois de la résistance.',
    action:
      'Au lieu de dicter la solution aujourd’hui, invite l’autre à réfléchir avec toi en demandant : « Comment verrais-tu la solution ? »',
  },
  {
    id: 'ami-17',
    number: 17,
    badge: 'Comment se faire des amis · Principe n°17',
    title: 'Voir avec ses yeux',
    explain:
      'Prendre sincèrement le temps de comprendre le point de vue et le vécu de l’autre dissipe une grande partie des conflits. L’empathie transforme les malentendus en dialogue constructif.',
    action:
      'Avant de répondre dans un échange délicat, reformule calmement ce que l’autre semble ressentir ou craindre.',
  },
  {
    id: 'ami-18',
    number: 18,
    badge: 'Comment se faire des amis · Principe n°18',
    title: 'Accueillir ses idées et ses envies',
    explain:
      'Se sentir compris apaise immédiatement les émotions fortes et rend l’autre plus réceptif. Accueillir un ressenti ne t’oblige pas à tout approuver, seulement à reconnaître son humanité.',
    action:
      'Face à quelqu’un de contrarié ou hésitant, commence par une parole apaisante comme : « À ta place, je penserais peut-être pareil. »',
  },
  {
    id: 'ami-19',
    number: 19,
    badge: 'Comment se faire des amis · Principe n°19',
    title: 'Faire appel aux nobles motifs',
    explain:
      'La plupart des gens aiment agir avec justesse, honnêteté et générosité quand on reconnaît cette part d’eux. Rappeler des valeurs partagées élève naturellement le niveau de l’échange.',
    action:
      'Dans une collaboration ou un désaccord, appuie-toi sur une valeur commune claire comme le respect de la parole donnée ou l’entraide.',
  },
  {
    id: 'ami-20',
    number: 20,
    badge: 'Comment se faire des amis · Principe n°20',
    title: 'Rendre les idées vivantes',
    explain:
      'Une image concrète ou une démonstration frappe bien plus les esprits qu’une longue explication abstraite. Montrer ce que tu veux dire rend ton message clair et mémorable.',
    action:
      'Remplace aujourd’hui un long discours par un petit exemple concret, un schéma rapide ou une démonstration directe.',
  },
  {
    id: 'ami-21',
    number: 21,
    badge: 'Comment se faire des amis · Principe n°21',
    title: 'Proposer un défi',
    explain:
      'L’envie saine de se dépasser motive souvent bien davantage que la pression ou le rappel des obligations. Un défi positif donne du souffle et de la fierté à l’action.',
    action:
      'Lance-toi aujourd’hui — ou propose à un ami — un petit défi simple, motivant et réalisable d’ici la fin de la semaine.',
  },
  {
    id: 'ami-22',
    number: 22,
    badge: 'Comment se faire des amis · Principe n°22',
    title: 'Commencer par un compliment honnête',
    explain:
      'Une piste d’amélioration est beaucoup mieux accueillie lorsqu’elle suit une vraie reconnaissance de ce qui fonctionne déjà. Souligner le positif aide l’autre à garder confiance.',
    action:
      'Si tu dois faire une remarque aujourd’hui, commence d’abord par nommer sincèrement ce qui est réussi avant d’aborder ce qui peut progresser.',
  },
  {
    id: 'ami-23',
    number: 23,
    badge: 'Comment se faire des amis · Principe n°23',
    title: 'Signaler l’erreur avec tact',
    explain:
      'Une remarque indirecte et respectueuse évite l’humiliation et donne envie de corriger le tir. On progresse plus vite quand on ne se sent pas jugé.',
    action:
      'Au lieu de dire « c’est raté », propose calmement une piste constructive : « Et si on améliorait ce détail comme ceci ? »',
  },
  {
    id: 'ami-24',
    number: 24,
    badge: 'Comment se faire des amis · Principe n°24',
    title: 'Parler d’abord de ses propres erreurs',
    explain:
      'Partager humblement une erreur passée met l’autre à l’aise et diminue la peur du jugement. Ton conseil devient tout de suite plus proche, plus juste et plus écouté.',
    action:
      'Avant de corriger quelqu’un aujourd’hui, évoque brièvement une erreur semblable que tu as déjà commise et ce qu’elle t’a appris.',
  },
  {
    id: 'ami-25',
    number: 25,
    badge: 'Comment se faire des amis · Principe n°25',
    title: 'Poser des questions au lieu d’ordonner',
    explain:
      'Une question préserve la dignité de l’autre, stimule sa créativité et l’encourage à s’impliquer volontairement. Les ordres secs obtiennent parfois l’obéissance, rarement l’envie.',
    action:
      'Remplace une consigne directe par une question respectueuse comme : « Peux-tu essayer de cette façon ? » ou « Qu’en penses-tu ? »',
  },
  {
    id: 'ami-26',
    number: 26,
    badge: 'Comment se faire des amis · Principe n°26',
    title: 'Préserver la face de l’autre',
    explain:
      'L’humiliation devant les autres laisse des blessures durables qui abîment la confiance bien après l’erreur. La dignité humaine doit toujours passer avant le besoin d’avoir raison en public.',
    action:
      'Si tu dois corriger une erreur ou recadrer une situation, fais-le toujours en privé, jamais devant le groupe.',
  },
  {
    id: 'ami-27',
    number: 27,
    badge: 'Comment se faire des amis · Principe n°27',
    title: 'Saluer chaque progrès',
    explain:
      'L’encouragement sincère donne l’énergie de persévérer dans la durée. Reconnaître même un petit pas crée une dynamique positive qui rend la suite plus légère.',
    action:
      'Félicite aujourd’hui une petite amélioration chez un proche, un collègue — et aussi chez toi-même pour un effort fourni.',
  },
  {
    id: 'ami-28',
    number: 28,
    badge: 'Comment se faire des amis · Principe n°28',
    title: 'Donner une image à la hauteur de laquelle s’élever',
    explain:
      'Les gens cherchent naturellement à mériter la confiance et la belle réputation qu’on leur accorde. Croire en leur potentiel les aide souvent à révéler le meilleur d’eux-mêmes.',
    action:
      'Exprime ta confiance à quelqu’un de façon simple et vraie : « Je sais que tu travailles avec soin et que je peux compter sur toi. »',
  },
  {
    id: 'ami-29',
    number: 29,
    badge: 'Comment se faire des amis · Principe n°29',
    title: 'Rendre la difficulté surmontable',
    explain:
      'Une tâche présentée comme lourde et complexe décourage avant même le début. La découper en petites étapes simples redonne de l’élan et de l’assurance.',
    action:
      'Face à un défi qui paraît trop grand, découpe-le en actions rapides et propose clairement le premier petit pas à faire.',
  },
  {
    id: 'ami-30',
    number: 30,
    badge: 'Comment se faire des amis · Principe n°30',
    title: 'Rendre l’autre heureux d’aider',
    explain:
      'On coopère toujours avec plus d’enthousiasme quand on comprend le sens et l’utilité de sa contribution. Montrer que l’aide compte donne de la joie à l’entraide.',
    action:
      'Lorsque tu demandes un coup de main aujourd’hui, explique simplement pourquoi l’aide de cette personne est précieuse et ce qu’elle change.',
  },
];

/**
 * Deterministic daily index (0..total-1) using the user's local calendar date
 * so a new law automatically appears each day at local midnight.
 */
export function getLocalDayNumber(date: Date = new Date()): number {
  const localUtcMidday = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    12,
    0,
    0
  );
  return Math.floor(localUtcMidday / 86_400_000);
}

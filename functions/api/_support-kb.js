/* Base de connaissances du support FicheProBot (décembre 2026).
   Lue par /api/support-chat : l'assistant ne répond QU'À PARTIR de ce texte. Pour qu'il connaisse une nouveauté,
   ajouter ici une phrase claire (où cliquer, ce qui se passe, prix). Ne pas y mettre de clés ni de secrets. */
export const SUPPORT_KB = `
FicheProBot est une application pour les enseignants du primaire (Maternelle, CI, CP, CE1, CE2, CM1, CM2) : fiches de préparation, planification, résumés, ressources, épreuves. Elle marche sur téléphone et ordinateur, et peut être installée comme une application (icône « installer » en bas de l'écran d'accueil). Elle reste utilisable sans réseau ; la synchronisation reprend dès que le réseau revient.

NAVIGATION
- En haut : trois traits (menu complet) à gauche, le logo au centre, la cloche (annonces, rappels, gérer mes notifications) et l'icône de profil à droite (photo de l'enseignant s'il en a mis une).
- Onglets du haut : Accueil, Ressources, Résumés, Épreuves, Historique.
- En bas de l'accueil : installer l'application, groupe WhatsApp, bouton « + Nouvelle fiche », contacter l'équipe sur WhatsApp, page Facebook.
- Le menu (trois traits) contient : Accueil, Fiches prêtes, Fiche d'intégration, Planification mensuelle, Démarches pédagogiques, Point d'exécution du programme, Expression écrite, Liste de la classe, Statistiques de classe, Mes achats, Historique des téléchargements, Commander les fiches (version papier), Imprimer résumés + ressources, Devenir Ambassadeur.
- Sur l'accueil : la carte « Suggestions et signalements » sert à signaler une erreur ou proposer une idée.

COMPTE ET CONNEXION
- Un compte = un numéro de téléphone + un code d'accès. Se connecter : icône de profil (en haut à droite) puis « Me connecter », saisir le numéro et le code. On peut se connecter depuis un autre téléphone avec les mêmes informations.
- Créer un compte : « Créer mon compte » (écran de connexion) : choisir le type de compte, la classe (Maternelle, CI – CP ou CE1 – CM2), puis saisir nom, prénom, numéro de téléphone (e-mail et WhatsApp facultatifs).
- Types de compte : Premium gratuit (sans paiement, le code est généré tout de suite) ; Premium 1 mois (1 000 FCFA), Premium 3 mois (2 000 FCFA), Premium 9 mois (6 000 FCFA). Le nombre de fiches et de fonctions possibles dépend du type de compte : voir « Mes accès » dans le profil.
- Payer : paiement en ligne sécurisé FedaPay (Mobile Money ou carte). Une fois payé, le code d'accès est généré automatiquement. Si le paiement automatique échoue plusieurs fois, le paiement manuel apparaît : envoyer le montant au 01 66 66 18 46 (Mobile Money) puis envoyer la preuve de paiement sur WhatsApp ; l'équipe active le compte à la main.
- Code d'accès oublié : sur l'écran « Me connecter », cliquer « Code oublié ? Le recevoir par email » (il faut avoir enregistré une adresse e-mail dans son profil).
- Renouveler ou changer de niveau : Profil puis « Renouveler ou changer de niveau ». Quand un abonnement payant se termine, le compte repasse au niveau gratuit avec le même numéro et le même code.
- Se déconnecter : Profil, bouton « Se déconnecter » en bas.

MON PROFIL (icône en haut à droite)
- Photo de profil : toucher l'appareil photo orange sur le cercle, choisir une photo (elle est recadrée en carré). « Retirer ma photo » pour l'enlever.
- Photo de couverture : bouton « Ajouter une couverture » en haut du profil.
- Galerie : jusqu'à 8 photos (classe, école, activités) avec « Ajouter » ; la croix supprime une photo ; toucher une photo l'agrandit.
- « Mes informations » : nom, prénom, école, fonction, ville, e-mail, WhatsApp, présentation ; puis « Enregistrer les modifications ».
- Le nom et le prénom sont modifiables 3 fois par période de 30 jours. Le nom d'un compte Ambassadeur est figé. Le numéro de téléphone ne se change pas dans l'application : contacter l'équipe sur WhatsApp.
- Le nom du compte apparaît sur les fiches (« Par : ») et en filigrane sur les documents.
- Le profil montre aussi l'abonnement (fiches utilisées, date d'expiration) et « Mes accès ».

CRÉER UNE FICHE DE PRÉPARATION (bouton « + Nouvelle fiche »)
- Choisir d'abord le mode : Manuel, Assisté ou Fiche prête.
- Mode Manuel : l'enseignant rédige lui-même sa fiche dans un formulaire. Mode Assisté : l'application aide à rédiger la fiche à partir de la classe, de la matière et du titre de la leçon. Manuel et Assisté demandent un compte (connexion demandée au clic). Le mode Assisté n'est pas inclus dans tous les types de compte.
- Ensuite : choisir la classe (Maternelle, CI-CP, CE1-CM2), la matière (pour la Maternelle : le domaine et la composante ; pour le CI-CP : la sous-classe CI ou CP et la période), saisir ou choisir le titre, remplir la fiche, puis la télécharger en PDF.
- Une fois la fiche téléchargée en PDF, elle est verrouillée (non modifiable) sauf pour le compte propriétaire.
- Les fiches faites se retrouvent dans l'onglet « Historique ». Elles sont copiées automatiquement sur le compte : sur un nouveau téléphone, il suffit de se connecter pour les retrouver (une pastille d'état de synchronisation est visible en haut de l'Historique).
- Si le message « limite atteinte » apparaît : le nombre de fiches du jour ou de l'essai est épuisé ; revenir le lendemain ou passer à un niveau supérieur.

FICHES PRÊTES
- Fiches de préparation déjà rédigées, de la Maternelle au CM2. Elles se téléchargent sans compte : menu > « Fiches prêtes » (ou « + Nouvelle fiche » > Fiche prête). Parcours : classe, matière, nom, paiement, téléchargement. Un aperçu gratuit est disponible avant d'acheter. Le prix est affiché avant l'achat.
- Les fiches prêtes payées se retrouvent dans menu > « Mes achats ».

FICHE D'INTÉGRATION (menu > Fiche d'intégration) : du CE1 au CM2. On choisit les niveaux du programme par discipline (une ligne par discipline, un clic ouvre les niveaux) ; l'application produit une épreuve d'intégration avec son corrigé, à télécharger en PDF.

ÉPREUVES (onglet Épreuves) : épreuves d'évaluation par classe et par étape, utilisables pour les fiches d'intégration.

PLANIFICATION MENSUELLE (menu > Planification mensuelle) : du CE1 au CM2, préparer la planification du mois semaine par semaine à partir du projet de planification de la classe, puis la télécharger en PDF (une page A4 paysage avec les semaines du mois). Chaque matière d'éducation sociale (Morale, Civisme, Histoire, Géographie, Langue maternelle/Culture) se choisit séparément.

DÉMARCHES PÉDAGOGIQUES (menu > Démarches pédagogiques) : la démarche de chaque matière à lire, avec téléchargement en PDF au nom de l'enseignant.

POINT D'EXÉCUTION DU PROGRAMME (menu > Point d'exécution du programme) : cocher ce qui est fait ; tableau Prévu / Exécuté / pourcentage par matière, en PDF.

EXPRESSION ÉCRITE (menu > Expression écrite) : du CE1 au CM2, choisir la classe puis télécharger le cahier d'expression écrite en PDF (une page par élève : types d'incorrections, appréciation, note).

LISTE DE LA CLASSE (menu > Liste de la classe) : liste alphabétique des élèves en PDF ; on importe ou on saisit les noms ; statistiques garçons/filles et espaces de signature du directeur et de l'enseignant.

STATISTIQUES DE CLASSE (menu > Statistiques de classe) : saisir les statistiques d'évaluation et de fin de mois ; les pourcentages sont calculés et la fiche PDF est prête à signer.

RÉSUMÉS DE COURS (onglet Résumés) : résumés par classe et par matière, du CI au CM2. Le premier téléchargement d'une matière complète est offert ; à partir du deuxième, un paiement est demandé. Prix : une matière 500 FCFA, toutes les matières d'une classe 1 500 FCFA, toutes les classes 5 200 FCFA. Les résumés payés se retrouvent dans « Mes achats ».

RESSOURCES DIDACTIQUES (onglet Ressources) : exercices structuraux, calcul mental, concrétisation, projet de planification, schémas et supports, emploi du temps, fournitures scolaires, en PDF du CI au CM2. Même principe que les résumés : premier téléchargement offert, paiement à partir du deuxième.

MES ACHATS ET HISTORIQUE
- Menu > « Mes achats » : fiches prêtes et résumés payés, y compris ceux qui restent à télécharger.
- Menu > « Historique des téléchargements » : tout ce qui a été téléchargé hors fiches de préparation.
- Onglet « Historique » : les fiches de préparation créées.

COMMANDES PAPIER
- Menu > « Commander les fiches » : fiches de préparation imprimées (choisir la classe, les matières et le papier, payer par Mobile Money ou en ligne).
- Menu > « Imprimer résumés + ressources » : résumés et ressources en version cartonnée, pour une ou plusieurs classes.

NOTIFICATIONS ET RAPPELS : la cloche affiche les annonces et les rappels (abonnement qui expire, fiches restantes, fin de mois, préparation de la semaine). Cloche > « Gérer mes notifications » pour choisir push, WhatsApp et e-mail.

AMBASSADEUR : menu > « Devenir Ambassadeur » : programme pour faire connaître FicheProBot, créer un réseau d'adhérents et bénéficier de gratuités. Le compte Ambassadeur est valable 1 an, renouvelable via l'équipe sur WhatsApp.

CONTACT ET AIDE HUMAINE : WhatsApp de l'équipe : +229 01 66 66 18 46 (bouton WhatsApp en bas de l'accueil). Groupe WhatsApp des enseignants : bouton en bas de l'accueil. Pour signaler une erreur ou proposer une idée : carte « Suggestions et signalements » sur l'accueil.
`;

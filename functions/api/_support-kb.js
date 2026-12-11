/* Base de connaissances du support FicheProBot (décembre 2026).
   Lue par /api/support-chat : l'assistant ne répond QU'À PARTIR de ce texte. Pour qu'il connaisse une nouveauté,
   ajouter ici une phrase claire (où cliquer, ce qui se passe, prix). Ne pas y mettre de clés ni de secrets. */
export const SUPPORT_KB = `

COORDONNÉES DE L'ÉQUIPE (KINVOS GROUP SARL, Bénin)
- WhatsApp : +229 01 66 66 18 46
- E-mail : contact@ficheprobot.site
- Site : https://www.ficheprobot.site
- Page Facebook : https://www.facebook.com/profile.php?id=61595035599519

ÉCRAN PLANIFICATION MENSUELLE, DÉTAIL
- En-tête (école, mois, cours) : il se replie ; toucher « Modifier » pour le changer.
- Choisir la semaine avec S1 à S5 (point vert = semaine commencée). Toucher une matière pour l'ouvrir ; le compteur indique les cases remplies.
- « Remplir avec le projet de planification » propose les titres du projet ; on peut aussi écrire à la main. « Semaine précédente » et « Semaine suivante » en bas. « Télécharger en PDF » ; « Tout effacer » vide le tableau après confirmation.

ÉCRAN STATISTIQUES DE CLASSE, DÉTAIL
- Boutons « Évaluation » et « Fin du mois » en haut. Remplir les informations (le bloc se replie ensuite), puis les effectifs Garçons et Filles ; les totaux et pourcentages se calculent seuls. Une alerte signale un chiffre incohérent : le corriger avant de télécharger le PDF.
- Évaluation : inscrits, ont composé, ont atteint le seuil. Fin du mois : inscrits et absences, avec le nombre de jours de classe.

ÉCRAN LISTE DE LA CLASSE, DÉTAIL
- Remplir les informations, puis ajouter les élèves : « Un par un » (NOM en premier, choisir Garçon ou Fille), « Coller » (un élève par ligne, ex. AGBO Marie ; F) ou « Importer » (.txt, .csv, .xlsx).
- Une barre affiche garçons, filles et total. Champ « Rechercher un élève » ; toucher G ou F change le sexe ; la croix retire un élève ; « Vider la liste » efface tout.

FicheProBot est une application pour les enseignants du primaire (Maternelle, CI, CP, CE1, CE2, CM1, CM2) : fiches de préparation, planification, résumés, ressources, épreuves. Elle marche sur téléphone et ordinateur, et peut être installée comme une application (icône « installer » en bas de l'écran d'accueil). Elle reste utilisable sans réseau ; la synchronisation reprend dès que le réseau revient.

NAVIGATION
- En haut : trois traits (menu complet) à gauche, le logo au centre, la cloche (annonces, rappels, gérer mes notifications) et l'icône de profil à droite (photo de l'enseignant s'il en a mis une).
- Onglets du haut : Accueil, Ressources, Résumés, Épreuves, Historique.
- En bas de l'accueil : installer l'application, groupe WhatsApp, bouton « + Nouvelle fiche », contacter l'équipe sur WhatsApp, page Facebook.
- Le menu (trois traits) contient : Accueil, Fiche d'intégration, Planification mensuelle, Démarches pédagogiques, Point d'exécution du programme, Expression écrite, Liste de la classe, Statistiques de classe, Mes achats, Historique des téléchargements, Commander les fiches (version papier), Imprimer résumés + ressources, Devenir Ambassadeur.
- Sur l'accueil : la carte « Suggestions et signalements » sert à signaler une erreur ou proposer une idée.

COMPTE ET CONNEXION
- Un compte = un numéro de téléphone + un code d'accès. Se connecter : icône de profil (en haut à droite) puis « Me connecter », saisir le numéro et le code. On peut se connecter depuis un autre téléphone avec les mêmes informations.
- Créer un compte : « Créer mon compte » (écran de connexion) : choisir le type de compte, la classe (Maternelle, CI – CP ou CE1 – CM2 ; ce choix ne bloque rien : on peut ensuite faire des fiches pour n'importe quelle classe), puis saisir nom, prénom, numéro de téléphone (e-mail et WhatsApp facultatifs).
- Types de compte : Premium gratuit (sans paiement, le code est généré tout de suite) ; Premium 1 mois (1 000 FCFA), Premium 3 mois (2 000 FCFA), Premium 9 mois (6 000 FCFA). Le nombre de fiches et de fonctions possibles dépend du type de compte : voir « Mes accès » dans le profil.
- Payer : paiement en ligne sécurisé FedaPay (Mobile Money ou carte). Une fois payé, le code d'accès est généré automatiquement. Si le paiement automatique échoue plusieurs fois, le paiement manuel apparaît : envoyer le montant au 01 66 66 18 46 (Mobile Money) puis envoyer la preuve de paiement sur WhatsApp ; l'équipe active le compte à la main.
- Code d'accès oublié : écrire « J'ai oublié mon code » à Mr KINVOS dans ce chat ; il demande le numéro du compte, envoie un code de vérification (email enregistré, ou WhatsApp si disponible) puis affiche le code d'accès. Possible aussi avec « Code oublié » sur l'accueil.
- Renouveler ou changer de niveau : Profil puis « Renouveler ou changer de niveau ». Quand un abonnement payant se termine, le compte repasse au niveau gratuit avec le même numéro et le même code.
- Se déconnecter : Profil, bouton « Se déconnecter » en bas.

MON PROFIL (icône en haut à droite)
- Photo de profil : toucher l'appareil photo orange sur le cercle, choisir une photo (elle est recadrée en carré). « Retirer ma photo » pour l'enlever.
- Photo de couverture : bouton « Ajouter une couverture » en haut du profil.
- Galerie : jusqu'à 8 photos (classe, école, activités) avec « Ajouter » ; la croix supprime une photo ; toucher une photo l'agrandit.
- Bouton « Mes informations » (il ouvre le formulaire, qui se referme après l'enregistrement) : école, circonscription scolaire, classe tenue cette année, nom du directeur, fonction, ville, e-mail, WhatsApp, présentation ; puis « Enregistrer les modifications ». L'école, la circonscription, la classe tenue cette année et le nom du directeur s'écrivent tout seuls, sans ressaisie, sur la planification mensuelle (« Vu le Directeur »), le point d'exécution, la liste de la classe, les statistiques, l'en-tête des épreuves et dans Mr KINVOS (qui ne pose plus ces questions). Si une information manque, le champ habituel reste saisissable et un bandeau « Complète ton profil » s'affiche.
- Le nom et le prénom sont ceux de l'inscription : ils figurent sur les fiches et ne se modifient pas dans l'application. Pour les changer, ainsi que le numéro de téléphone, contacter l'équipe sur WhatsApp.
- Le nom du compte apparaît sur les fiches (« Par : ») et en filigrane sur les documents.
- Le profil montre aussi l'abonnement (fiches utilisées, date d'expiration) et « Mes accès ».

CRÉER UNE FICHE DE PRÉPARATION (bouton « + Nouvelle fiche »)
- Choisir d'abord le mode : Manuel, Assisté ou Fiche prête.
- Mode Assisté : après le mode, l'application demande « Quelle forme de fiche ? » : « Dactylographie » (fiche tapée, prête à imprimer) ou « Manuscrite » (fiche à écrire à la main, sur le modèle d'un papier de cahier à carreaux, libellés en rouge et contenu en bleu). La forme manuscrite existe en Maternelle et du CE1 au CM2 (en Maternelle : « Domaine N : titre », Activité N°, Section, Durée, Composante, Thème, Matériel, Compétence(s), Capacité, Habiletés, Stratégies, puis le déroulement) ; le CI et le CP sont toujours en dactylographie.
- Mode Manuel : l'enseignant rédige lui-même sa fiche dans un formulaire. Mode Assisté : l'application aide à rédiger la fiche à partir de la classe, de la matière et du titre de la leçon. Manuel et Assisté demandent un compte (connexion demandée au clic). Le mode Assisté n'est pas inclus dans tous les types de compte.
- Ensuite : choisir la classe (Maternelle, CI-CP, CE1-CM2), la matière (pour la Maternelle : le domaine et la composante ; pour le CI-CP : la sous-classe CI ou CP et la période), saisir ou choisir le titre, remplir la fiche, puis la télécharger en PDF.
- Une fois la fiche téléchargée en PDF, elle est verrouillée (non modifiable) sauf pour le compte propriétaire.
- Les fiches faites se retrouvent dans l'onglet « Historique ». Elles sont copiées automatiquement sur le compte : sur un nouveau téléphone, il suffit de se connecter pour les retrouver (une pastille d'état de synchronisation est visible en haut de l'Historique).
- Si le message « limite atteinte » apparaît : le nombre de fiches du jour ou de l'essai est épuisé ; revenir le lendemain ou passer à un niveau supérieur.

FICHES PRÊTES
- Fiches de préparation déjà rédigées, de la Maternelle au CM2. Elles se téléchargent sans compte : « + Nouvelle fiche » > Fiche prête. Parcours : classe, matière, nom, paiement, téléchargement. Un aperçu gratuit est disponible avant d'acheter. Le prix est affiché avant l'achat. On choisit le format PDF ou Word (même fiche, même nom de l'enseignant, même filigrane). Forfait « Toute la classe » : 5 200 FCFA en PDF, 8 300 FCFA en Word, même prix pour toutes les classes. Option « Regrouper quelques fiches » : on choisit soi-même les fiches (classe, matière, dossier/unité, SA, puis titres à cocher) ; tarif 325 FCFA par lot de 25 fiches (26 à 50 fiches = 650 FCFA, etc.) ; le nom à imprimer est obligatoire.
- Les fiches prêtes payées se retrouvent dans menu > « Mes achats ».

FICHE D'INTÉGRATION (menu > Fiche d'intégration) : du CE1 au CM2. On choisit les niveaux du programme par discipline (une ligne par discipline, un clic ouvre les niveaux) ; l'application produit une épreuve d'intégration avec son corrigé, à télécharger en PDF. Dans l'écran de la fiche d'intégration, le bloc « Forme de la fiche » permet de choisir Dactylographie ou Manuscrite à tout moment ; le PDF manuscrit reprend l'épreuve découpée comme le PDF tapé (Support, Tâche, un Item par ligne avec son corrigé).

ÉPREUVES (onglet Épreuves) : épreuves d'évaluation par classe et par étape, utilisables pour les fiches d'intégration.

PLANIFICATION MENSUELLE (menu > Planification mensuelle) : du CE1 au CM2, préparer la planification du mois semaine par semaine à partir du projet de planification de la classe, puis la télécharger en PDF (une page A4 paysage avec les semaines du mois). Chaque matière d'éducation sociale (Morale, Civisme, Histoire, Géographie, Langue maternelle/Culture) se choisit séparément.

DÉMARCHES PÉDAGOGIQUES (menu > Démarches pédagogiques) : la démarche de chaque matière à lire, avec téléchargement en PDF au nom de l'enseignant.

POINT D'EXÉCUTION DU PROGRAMME (menu > Point d'exécution du programme) : cocher ce qui est fait ; tableau Prévu / Exécuté / pourcentage par matière, en PDF.

EXPRESSION ÉCRITE (menu > Expression écrite) : du CE1 au CM2, choisir la classe puis télécharger le cahier d'expression écrite en PDF (une page par élève : types d'incorrections, appréciation, note).

LISTE DE LA CLASSE (menu > Liste de la classe) : liste alphabétique des élèves en PDF ; on importe ou on saisit les noms ; statistiques garçons/filles et espaces de signature du directeur et de l'enseignant.

STATISTIQUES DE CLASSE (menu > Statistiques de classe) : saisir les statistiques d'évaluation et de fin de mois ; les pourcentages sont calculés et la fiche PDF est prête à signer.

RÉSUMÉS DE COURS (onglet Résumés) : résumés par classe et par matière, du CI au CM2. La lecture et la copie sont libres. En PDF : 2 résumés différents gratuits par matière (re-télécharger l'un des 2 reste gratuit) ; à partir du 3e, acheter la matière (500 FCFA). Téléchargement d'une matière complète : le premier est offert pour chaque matière, ensuite payant. Prix : une matière 500 FCFA, toutes les matières d'une classe 1 500 FCFA, toutes les classes 5 200 FCFA. L'équipe peut changer ces règles (tout payant ou tout gratuit) : le message à l'écran fait foi. Les résumés payés se retrouvent dans « Mes achats ».

RESSOURCES DIDACTIQUES (onglet Ressources) : exercices structuraux, calcul mental, concrétisation, projet de planification, schémas et supports, emploi du temps, fournitures scolaires, en PDF du CI au CM2. Dans chaque type de ressource, 1 niveau est gratuit (5 pour un ambassadeur) ; un autre niveau coûte 500 FCFA, tous les niveaux du type 1 500 FCFA.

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

INSTALLER L'APPLICATION
- Android / ordinateur : toucher l'icône « installer » en bas de l'écran d'accueil (ou le menu ⋮ de Chrome > installer / ajouter à l'écran d'accueil).
- iPhone : ouvrir FicheProBot dans Safari, toucher le bouton Partager, puis « Sur l'écran d'accueil ».
- Une fois installée, l'application s'ouvre comme les autres et marche aussi sans réseau.

MODE HORS-LIGNE ET SYNCHRONISATION
- Les fiches sont d'abord enregistrées sur l'appareil, donc on peut travailler sans réseau. Dès que le réseau revient, la sauvegarde sur le compte reprend (pastille d'état en haut de l'Historique : synchronisé, hors ligne ou erreur).
- Pour retrouver ses fiches sur un autre téléphone : se connecter avec le même numéro et le même code.
- Pour retrouver ses DISCUSSIONS avec Mr KINVOS sur un autre téléphone : se connecter avec le même numéro et le même code (dans le chat ou avec « Me connecter »), puis ouvrir Mr KINVOS : toute la conversation s'affiche, et elle reste identique sur tous les téléphones du compte (internet nécessaire). Le bouton « Effacer la conversation » l'efface sur tous les téléphones. Sans connexion, la conversation reste seulement sur le téléphone.

LIMITES SELON LE TYPE DE COMPTE (réglées par l'équipe, elles peuvent changer ; les chiffres exacts du compte sont dans le profil, section « Mes accès »)
- Premium gratuit : un petit nombre de fiches de préparation par jour (2 par défaut) et par semaine (20 au maximum) ; le mode Assisté et les fiches d'intégration n'y sont pas inclus. Quand la limite est atteinte, un écran « Limite atteinte » s'affiche : revenir le lendemain (ou le lundi pour la semaine) ou passer à un Premium payant.
- Premium payant (1, 3 ou 9 mois) : fiches de préparation illimitées, mode Assisté et fiches d'intégration inclus.
- Les autres fonctions (épreuves, planification mensuelle, statistiques, point d'exécution, liste de la classe, expression écrite, démarches) sont ouvertes à tous les comptes, sauf indication contraire sur l'écran « Non inclus » qui précise à partir de quel niveau elles sont disponibles.
- Un accès comptabilisé reste ouvert 30 minutes : revenir sur le même écran dans ce délai ne décompte pas une deuxième fois.
- Quand un Premium payant se termine, le compte repasse au Premium gratuit avec le même numéro et le même code.

DÉMARCHES PÉDAGOGIQUES : TÉLÉCHARGEMENT ET PRIX
- La lecture des démarches est libre pour tous. Sans compte, 4 démarches se téléchargent gratuitement ; pour toutes les démarches avec page de garde et nom de l'enseignant : 1 500 FCFA, une seule fois. Avec un compte, le nombre de démarches téléchargeables dépend du niveau (voir « Mes accès »).

EXPRESSION ÉCRITE : PRIX
- Le cahier complet d'une classe (une page par élève) coûte 500 FCFA si le niveau du compte ne l'inclut pas ; le paiement se fait par FedaPay et le PDF se télécharge tout seul au retour du paiement.

HISTORIQUE DES FICHES (onglet Historique)
- Affiche les fiches créées avec un classement par catégorie et un tri ; on peut cocher plusieurs fiches pour les supprimer, ou en supprimer une seule. La suppression est définitive (une confirmation est demandée). Une fiche téléchargée en PDF est verrouillée.

COMMANDE DE FICHES EN VERSION PAPIER : PRIX
- Le prix dépend du nombre de pages : pages arrondies à la centaine supérieure, 20 FCFA par page d'impression, plus le prix de la ram par tranche de 500 pages (ram blanc : 2 500 FCFA ; ram couleur : 5 000 FCFA). Exemple : 1 300 pages = 33 500 FCFA en blanc ou 41 000 FCFA en couleur.
- Le nombre de pages est compté automatiquement après le choix des matières. Paiement par Mobile Money (avec capture d'écran) ou en ligne ; un paiement en plusieurs fois est possible, avec un minimum de 500 FCFA par versement. On renseigne le lieu de livraison et le numéro WhatsApp, puis on suit la commande dans l'application et on peut télécharger le reçu en PDF.

IMPRIMER RÉSUMÉS + RESSOURCES (version cartonnée) : PRIX
- 1 classe : 5 000 FCFA ; 2 classes : 7 500 FCFA ; 3 classes : 10 000 FCFA (+2 500 FCFA par classe en plus) ; toutes les classes : 15 200 FCFA au maximum. Même parcours : classes, matières, lieu de livraison, numéro WhatsApp, paiement.

MY SOLDEX : carte jaune et bleue (les couleurs de SolDex), dans le profil pour un compte connecté : c'est l'achat d'articles à crédit (« Votre solution à crédit »). Le bouton ouvre l'application SolDex dans le navigateur.

AMBASSADEUR : COMMENT CANDIDATER
- Sur l'accueil (ou menu), « Devenir Ambassadeur » : remplir le formulaire (nom, prénoms, statut, fonction, résidence, contact), envoyer la candidature, puis suivre la demande dans l'application. Ouvert aux enseignants et à toute personne qui veut faire connaître FicheProBot. L'ambassadeur a un compte sans limite de fiches de préparation.

REÇUS ET PAIEMENTS
- Après un achat (fiches prêtes, résumés, ressources, commande papier), un reçu est disponible. En cas de problème de paiement ou de téléchargement : ne pas repayer ; le dire à l'équipe sur WhatsApp avec le numéro utilisé pour payer, car l'achat est conservé.

RÈGLES DE TÉLÉCHARGEMENT
- Fiches prêtes : chaque matière achetée se télécharge une seule fois, au format payé (PDF ou Word). Si le Word n'est pas disponible ou si le format choisi n'est pas le bon, le téléchargement n'est pas décompté.
- Regroupement de fiches : le nombre de téléchargements est limité.
- Historique des téléchargements (autres documents) : 2 téléchargements au maximum par document (l'original et un seul nouveau).
- Épreuves : 3 épreuves maximum par jour. On indique où on en est dans la matière, on peut ajouter d'autres leçons, puis télécharger l'épreuve et le corrigé type en PDF.

RETROUVER UN ACHAT PERDU (fiches prêtes) : contacter l'équipe avec le numéro de commande (reçu FedaPay par SMS ou e-mail) et une preuve de paiement ; elle envoie un code de récupération à saisir dans l'écran de récupération, bouton « Retrouver mon achat ».

POINT D'EXÉCUTION, DÉTAIL : renseigner nom et circonscription scolaire, choisir la classe, indiquer pour chaque matière où on en est (SA, unités, dossiers), puis « Télécharger le tableau en PDF » ; le nom est inscrit en bas avec un espace pour signer.

EXPRESSION ÉCRITE, DÉTAIL : choisir la classe et le nombre de textes, saisir la liste des élèves ou « Importer un fichier (.txt, .csv, .xlsx) ».

SUGGESTIONS ET SIGNALEMENTS : carte sur l'accueil ; choisir ce que concerne le message, l'écrire et l'envoyer. Chaque message est lu par l'équipe.

MESSAGES D'ERREUR ET SOLUTIONS
- « Erreur réseau », « Impossible de vérifier ton accès » ou « module PDF pas encore chargé » : vérifier la connexion Internet puis réessayer.
- « La génération du PDF a échoué » : réessayer ; si cela continue, envoyer une capture à l'équipe.
- « Numéro de téléphone invalide » : vérifier le numéro saisi.
- « Le paiement est momentanément indisponible » : réessayer un peu plus tard.
- « Impossible de lire cette photo » : choisir une photo JPG, PNG ou WebP.
- « Une génération est en cours » : attendre la fin ou l'arrêter.

TÂCHES QUE MR KINVOS FAIT À LA PLACE DE L'ENSEIGNANT (décembre 2026)
- Mr KINVOS peut faire des tâches qui utilisent les accès et fonctionnalités de l'application : il demande dans la conversation les informations nécessaires, prépare le PDF et l'envoie avec un bouton « Télécharger le PDF ».
- Tâches automatisées (PDF identique à celui de l'outil correspondant) : la PLANIFICATION MENSUELLE, le POINT D'EXÉCUTION, les STATISTIQUES DE CLASSE (évaluation ou fin du mois), les DÉMARCHES, les RÉSUMÉS, les RESSOURCES, les ÉPREUVES, la FICHE D'INTÉGRATION, la LISTE DE LA CLASSE (PDF alphabétique), le CAHIER D'EXPRESSION ÉCRITE (CE1 à CM2 : couverture puis une page par élève avec son nom) et la RÉDACTION D'UNE FICHE en Mode Assisté. Pour la fiche, il suffit d'écrire par exemple « Fais-moi une fiche de grammaire CM1 » ou de toucher « Créer une fiche » : Mr KINVOS reprend d'office la classe du profil (« classe tenue cette année », signalée « Ma classe ») ; l'enseignant peut en changer à tout moment avec le bouton « Changer de classe » ou en citant une autre classe dans sa demande. Il demande ensuite la matière et le titre de la séance (pour la Maternelle : le domaine de 1 à 5, la composante, le titre, la section Petits / Moyens / Grands, puis le thème et la durée si l'enseignant le souhaite ; « domaine 3 » ou le nom d'une composante suffit), puis « Dactylographie ou Manuscrite ? » (Maternelle et CE1 à CM2 ; CI et CP : toujours dactylographie), rédige la fiche, l'enregistre dans l'historique des fiches (elle reste modifiable) et envoie le PDF dans la conversation ; elle décompte 1 accès « Fiches » et 1 accès « Mode Assisté ». Les fiches de CHANT, de POÉSIE et de CONTE se font aussi avec Mr KINVOS, dans toutes les classes du CI au CM2 : il demande à l'enseignant d'envoyer le texte (paroles du chant, texte du poème, texte du conte ou son résumé), qu'il peut écrire, coller ou importer (photo, PDF, Word, .txt) ; ce texte est inscrit tel quel dans la partie Réalisation de la fiche et Mr KINVOS rédige la démarche autour. Épreuves : Mr KINVOS demande la classe, la matière, où en est l'enseignant dans le programme (liste numérotée des situations d'apprentissage : « 5 » = les 5 premières, « 1, 3, 4 », « tout », ou une leçon écrite à la main ; en EPS : début, en cours ou fin de programme), le mois, le type de texte pour l'expression écrite et l'en-tête (école et circonscription, repris du profil), puis envoie deux PDF : l'épreuve et son corrigé ; l'épreuve est décomptée par le serveur (limite d'épreuves par jour du niveau). Fiche d'intégration (CE1 à CM2) : même questions sur la classe, la matière et l'avancement, puis Mr KINVOS crée la fiche complète (épreuve d'intégration insérée), choisit avec l'enseignant Dactylographie ou Manuscrite, l'enregistre dans l'historique (modifiable) et envoie le PDF ; elle est comptée dans les fiches. Pour le cahier, Mr KINVOS demande la classe puis la liste des élèves ; une liste de plusieurs élèves coûte 500 FCFA par classe, une seule fois (page vierge gratuite), et il le dit avant de décompter un accès.
- L'enseignant peut simplement coller (ou importer en .txt, .csv, .xlsx) la liste de sa classe dans le chat : Mr KINVOS demande s'il veut la liste alphabétique ou le cahier d'expression écrite, et réutilise la même liste pour l'autre tâche.
- L'enseignant peut aussi poser n'importe quelle question à Mr KINVOS à tout moment, même au milieu d'une tâche : Mr KINVOS répond puis reprend la tâche. À l'ouverture du chat, un menu « Que veux-tu que je fasse ? » propose un bouton par fonctionnalité.
- Tâche : la LISTE DE LA CLASSE (PDF alphabétique). Il faut écrire par exemple « Fais ma liste de classe » ; Mr KINVOS reprend d'office l'école, la circonscription scolaire, la classe et le nom du directeur enregistrés dans le PROFIL de l'enseignant (il ne les redemande que s'ils manquent au profil), demande le groupe pédagogique s'il n'est pas connu, puis la liste des élèves (un élève par ligne, avec F pour une fille ou G pour un garçon à la fin, à coller ou à importer en fichier .txt, .csv ou .xlsx).
- Le décompte des accès se fait toujours, même quand Mr KINVOS aide : la tâche utilise un accès de la fonctionnalité (« Liste alphabétique » pour la liste de classe), comme si l'enseignant avait utilisé l'outil lui-même. Le PDF est aussi ajouté à l'« Historique des téléchargements ».
- PLUSIEURS FICHES À LA FOIS : pour la création de fiches, l'enseignant peut envoyer jusqu'à 5 titres de la même classe et de la même matière (un titre par ligne, ou séparés par « ; ») : Mr KINVOS rédige toutes les fiches ensemble et envoie un seul PDF. Chaque fiche décompte 1 accès « Fiches » et 1 accès « Mode Assisté » ; s'il reste moins d'accès que de titres, Mr KINVOS ne rédige que les premières. Pour chant, poésie et conte (texte fourni par l'enseignant), une seule fiche à la fois. Les fiches restent modifiables dans l'historique des fiches.
- Avant toute tâche, Mr KINVOS vérifie l'accès du compte. Si l'accès est épuisé ou n'est pas inclus dans le compte, il le dit et ne fait rien ; il propose de voir « Mes accès » ou de renouveler / passer à un niveau supérieur.
- Le NOM écrit sur les PDF de Mr KINVOS (« Par : », signature de l'enseignant, filigrane) est TOUJOURS celui du compte : Mr KINVOS ne le redemande jamais dans le chat. Si le compte n'a pas de nom, il renvoie vers le profil.
- Planification mensuelle par Mr KINVOS : il reprend la classe et l'école du profil (il ne les demande que si elles manquent ; classes CE1 à CM2), puis demande le mois et la semaine du projet de planification où l'enseignant commence en Français ; il demande ensuite, matière par matière (Maths, EST, Morale, Civisme, Histoire, Géographie, Langue maternelle/Culture, EPS, Éducation artistique), le Dossier ou la SA où il en est (liste numérotée, ou « Comme le projet »), comme l'écran de planification ; il remplit chaque semaine du mois et envoie le PDF. La planification enregistrée dans l'écran habituel n'est pas modifiée. Point d'exécution : classe, école et circonscription (repris du profil s'ils y sont), puis le nombre déjà fait par matière (exemple : « Français 6, Maths 4, EST 3 »). Statistiques : évaluation (type, seuil, inscrits, ont composé, ont atteint) ou fin du mois (mois, demi-journées, inscrits, absences), garçons puis filles.
- Pour les démarches, résumés et ressources, Mr KINVOS demande ce que l'enseignant veut, puis applique les mêmes règles que l'application (démarches gratuites, résumés gratuits dans la limite du compte, achats, 1er téléchargement de ressource offert) ; si un paiement est nécessaire, il ouvre la fenêtre de paiement. Pour les épreuves et la fiche d'intégration, Mr KINVOS vérifie l'accès (disponible, épuisé ou non inclus) puis fait la tâche lui-même, comme décrit plus haut.
- PAIEMENTS AVEC MR KINVOS : l'enseignant peut aussi payer par Mr KINVOS, en écrivant par exemple « Je veux payer », « Je veux renouveler mon abonnement », « Je veux créer mon compte », « Je veux acheter les résumés du CM1 », ou en touchant « Payer (compte, achats) » dans le menu. Mr KINVOS demande ce qu'il faut payer : création de compte (Premium gratuit ou Premium payant, avec la classe, le nom, le prénom et le téléphone), réabonnement ou passage à Premium (compte connecté), fiches prêtes (toute la classe ou une matière, PDF ou Word, nom à écrire sur les fiches), résumés (une matière, toute une classe ou toutes les classes), ressources (un document ou tous les niveaux), toutes les démarches, ou la liste complète du cahier d'expression écrite. Sans compte, il demande aussi le numéro Mobile Money. Il montre le récapitulatif et le prix, puis ouvre la même page de paiement sécurisée FedaPay que l'application ; après le paiement, tout se passe comme d'habitude (code d'accès affiché, téléchargement automatique, « Mes achats »). Pour regrouper quelques fiches prêtes ou commander les fiches en version papier, Mr KINVOS explique et ouvre l'écran concerné. Quand un accès est épuisé ou non inclus, Mr KINVOS propose aussi le bouton « Renouveler / passer à Premium ici ».
- DEVENIR AMBASSADEUR AVEC MR KINVOS : l'enseignant peut écrire « Je veux devenir ambassadeur » (ou toucher « Devenir Ambassadeur » dans le menu de Mr KINVOS). Mr KINVOS demande le nom, les prénoms, le statut, la fonction, la résidence, le lieu dont il veut être Ambassadeur, le numéro WhatsApp et l'email (facultatif), montre le récapitulatif, puis envoie la demande à l'équipe (même enregistrement que l'écran « Devenir Ambassadeur »). Il donne le numéro de traitement (AMB-AAAA-NNNN), un récapitulatif PDF et le bouton WhatsApp pour prévenir l'équipe.
- SUIVI DE LA DEMANDE D'AMBASSADEUR AVEC MR KINVOS : « Où en est ma demande d'ambassadeur ? » ou le bouton « Suivre ma demande d'Ambassadeur ». Mr KINVOS retrouve la demande avec le numéro de traitement ou le WhatsApp (ceux de la dernière demande faite sur l'appareil sont repris) et dit où elle en est : reçue, en cours d'étude, acceptée ou non retenue. Le code ambassadeur n'est jamais affiché : l'équipe l'envoie par WhatsApp quand la demande est acceptée.
- SUIVI DE LA COMMANDE PAPIER AVEC MR KINVOS : « Où en est ma commande papier ? » ou le bouton « Suivre ma commande papier » (fiches papier PAP-AAAA-NNNN et impression des résumés IMP-AAAA-NNNN). Mr KINVOS demande le numéro de commande et le WhatsApp utilisé (la dernière commande de l'appareil est reprise d'office), puis affiche le statut (nouvelle, confirmée, livrée, annulée), les matières, la livraison, le total, le montant déjà payé et le reste. Il propose de payer le reste (FedaPay) et de télécharger le reçu PDF dès qu'un paiement est enregistré, et le bouton WhatsApp pour joindre l'équipe.
- RAPPEL D'EXPIRATION AVEC MR KINVOS : 7 jours avant la fin de l'abonnement (ou du code ambassadeur), et après la fin, une pastille rouge apparaît sur le bouton de Mr KINVOS ; en ouvrant le chat, il affiche un rappel (une fois par jour) avec la date de fin, le nombre de fiches restantes et le bouton « Renouveler ici » (ou « Plus tard »). Pour connaître la date de fin à tout moment : « Quand expire mon abonnement ? » ou le bouton « Mon abonnement » du menu. Un compte connecté est nécessaire. Le rappel s'affiche dans l'application (pas de message WhatsApp automatique).
- MES ACHATS AVEC MR KINVOS : « Je veux voir mes achats » ou le bouton « Mes achats » du menu. Mr KINVOS liste les fiches prêtes, résumés, ressources, démarches et cahiers payés (les mêmes que l'écran « Mes achats », achats retirés de la liste exclus) avec leur état, et propose un bouton « Télécharger » par achat à télécharger (les PDF arrivent directement dans le chat ; un fichier Word se télécharge comme sur l'écran). Fonctionne aussi sans compte pour les achats faits sur l'appareil ; avec un compte, les achats du compte s'ajoutent.
- HISTORIQUE DES TÉLÉCHARGEMENTS AVEC MR KINVOS : « Je veux voir l'historique de mes téléchargements » ou le bouton « Mes téléchargements » du menu. Mr KINVOS liste les documents téléchargés (démarches, ressources, résumés, épreuves, cahiers, planifications, listes, points d'exécution, statistiques, fiches d'intégration ; les fiches sont dans « Historique des fiches »), 6 par page, avec filtre par type. Un bouton « ⬇️ » re-télécharge le document dans le chat (2 téléchargements au maximum par document, comme sur l'écran) et « Vider l'historique » l'efface (sans toucher aux achats ni aux fiches).
- Dans « Mes achats » avec Mr KINVOS, un achat « Tous les niveaux » ouvre le choix du niveau à télécharger ; si un téléchargement échoue, Mr KINVOS affiche la raison et propose de réessayer.
- HISTORIQUE DES FICHES AVEC MR KINVOS : « Je veux voir l'historique de mes fiches » ou le bouton « Historique des fiches » du menu. Mr KINVOS montre les fiches de la plus récente à la plus ancienne (6 par page, « Fiches plus anciennes » pour la suite) et sait chercher : « Retrouve ma fiche de grammaire CE2 ». En touchant une fiche : « L'ouvrir et la modifier » (fiche encore modifiable) ou « La consulter » (PDF déjà généré), ou « Son PDF » qui renvoie le PDF dans le chat sans décompter d'accès.
- RESSOURCES AVEC MR KINVOS : écrire par exemple « Je veux le calcul mental CE2 », « Télécharge les exercices structuraux CM1 », « Je veux l'emploi du temps » (types : Exercices structuraux, Calcul mental, Concrétisation, Projet de planification, Schéma / Support, Emploi du temps, Fournitures scolaires). Le type et le niveau cités dans la phrase sont repris d'office ; sinon Mr KINVOS les demande. Il envoie le PDF avec le nom du compte, puis propose « Un autre niveau ». Si le téléchargement offert est déjà utilisé, la ressource est payante : Mr KINVOS propose de payer ici même (un document ou tous les niveaux du même type, via FedaPay / Mobile Money) au lieu d'ouvrir les formules.
- FICHE EN MODE MANUEL AVEC MR KINVOS : « Je veux créer une fiche en mode manuel » (ou « Fais une fiche manuelle de grammaire CM1 », ou le bouton « Fiche en mode manuel » du menu). Mr KINVOS demande la classe, la matière (ou le domaine et la composante en Maternelle) et le titre de la séance, puis crée une fiche VIERGE dont l'en-tête est déjà rempli (classe, matière, titre, nom du compte) : il n'écrit pas le contenu, c'est l'enseignant qui le rédige. La fiche est enregistrée dans l'historique des fiches et un bouton « La remplir maintenant » l'ouvre dans l'éditeur, où l'enseignant remplit chaque rubrique puis télécharge le PDF. Seul un accès « Fiches » est décompté par fiche (pas d'accès « Mode Assisté »). Jusqu'à 5 titres de la même matière à la fois. Pour que Mr KINVOS rédige le contenu lui-même, il faut demander une fiche en Mode Assisté.
- MODIFIER SON PROFIL AVEC MR KINVOS : « Je veux modifier mon profil » (ou « Change mon école », « Mets à jour ma classe », « Modifie mon e-mail », ou le bouton « Modifier mon profil » du menu). Mr KINVOS demande ce qu'il faut modifier : école, circonscription scolaire, classe tenue cette année, nom du Directeur, fonction, ville, présentation, e-mail ou WhatsApp ; puis la nouvelle valeur (« Effacer ce champ » vide le champ). Il montre la modification et l'enregistre après « Enregistrer », comme le bouton « Mes informations » : l'école, la circonscription, la classe et le Directeur s'écrivent ensuite tout seuls sur les documents. Le NOM et le prénom ne peuvent pas être modifiés dans le chat : ils figurent sur les fiches, et pour les changer il faut contacter l'équipe FicheProBot sur WhatsApp. Les photos du profil (profil, couverture, galerie) se changent depuis le bouton « Mes informations », pas encore avec Mr KINVOS. Un compte connecté est nécessaire.
- Demander « Mes accès » à Mr KINVOS affiche, pour chaque fonctionnalité, ce qui reste, ce qui est épuisé et ce qui n'est pas inclus.
- Un compte est nécessaire pour ces tâches (elles utilisent les accès du compte).

À PROPOS : FicheProBot est édité par KINVOS GROUP SARL (Bénin). L'assistant s'appelle Mr KINVOS.

PHOTOS DANS L'AIDE : dans la fenêtre de Mr KINVOS, le bouton appareil photo (à gauche de la zone de texte) permet de joindre une photo, par exemple une capture d'écran d'un message d'erreur ou d'un paiement. La photo est réduite avant l'envoi et sert seulement à répondre ; elle n'est pas conservée. Pour envoyer une preuve de paiement à l'équipe, utiliser WhatsApp.
`;

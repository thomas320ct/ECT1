# ECT Performance — version 2

Application web progressive (PWA), gratuite, conçue pour organiser et mesurer le travail en prépa ECT.

## Fonctionnalités
- Tableau de bord : objectifs quotidiens, temps travaillé, cartes dues et indicateurs.
- Planning personnel : tâches par matière, échéance, durée, priorité et charge des 7 prochains jours.
- Séances de travail : minuteur, objectif précis, débrief et historique.
- Révisions : cartes de rappel actif avec répétition espacée, recherche et filtres.
- Résultats : notes sur différents barèmes, coefficients et moyenne générale pondérée.
- Carnet d'erreurs : erreur, cause et méthode corrective à retenir.
- Personnalisation et sauvegarde/restauration JSON.
- Interface mobile et fonctionnement hors ligne après première visite.

## Publication gratuite
Dans GitHub : Settings > Pages > Deploy from a branch > main > /(root). Ouvre ensuite l'adresse GitHub Pages dans Safari. Sur iPhone, utilise Partager > Sur l'écran d'accueil > Ajouter.

## Données et limites
Les données sont stockées localement dans le navigateur via localStorage. Il n'y a pas de compte ni de synchronisation automatique entre appareils. Exporte régulièrement une sauvegarde JSON. Aucune IA ni API payante n'est intégrée. Le minuteur ne fonctionne que lorsque la page reste ouverte.


## Compte et synchronisation en ligne (option gratuite)
Une configuration Supabase Free est préparée dans `supabase/schema.sql` et expliquée dans `SUPABASE_SETUP.md`. Elle prévoit un compte et une ligne de données privée par utilisateur avec Row Level Security. Le branchement de l'interface nécessite encore la création du projet Supabase et la fourniture du Project URL et de la clé anon/publishable. Ne jamais utiliser la clé service_role dans le navigateur.

Le plan Supabase Free est limité et les projets inactifs peuvent être mis en pause. L'IA via un fournisseur externe n'est pas garantie gratuite : aucun appel payant ne sera activé sans accord explicite. Voir https://supabase.com/pricing.


## Compte et synchronisation en ligne

La version 2.4 intègre la connexion Supabase (e-mail / mot de passe) et la synchronisation du contenu de l'application dans la table privée `user_data`. Le stockage local reste actif pour permettre une utilisation hors ligne. Lorsqu'une sauvegarde locale et une sauvegarde cloud existent déjà, l'application demande explicitement laquelle conserver.

Configuration requise une seule fois :
1. Exécuter `supabase/schema.sql` dans le SQL Editor du projet Supabase.
2. Le Project URL et la clé publishable du projet sont configurés dans le client web. La clé secrète `sb_secret_` ne doit jamais être intégrée à l'application ni au dépôt.
3. Déployer la version GitHub Pages et tester la création de compte, la confirmation e-mail, la connexion et la synchronisation sur un second appareil.

Le SDK Supabase est chargé depuis jsDelivr ; la première connexion nécessite Internet. Sans réseau, les fonctionnalités locales restent disponibles.


## Version 2.7 — Coach pédagogique

- Diagnostic à partir des notes, séances, cartes et erreurs enregistrées.
- Priorisation automatique de la matière la plus fragile parmi les matières notées.
- QCM d'entraînement et corrections expliquées pour les questions intégrées.
- Dialogue local fondé sur les données personnelles de l'application.
- Cette version n'intègre pas encore un modèle génératif ChatGPT : une API de modèle externe nécessite une configuration sécurisée et peut entraîner des frais distincts de l'abonnement ChatGPT. Aucun service payant n'est activé.

## Version 2.8 — profils de classe ECT / ECG

- La création d'un compte demande obligatoirement de choisir ECT1, ECT2, ECG1 ou ECG2.
- Le choix est enregistré dans les métadonnées du compte Supabase et dans les données personnelles synchronisées.
- Les matières, les objectifs quotidiens, les repères de programme et une première banque de QCM s'adaptent au parcours déclaré.
- Les anciens comptes peuvent renseigner ou modifier leur classe dans Réglages.
- Pour ECG, le contenu ESH ou HGG reste à préciser selon l'option choisie dans l'établissement ; les repères affichés ne constituent pas encore un programme exhaustif.

## Version 2.9 — fiches de cours à partir de photos

- Nouvel espace « Mes cours » : import de plusieurs photos par chapitre, OCR multilingue (français, anglais, espagnol) et édition du texte reconnu avant génération.
- Les photos sont stockées dans un bucket Supabase privé, avec des règles Storage limitant lecture, ajout et suppression au dossier de l'utilisateur connecté. Les textes, fiches et cartes sont synchronisés avec les données de son compte.
- Génération locale d'un résumé, d'une liste de notions, d'une carte mentale structurée, de flashcards, d'un QCM et de pistes de khôlles à partir du texte corrigé.
- Liens vers les annales officielles BCE et la présentation des épreuves ECT.
- Limite importante : les supports générés reposent actuellement sur des règles d'extraction et de reformulation, pas sur un grand modèle d'IA. Les QCM et khôlles sont des entraînements de départ à vérifier avec le cours et l'enseignant ; ils ne prétendent pas prédire les sujets. Les annales BCE sont accessibles par lien, mais leur contenu n'est pas encore automatiquement ingéré pour produire des sujets.
- L'OCR et l'envoi des photos nécessitent Internet et un compte connecté. Les photos sont privées. L'espace de stockage Supabase Free reste soumis aux quotas du plan.


## Version 3.0 — retrait des modules non aboutis

Les sections « Mes cours » et « Professeur » ont été retirées de l'interface. Leur niveau actuel ne répondait pas encore à l'objectif d'un véritable professeur IA fiable et de supports de cours de qualité concours. Aucun service d'IA payant n'est utilisé ou activé. Ces fonctionnalités pourront être réintroduites ultérieurement si une solution réellement gratuite et suffisamment performante est disponible.


## Fil d’actualité quotidien (version 3.1)

- Sélection prioritaire d’articles économiques, politiques et géopolitiques : économie, décisions publiques, élections, relations internationales, conflits, entreprises, commerce et marchés.
- Agrégation automatique de flux RSS publics (Le Monde, BBC, Deutsche Welle, Nachrichtenleicht et Al Jazeera), sans clé API ni abonnement payant. Les sujets météo, fêtes, divertissement et faits divers sans enjeu économique ou politique sont écartés par un filtre thématique multilingue.
- Le fichier quotidien est actualisé automatiquement plusieurs fois par jour par GitHub Actions ; l’application charge la sélection lors de la première ouverture de chaque date locale.
- Les articles affichent leur média, leur date, un résumé court et un lien vers la source originale.
- Les favoris sont enregistrés dans les données de l’utilisateur et suivent la synchronisation Supabase déjà activée.
- Sources utilisées : Le Monde, BBC News, Nachrichtenleicht (Deutschlandfunk), Deutsche Welle et Al Jazeera.
- Les actualités restent accessibles hors ligne si elles ont déjà été chargées ; les nouvelles actualités nécessitent une connexion Internet.


## Actualités personnalisées par langue vivante B (version 3.2)

Le fil quotidien vise cinq actualités pertinentes : une économique, une politique et une internationale en français, une en anglais et une dans la LVB choisie (espagnol, allemand, arabe ou chinois). Les articles sont filtrés selon des mots-clés économiques, politiques et géopolitiques dans chaque langue ; si aucun article ne répond aux critères, le système préfère afficher moins d’articles plutôt que de compléter avec un sujet hors thème. Les articles LVB des quatre langues sont récupérés dans le fichier quotidien, puis l’application n’affiche que celle du profil. La langue choisie est enregistrée dans le profil local et dans les métadonnées du compte Supabase. L’agrégation utilise des flux RSS publics gratuits ; la disponibilité dépend de la publication des médias.

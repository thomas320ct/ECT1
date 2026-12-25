# Activer le compte et la synchronisation Supabase (offre gratuite)

Cette configuration utilise uniquement le plan Supabase Free. Aucun abonnement ni moyen de paiement n'est nécessaire pour démarrer dans les quotas gratuits.

## Ce que couvre le plan gratuit
- Authentification par e-mail/mot de passe.
- Base PostgreSQL de 500 Mo par projet.
- Jusqu'à 50 000 utilisateurs actifs mensuels indiqués dans l'offre.
- 5 Go de transfert sortant et 500 000 appels Edge Functions.
- Attention : un projet gratuit peut être mis en pause après une semaine de faible activité. Les sauvegardes automatiques ne sont pas incluses.
Vérifier les limites en vigueur : https://supabase.com/pricing

## Étapes à faire une seule fois
1. Créer un compte sur https://supabase.com/ puis un projet avec le plan **Free**.
2. Choisir un mot de passe robuste pour la base et conserver les identifiants du projet en lieu sûr.
3. Dans le tableau de bord Supabase, ouvrir **SQL Editor**, coller le contenu de `supabase/schema.sql`, puis cliquer sur Run.
4. Dans **Project Settings > API**, copier le **Project URL** et la clé **anon / publishable** (jamais la clé `service_role`).
5. Communiquer ces deux valeurs pour terminer le branchement de l'application. La clé anon est conçue pour être utilisée côté navigateur ; la sécurité des données repose sur les politiques RLS du schéma.

## Données locales
Les données déjà présentes sur l'appareil ne doivent pas être effacées. La migration doit d'abord lire `localStorage.ectPerformance`, envoyer une copie dans le compte connecté, vérifier la réussite, puis seulement activer la synchronisation. L'export JSON reste disponible comme sauvegarde.

## Fonctionnalités connectées et coût
- Actualités et ressources : privilégier des flux publics et des liens vers les ressources officielles.
- IA : la base et l'authentification gratuites ne rendent pas les appels à un modèle IA gratuits. Une IA hébergée par un fournisseur peut demander une clé et être facturée. Aucun service payant ne doit être activé sans accord explicite. Une première version peut proposer des exercices générés par règles/modèles locaux, mais ce n'est pas équivalent à un véritable modèle conversationnel.

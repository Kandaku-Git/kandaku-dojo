# Livraison des fiches hors ligne

## Contrôles pour les prochaines versions

1. Vérifier les branches et identifier le commit à qualifier. Conserver la référence du dernier déploiement sain. Les domaines Dev et Production ont des stockages distincts.
2. Dans une copie isolée hors de kDrive, suivre le [README](../README.md) pour générer et tester les deux configurations dans des sorties neuves. Comparer les résultats du KPlayer et du sitemap aux [repères du catalogue](migration-multipage.md). Contrôler les empreintes des WebP et les renvois de Gojushio Sho vers Keito et Seiryuto.
3. Après accord pour Dev, vérifier la Preview Vercel avec un accès autorisé. Tester les [parcours hors ligne](hors-ligne-pilote.md), le tri, la reprise et « Tout enregistrer ». Le lot complet doit couvrir chaque technique et chaque kata détaillé. Vérifier la réouverture hors réseau et le retour en ligne.
4. Après accord distinct pour la production, vérifier le commit sur `main` et laisser Vercel générer la sortie de production. Une Preview contient `noindex`. Contrôler le domaine, le [référencement](referencement.md) et le [cache des ressources](cache-techniques.md).
5. Vérifier que `/kandaku-hors-ligne-sw.js` et `/_hors-ligne/manifeste.json` répondent en HTTP 200 avec les types JavaScript et JSON attendus et `Cache-Control: no-cache, must-revalidate`. Vérifier que les enregistrements antérieurs restent lisibles sur la même origine avec un profil de test.

## Retour arrière

Identifier la dernière version saine et vérifier sa compatibilité avec les copies enregistrées avant tout retour autorisé. Le secours décrit dans l’archive concerne le retour à une version dépourvue de service worker. Le [script de préparation](../scripts/prepare-repli.cjs) refuse une source qui contient déjà le système hors ligne. Préserver les caches des visiteurs.

---

# Archives — Première publication du hors ligne

Les procédures, références et résultats qui suivent concernent la première livraison du 13 décembre 2026. Pour les prochaines versions, utiliser les contrôles en tête de ce document.

## État qualifié le 13 décembre 2026

Point de départ main 026661cc1f85af42edc1ba9457ccf23597325ce9 et dev fdb301e5eb30f9b48b7f753d15618e93ffd641cd. Le commit 291d13e contient les changements applicatifs. Le commit suivant ajoute ce guide et les outils de secours, exclus des fichiers publics. Le rapport de livraison identifie la tête exacte à livrer. Le candidat ne change ni les domaines ni les paramètres Vercel.

Les visiteurs de dev.dojo.kandaku.com et dojo.kandaku.com ont deux stockages indépendants. Aucune copie ni préférence ne passe automatiquement de l’un à l’autre. En production il faudra enregistrer à nouveau les fiches souhaitées.

## Publication après décision explicite

1. Vérifier les références distantes de main et dev, la filiation et le SHA du rapport. En cas de divergence, requalifier le résultat de fusion. Conserver l’identifiant du déploiement Production sain, son arbre Git et une copie du kit de repli.
2. En copie Git propre hors kDrive, Node 24, npm ci. Définir VERCEL=1, VERCEL_ENV=production et VERCEL_GIT_COMMIT_REF=main. Exécuter npm run build puis node --test scripts/*.test.cjs. Refaire en répertoire neuf pour preview/dev. Contrôler 71 lecteurs, 441 WebP, 563 renvois, 88 URL, absence du test de secours en production. Voir le journal de migration.
3. Après accord, fusionner dev dans main par une demande de fusion avec commit de fusion, sans autre changement. Vérifier que l’arbre du résultat est celui du candidat. Laisser Vercel reconstruire sur main. Ne pas promouvoir le build Preview qui embarque noindex. Attendre Ready, vérifier environnement Production, SHA de fusion, alias et domaine.
4. Sur le domaine réel après livraison, contrôler les réponses GET de /, /robots.txt, /sitemap.xml, /google5a83ec0721e8947c.html, /kandaku-hors-ligne-sw.js et /_hors-ligne/manifeste.json. Attendre 200, types JS et JSON corrects, Cache-Control no-cache, must-revalidate pour ces deux derniers, aucune directive noindex sur les pages éditoriales. Contrôler canoniques, outils absents (404 sur /techniques/test-image-secours/), gestion et bibliothèque en noindex, ressource avec empreinte immutable. En cas de désaccord des en-têtes ou de réponse HTML à la place du JS, suspendre la validation.
5. Avec un profil de test neuf, contrôler menu, Manji Uke, Godan 34, Juji Uke, diagramme et vocabulaire, kata avec renvoi et retour. Interrompre puis reprendre le lot, vérifier 71 fiches, mode hors réseau après fermeture et retour en ligne. Sur Safari iOS normal, enregistrer deux techniques et un kata complet, préférer la lecture en ligne sur une fiche, remplir le lot, fermer Safari, passer en mode avion et rouvrir /navigation-hors-ligne/. Vérifier les comptes et un renvoi. Reconnecter, actualiser après une nouvelle version, fermer et répéter. Une perte reproductible en profil normal exige une analyse avant poursuite.

## Fonctionnement et limites

Inscription à la racine avec updateViaCache none, installation par skipWaiting, activation par clients.claim. Le worker limite ses interceptions aux GET de même origine et aux chemins reconnus. Le manifeste revalidé, les documents de téléchargement et le worker passent au réseau. Les copies locales validées servent selon la préférence et la disponibilité. Le cache kandaku-dojo-bibliotheque-1 conserve index, préférences et contenus adressés par empreinte. Le manifeste de schéma 3 décrit les octets et SHA-256. Les documents HTML de téléchargement sont séparés des pages susceptibles de recevoir la barre Preview. La validation précède la bascule de l’index. Reprendre en ligne pour compléter les copies interrompues. La fermeture, l’éviction et les profils privés peuvent interrompre ou effacer des données.

## Repli après autorisation

1. Si le déploiement n’a jamais servi de worker, le retour Vercel au déploiement sain reste possible. Si des visiteurs ont reçu le worker, une ancienne sortie sans le script ne garantit pas sa désinscription. Préférer le repli ci-dessous. En urgence un retour Vercel simple ne dispense pas de le servir ensuite.
2. Sur une branche de correction depuis la fusion, vérifier ses parents et les changements intervenus depuis. Pour une fusion classique dont le premier parent est l’ancienne main, préparer git revert --no-commit -m 1 SHA_DE_FUSION. Pour une avance rapide, restaurer par des commits inverses du plus récent au plus ancien, sans réécriture distante. Vérifier la concordance avec le site sain. Récupérer depuis le candidat scripts/prepare-repli.cjs et scripts/repli-worker.js et conserver la règle de revalidation de /kandaku-hors-ligne-sw.js.
3. Dans cette seule correction, fixer buildCommand à npm run build && node scripts/prepare-repli.cjs _site _repli et outputDirectory à _repli dans vercel.json. Produire dans un espace neuf. Le script refuse une sortie source hors ligne ou une destination existante. Pour une répétition locale depuis le candidat, utiliser node scripts/prepare-repli.cjs CHEMIN_ANCIEN_SITE DOSSIER_NEUF. Le résultat doit contenir exactement les fichiers sains et un seul ajout à la racine, kandaku-hors-ligne-sw.js. Aucun appel de ce script dans le build normal.
4. Tester en Preview protégée, puis après accord livrer la correction sur main et vérifier le déploiement Vercel. Servir le secours sur la même origine, au même chemin, en JS 200 sans redirection. Il prend le contrôle, laisse les requêtes au réseau sans gestionnaire fetch, puis se désinscrit sans supprimer les caches. Garder ce fichier disponible jusqu’à réactivation pour les visiteurs revenant tardivement. Une machine déconnectée ne reçoit le secours qu’après reconnexion. Fermer tous les onglets du site puis rouvrir en ligne une route éditoriale. Contrôler l’absence d’inscription, l’ancienne illustration GIF et la navigation réseau. Les anciennes commandes ne fonctionnent plus pendant ce repli. Éviter toute purge.
5. Après correction et nouvelle recette, rétablir par un nouveau commit les sources validées, buildCommand npm run build et outputDirectory _site. Vérifier que le worker actif remplace le secours, que le cache reste compatible et que les fiches enregistrées redeviennent lisibles. Ne jamais republier directement un ancien build Preview.

## Répétition locale

L’ancienne production simulée compte 553 fichiers. Le repli en conserve chaque octet et ajoute le seul worker. Depuis main sans inscription, le candidat installe le worker et enregistre 71 fiches. Après redémarrage déconnecté, repli en ligne, contrôle de Zuki en GIF, réactivation et nouveau redémarrage déconnecté, les 71 copies et la préférence de Zuki restent disponibles. Essai local sous Chromium et WebKit persistant Windows avec ressources externes maîtrisées. La transition depuis fdb301e a aussi conservé les 71 enregistrements sous Firefox. Des délais sur les navigations directes et une désinscription concurrente durant une actualisation forcée imposent de vérifier l’état final après fermeture. Aucune garantie de délai de propagation aux clients absents. Aucune manœuvre sur la production réelle.

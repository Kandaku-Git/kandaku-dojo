# Pilote hors ligne — branche dev

Seul un build Vercel Preview dont la branche Git est exactement `dev` génère
le service worker, les commandes, les neuf pages du socle et le manifeste.
Les URL de lecture sont les URL ordinaires. Les pages du socle n'ajoutent ni
images ni polices externes. Le sitemap et la production excluent ces routes.

Le pilote propose Heian Shodan seul ou avec ses renvois et Hachiji Dachi en
enregistrement séparé. Le stockage est propre au navigateur et au sous-domaine.
Les commandes sont sur les lignes des listes Techniques et Mes fiches hors ligne,
pas dans le lecteur plein écran.
Les fichiers sont indexés par SHA-256, partagés entre les packs et contrôlés
avant publication du pointeur local. En lecture forcée en ligne, la fiche et
ses ressources viennent du serveur et les octets modifiés sont téléchargés en
tâche de fond. Une interruption, un mauvais hash ou un refus de stockage ne
remplace pas un enregistrement complet. Les copies encore affichées gardent
leurs fichiers le temps de leur session. Le lecteur et son déroulement restent
les mêmes qu'en ligne. Les polices distantes ne sont pas demandées depuis une
copie locale.

Dans une copie isolée, définir `VERCEL_ENV=preview` et
`VERCEL_GIT_COMMIT_REF=dev`. Lancer `npm run build` (contrôle KPlayer inclus),
puis `node --test scripts/offline-shell.test.cjs scripts/offline-runtime.test.cjs`.
Construire séparément pour production/main afin de vérifier l'absence de sorties
et commandes hors ligne. Les essais en cache navigateur restent à compléter sur
Safari iOS et Chrome Android après fermeture de l'application.

Pour interrompre le pilote, annuler son commit sur dev. Les données existantes
demeurent dans les profils qui les ont téléchargées. Pour retirer aussi leurs
copies, supprimer les données de `dev.dojo.kandaku.com` dans le navigateur, ou
préparer puis tester un worker de retrait à la même URL avant une désactivation
pour tous les profils. Aucun cache de production n'est concerné.

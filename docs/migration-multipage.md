# Migration multipage

## Références

- GitHub : `Kandaku-Git/kandaku-dojo`.
- Base de `refonte` et production : `116508e02f195a4ec2ef3d0ebffee7a7cdc8dfe2`.
- `dev` : `d07e5005045a5526d4874152d15f44fc8c2ab88d`.
- Arbre commun : `ba9cb894844ab0bb9bf2cbfab225f618d2351794`.
- Retour arrière Vercel : `2gvsQFB4NEBVa3HdkJm3W5hBboyW`.
- Production : https://dojo.kandaku.com/. Développement public : https://dev.dojo.kandaku.com/ via GitHub Pages sur `dev`. Le futur Preview Vercel de `refonte` nécessitera un accord de publication.

Le clone est dans `C:\workspace\kandaku-dojo`, hors kDrive. Le dossier kDrive
reste la réserve des variantes, archives et illustrations en cours.

## Procédure locale

Le clone a été créé avec `git clone https://github.com/Kandaku-Git/kandaku-dojo.git C:\workspace\kandaku-dojo`,
puis `git switch -c refonte 116508e02f195a4ec2ef3d0ebffee7a7cdc8dfe2` dans le clone.
`git status --short --branch`, `git rev-parse HEAD` et `git ls-remote` vérifient
respectivement l'état local, la base et les têtes distantes.

Avec Node.js 24 : `npm ci`, `npm run dev`, puis ouvrir `/liens/` sur le port
indiqué. `npm run build` compile dans `_site/`. Ne versionner ni `_site` ni
`node_modules`. Si npm ne reconnaît pas la chaîne TLS sur Windows alors que
l'autorité est dans le magasin système, `NODE_OPTIONS=--use-system-ca` peut
être défini pour la session en gardant la vérification TLS active.

## Pilote

Eleventy 3.1.8 est l'unique dépendance directe. Nunjucks génère `/liens/`.
Le gabarit reprend l'en-tête et les classes du site, avec un vrai lien d'accueil,
des métadonnées par page et un script limité au menu. Les liens utiles et les
entrées du menu partagent les données existantes avec le OnePage.

Le build copie l'entrée OnePage, ses scripts, les visuels web de `images/`,
les scripts et séquences issus des identifiants du catalogue et l'ancienne
page Tekki Shodan. Le contrôle du nombre d'images et de la casse échoue
explicitement si une fiche est incomplète. Les fichiers de travail kDrive
et les fichiers auxiliaires Windows restent hors de la sortie.

Le menu racine ouvre `/liens/`. Les autres entrées du gabarit pointent
temporairement sur les fragments reconnus par le menu racine. Supprimer
cette passerelle lorsque les routes correspondantes existent. Les couleurs
personnalisées ne persistent pas à travers un rechargement de document.
Décider ultérieurement si deux valeurs dans localStorage doivent les conserver.

## Qualification et suite

- Installation reproductible avec npm ci et build local sous Node 24.21.0.
- Le build résout 71 fiches et 343 images et conserve l'URL historique de Tekki Shodan.
- Référence avant modification capturée dans le navigateur Codex. Pilote comparé sur ordinateur et à 390 px. Contrôles du menu, du clavier, de l'accès direct, du logo et de l'aller-retour avec le OnePage.
- Fiche Age Empi Uchi ouverte depuis le OnePage généré. Safari iOS et Chrome Android réels restent à qualifier.
- Les deux 404 locaux de la racine, vocabulaire historique et script Speed Insights hébergé par Vercel, sont antérieurs au pilote. La page historique Tekki Shodan conserve aussi ses anciennes références manquantes.
- Étape suivante après validation : pilote KPlayer avec Age Empi Uchi, Tekki Shodan et Heian Godan. Les six pages de catégories restent une décision ouverte. Elles peuvent partager un modèle et le catalogue existant, avec un accès en un clic depuis les tuiles. Vérifier le retour et l'état de la catégorie avant de choisir.

## Production et retour arrière

Pour un futur Preview, proposer dans `refonte` une configuration Vercel
versionnée avec `npm ci`, `npm run build`, sortie `_site` et Node 24.x via
`engines`. Vérifier l'accès protégé sur l'URL Preview et un éventuel en-tête
`X-Robots-Tag: noindex` avant diffusion. Les paramètres globaux et les domaines
ne font pas partie du pilote. La production continue de pointer sur le
déploiement de référence. Après une publication future approuvée, le retour
consisterait à réactiver ce déploiement et à vérifier le domaine public.
En local, consulter la référence avec un clone de lecture au SHA de base.

Le mode hors ligne reste une phase ultérieure. Les identifiants, les scripts
de fiche et les chemins d'image sont conservés.

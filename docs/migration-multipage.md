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
- Le pilote KPlayer est détaillé ci-dessous. Les six pages de catégories restent une décision ouverte. Elles peuvent partager un modèle et le catalogue existant, avec un accès en un clic depuis les tuiles. Vérifier le retour et l'état de la catégorie avant de choisir.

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

## Phase 3 — Pilotes KPlayer

Trois pages sont produites par `src/techniques/fiche.njk`, avec le gabarit commun.
`techniques-pilotes.js` contient les trois identifiants retenus et dérive leurs URL.
`techniquePilots.js` lit les libellés existants et extrait un premier paragraphe
des descriptions littérales simples, sans exécuter de fiche. Age Empi Uchi
utilise une description générique à cause du HTML ancien de sa description.
Le contenu affiché par le lecteur reste celui de la fiche d'origine.

`index.html` charge la liste des routes avant le menu du OnePage. Dans
`menu.js`, le gestionnaire réel du catalogue aiguille les trois identifiants,
dont l'alias Tate Empi Uchi, vers leurs pages. Toutes les autres fiches
conservent le parcours OnePage. Le bouton maison des pilotes est un lien
vers le catalogue à la racine. Les renvois internes utilisent le mécanisme
existant de sous-diaporama, même quand la cible n'a pas de page multipage.

`kplayer-page.js` monte une instance à partir du conteneur de la fiche.
`diaporama.js` utilise des chemins à la racine pour les données, les images,
le lexique et l'illustration de secours. Le retour est un lien natif lorsqu'une
destination est fournie. Le comportement du bouton maison OnePage est conservé.
Le build vérifie les collisions des sorties et copie le script d'initialisation.

Référence avant modification : trois fiches capturées à 1280 × 720 et
390 × 844. Comparaison après build sur les mêmes formats. Age Empi Uchi
charge 1 GIF, Tekki Shodan 39 GIF et Heian Godan 34 PNG. Contrôles navigateur :
accès direct, rafraîchissement mobile, retour au catalogue, navigation par
l'alias, historique arrière et avant, infobulle Coude, renvoi de Tekki Shodan
vers Heisoku Dachi, pause et avancement clavier sur Heian Godan. Le plein
écran est le mode visuel CSS du lecteur. Appareils physiques, gestes tactiles
et reprise d'onglet restent à qualifier. Le navigateur a aussi affiché
les trois cartes Liens utiles dans un iframe sandboxé sans autorisation
d'exécuter des scripts. Le bouton MENU est masqué dans ce cas.

La règle Arial et la suppression du soulignement de Liens utiles sont dans
`src/_includes/base.njk`. Le recours au magasin Windows était limité aux
processus npm de phase 2 et gardait la validation TLS active. Aucun réglage
global Git ou npm n'a été changé. L'identité Codex est fournie par commande
lorsqu'aucune identité Git locale n'est configurée.

L'ancienne URL Tekki Shodan est toujours servie. Son code appelle des scripts
et des visuels hérités absents de la référence. Une redirection vers la
nouvelle fiche pourra être décidée après qualification et validation,
en gardant l'URL historique jusqu'à cette décision.

Les couleurs appliquées au document courant sont réinitialisées lors d'une
navigation entre documents. Une évolution possible est de lire dans
localStorage uniquement les deux clés prévues, d'accepter strictement les
couleurs hexadécimales attendues et d'ignorer une valeur invalide ou une
exception de stockage. Les identifiants de fiche et les chemins de ressources
restent déterministes. L'horodatage des scripts de fiche est conservé.

Avant la migration complète, décider des six pages de catégories, de leur
retour depuis une fiche et des URL historiques à maintenir. Le même gabarit
pourra ensuite recevoir les 71 identifiants du catalogue, en contrôlant les
alias et la casse. Aucun déploiement couvert par cette phase.

## Phase 4 — Preview Vercel

Le fichier `vercel.json` définit l'installation reproductible (`npm ci`),
le build (`npm run build`) et la sortie statique (`_site`). Le schéma aide
à valider la configuration. Node 24.x est fourni par `package.json`.
Les réglages du projet, le preset Other et les domaines restent gérés dans Vercel.
La publication de `refonte` est limitée à Preview. La production reste liée
à `main` et GitHub Pages à `dev`. En cas de problème, corriger sur `refonte`
et vérifier le SHA du nouveau Preview. Ne pas promouvoir ce Preview.

Le premier Preview est prêt sur le SHA publié
`56bdadfdc39463254d66a7ac11dfd40a8addb983` (déploiement
`DZaB6BahsRHvtC4LKV5WP88qm7Uf`).
- Déploiement exact : https://kandaku-dojo-1kyvoyenr-kandakus-projects-83e3035f.vercel.app/
- Alias de branche : https://kandaku-dojo-git-refonte-kandakus-projects-83e3035f.vercel.app/
- Protection : redirection 302 anonyme avec `X-Robots-Tag: noindex` sur les deux URL.
- Build Vercel : 461 fichiers recopiés, quatre pages générées, 71 fiches et 343 images contrôlées. Les six URL attendues sont accessibles en session authentifiée. Une URL inexistante affiche le 404 Vercel.
- Les 74 images pilotes ont été décodées dans le navigateur. Le statut, le MIME, la taille et l'empreinte de chaque réponse authentifiée restent à vérifier. Les vues desktop, mobile et paysage ont été sondées en émulation. Le retour du sous-diaporama Heisoku Dachi restaure la première image de Tekki Shodan.
- Les métadescriptions des deux katas héritent d'un double échappement des apostrophes, déjà présent dans le build local. Le texte visible est intact.
- Les références `main` et `dev`, le déploiement de production et le déploiement GitHub Pages sont préservés. Le commit de compte rendu reste local pour éviter un nouveau Preview.

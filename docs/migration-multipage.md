# Migration multipage

## Repères du catalogue local au 23 décembre 2026

| Élément | Effectif | Source de contrôle |
|---|---:|---|
| Fiches | 73 | 65 techniques et 8 katas distincts dans [le catalogue](../scripts/techniques.js) |
| Illustrations des fiches | 443 WebP | [Inventaire et empreintes](illustrations-dev.csv) |
| Renvois du KPlayer | 564 vers 47 cibles | [Lecture des légendes](../scripts/kplayer-references.cjs) |
| URL publiques attendues | 90 | 73 fiches, 6 catégories, 2 récits et 9 pages fixes |

Après une évolution du catalogue, recalculer les effectifs et vérifier les [tests du sitemap](../scripts/build-target.test.cjs) et les guides concernés. Les pages techniques hors ligne sont exclues du décompte public.

## Procédure actuelle

- Conserver les sources dans `Kandaku Dojo` et les travaux préparatoires dans le dossier voisin `Kandaku Dojo - Travail`. Pour les tests, suivre le [README](../README.md) dans une copie isolée hors de kDrive.
- Vérifier les références de `Kandaku-Git/kandaku-dojo` avant toute publication. La Preview Vercel sur `dev` et la production sur `main` nécessitent chacune un accord explicite.
- Consulter les contrôles du [hors-ligne](livraison-hors-ligne.md), du [cache](cache-techniques.md) et du [référencement](referencement.md).

## Historique de la migration

Les références, commandes, nombres de pages et résultats ci-dessous correspondent aux étapes successives du projet. Les mentions de OnePage, de la branche `refonte` et de GitHub Pages décrivent les anciennes configurations.

### Références de la phase de refonte

- Dépôt GitHub : Kandaku-Git/kandaku-dojo.
- Base historique de refonte : 116508e02f195a4ec2ef3d0ebffee7a7cdc8dfe2.
- main en production : 904d4beb9f50457085b0a5dde0483c022e8ea5ba, Vercel Dgdpp84dyLPv5FqiMnSNatXkAP8i.
- dev sur GitHub Pages : b753c8508c32527620991a14bdbe8aaf2c65c6f1, déploiement 8176654749.
- Arbre commun main/dev : cbf71ce750849a46f19b0e09be5ee031ba682dd3.
- Preview de référence de phase 5 : 6V6cocT4zrBPbrio2zpspc5mibNf sur 6f68d2812681d9db704ad731721b1e10355abfe9.
- Les références des phases antérieures ci-dessous sont historiques.

Le clone est dans `C:\workspace\kandaku-dojo`, hors kDrive. Le dossier kDrive
reste la réserve des variantes, archives et illustrations en cours.

## Procédure locale historique de la refonte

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

## Phase 5 — Catalogue complet

`scripts/techniques.js` reprend les six catégories, les visuels, les libellés,
les alias et l'ordre historique. `src/_data/catalogue.js` dérive les routes et
vérifie les ressources des fiches sans exécuter leurs scripts. Le même jeu de
données alimente les trois modèles et le contrôle de collision du build.
Les métadonnées sont échappées une seule fois. Les fiches suivantes utilisent
la description générique : Age_Empi_Uchi, Uchi_Uke, Hachiji_Dachi, Jiai_No_Gamae.

Le menu et les anciens fragments Techniques pointent sur `/techniques/`.
Les entrées d'une catégorie utilisent l'URL de la fiche canonique. Pour
Haishu, Haito et Uraken, la catégorie d'origine est transmise quand elle
diffère de la catégorie par défaut. Seules les catégories effectivement
associées à la fiche sont acceptées. Hors contexte, la première catégorie
dans l'ordre du catalogue est utilisée. Les sous-diaporamas restent dans
le KPlayer. Le moteur et les scripts de données restent identiques.

Le OnePage à la racine conserve les autres sections et les fragments utiles.
L'ancien catalogue dynamique et le montage KPlayer du OnePage sont retirés,
ainsi que la liste des trois pilotes et son adaptateur de données. Les liens
de catégories et de fiches sont des liens HTML. La redirection 308 d'une seule
URL dans `vercel.json` préserve le chemin historique de Tekki Shodan sans
intercepter les fichiers JS ou GIF. Le fichier HTML historique reste intact.

Le menu Couleurs ouvre le formulaire existant. Les deux variables sont
appliquées tôt, uniquement à partir de valeurs hexadécimales validées. Le
bouton Réinitialiser efface les préférences. Le stockage est propre à l'origine
et les valeurs CSS par défaut restent utilisables si le stockage échoue.

### Ajouter une technique

1. Préparer les illustrations dans kDrive et y conserver les brouillons.
2. Copier uniquement le script approuvé et les images publiables dans
   `techniques/Nom_Fiche/`, avec le dossier et le script `Nom_Fiche.js`
   de même casse.
3. Nommer les images `Nom_Fiche_1.gif` jusqu'à `Nom_Fiche_N.gif`, ou
   utiliser l'extension commune déclarée dans `window.EXTENSION`.
   Déclarer `window.COUNT` avec le nombre exact, à partir de 1.
4. Ajouter le libellé et `dataTechnique: "Nom_Fiche"` à la catégorie
   voulue dans `scripts/techniques.js`. Un alias reprend le même identifiant.
5. Exécuter `npm ci` puis `npm run build`. Le build signale les chemins
   manquants ou les collisions et génère `_site/techniques/nom-fiche/index.html`.
   Aucun fichier HTML n'est à saisir à la main.
6. Exécuter `npm run dev`. Tester catégorie, accès direct, lecteur et
   bouton maison. Publier uniquement la branche autorisée `refonte`,
   puis confirmer le SHA et l'état Ready sur Vercel Preview.
7. En cas de régression, retrouver l'URL du dernier Preview qualifié.
   Corriger ou annuler le commit sur refonte sans force-push et qualifier
   le nouveau déploiement. La production reste liée à main.

### Index des routes générées

Les URL relatives ci-dessous sont à ouvrir sur le déploiement exact ou
sur le serveur local. L'ordre des catégories est celui du catalogue.

- Zuki Waza — `/techniques/zuki-waza/`
- Empi Waza — `/techniques/empi-waza/`
- Geri Waza — `/techniques/geri-waza/`
- Uke Waza — `/techniques/uke-waza/`
- Kata — `/techniques/kata/`
- Dachi — `/techniques/dachi/`

| Fiche | URL | Alias du catalogue |
|---|---|---|
| Zuki | `/techniques/zuki/` | Age Zuki, Oi Zuki, Tate Zuki, Ura Zuki |
| Awase Zuki | `/techniques/awase-zuki/` | — |
| Haishu Uchi | `/techniques/haishu/` | Haishu Uke |
| Haito Uchi | `/techniques/haito/` | Haito Uke |
| Kagi Zuki | `/techniques/kagi-zuki/` | Sokumen Gyaku Zuki |
| Maite Zuki | `/techniques/maite-zuki/` | — |
| Mawashi Tetsui Uchi | `/techniques/mawashi-tetsui-uchi/` | — |
| Shuto Uchi | `/techniques/shuto/` | — |
| Tate Nukite | `/techniques/nukite/` | Ura Nukite |
| Tate Uraken Uchi | `/techniques/uraken/` | Uraken Uchi, Uraken Uke |
| Tetsui Uchi | `/techniques/tetsui/` | — |
| Yama Zuki | `/techniques/yama-zuki/` | — |
| Age Empi Uchi | `/techniques/age-empi-uchi/` | Tate Empi Uchi |
| Mae Empi Uchi | `/techniques/mae-empi-uchi/` | — |
| Ushiro Empi Uchi | `/techniques/ushiro-empi-uchi/` | — |
| Fumikomi | `/techniques/fumikomi/` | — |
| Mae Geri | `/techniques/mae-geri/` | Mae Tobi Geri |
| Mae Hiza Geri | `/techniques/mae-hiza-geri/` | — |
| Mikazuki Geri | `/techniques/mikazuki-geri/` | — |
| Ushiro Geri | `/techniques/ushiro-geri/` | — |
| Yoko Geri | `/techniques/yoko-geri/` | — |
| Empi Uke | `/techniques/empi-uke/` | — |
| Gedan Barai | `/techniques/gedan-barai/` | — |
| Haiwan Sokumen Uke | `/techniques/haiwan-sokumen-uke/` | — |
| Soto Uke | `/techniques/soto-uke/` | Hasami Uke, Uchi Komi |
| Jodan Age Uke | `/techniques/jodan-age-uke/` | — |
| Juji Uke | `/techniques/juji-uke/` | — |
| Kake Uke | `/techniques/kake-uke/` | — |
| Kakete Uke | `/techniques/kakete-uke/` | — |
| Kakiwake Uke | `/techniques/kakiwake-uke/` | — |
| Kosa Uke | `/techniques/kosa-uke/` | — |
| Manji Uke | `/techniques/manji-uke/` | — |
| Morote Uke | `/techniques/morote-uke/` | — |
| Otoshi Uke | `/techniques/otoshi-uke/` | — |
| Shuto Uke | `/techniques/shuto-uke/` | — |
| Sokumen Awase Uke | `/techniques/sokumen-awase-uke/` | — |
| Sukui Uke | `/techniques/sukui-uke/` | — |
| Tate Shuto Uke | `/techniques/tate-shuto-uke/` | — |
| Te Osae Uke | `/techniques/te-osae-uke/` | — |
| Teisho Kosa Uke | `/techniques/teisho-kosa-uke/` | — |
| Teisho Uke | `/techniques/teisho/` | — |
| Uchi Uke | `/techniques/uchi-uke/` | — |
| Bassai Dai | `/techniques/bassai-dai/` | — |
| Heian Shodan | `/techniques/heian-shodan/` | — |
| Heian Nidan | `/techniques/heian-nidan/` | — |
| Heian Sandan | `/techniques/heian-sandan/` | — |
| Heian Yondan | `/techniques/heian-yondan/` | — |
| Heian Godan | `/techniques/heian-godan/` | — |
| Tekki Shodan | `/techniques/tekki-shodan/` | — |
| Fudo Dachi | `/techniques/fudo-dachi/` | Sochin Dachi |
| Hachiji Dachi | `/techniques/hachiji-dachi/` | — |
| Hangetsu Dachi | `/techniques/hangetsu-dachi/` | — |
| Heisoku Dachi | `/techniques/heisoku-dachi/` | — |
| Hiza Gamae | `/techniques/hiza-gamae/` | — |
| Jiai No Gamae | `/techniques/jiai-no-gamae/` | — |
| Kake Dachi | `/techniques/kake-dachi/` | Kosa Dachi |
| Kokutsu Dachi | `/techniques/kokutsu-dachi/` | Kase Kokutsu Dachi |
| Kata Hiza Dachi | `/techniques/kata-hiza-dachi/` | — |
| Kiba Dachi | `/techniques/kiba-dachi/` | — |
| Koshi Gamae | `/techniques/koshi-gamae/` | Soete Koshi Gamae |
| Zenkutsu Dachi | `/techniques/zenkutsu-dachi/` | Moto Dachi |
| Musubi Dachi | `/techniques/musubi-dachi/` | — |
| Neko Ashi Dachi | `/techniques/neko-ashi-dachi/` | — |
| Renoji Dachi | `/techniques/renoji-dachi/` | — |
| Ryo Goshi Gamae | `/techniques/ryo-goshi-gamae/` | — |
| Ryoken Koshi Gamae | `/techniques/ryoken-koshi-gamae/` | — |
| Sanchin Dachi | `/techniques/sanchin-dachi/` | — |
| Teiji Dachi | `/techniques/teiji-dachi/` | — |
| Tsuru Ashi Dachi | `/techniques/tsuru-ashi-dachi/` | — |
| Yumi Zuki | `/techniques/yumi-zuki/` | — |

### Qualification locale

Eleventy 3.1.8 et Node 24.21.0 : installation depuis le verrou et build
réussis. Les 79 pages répondent en HTTP local avec un titre, une description,
leur structure et leurs liens. L'ordre des anciennes entrées et séparateurs
est identique. Les 71 scripts et 343 illustrations répondent en HEAD,
avec vérification du format et du SHA-256 des fichiers produits. Le navigateur
a monté les 71 lecteurs. Les six retours de catégories, le contexte partagé
Haishu, l'alias Tate Empi Uchi, l'historique navigateur et le retour de Tekki
Shodan à l'index 3 ont été testés. Les couleurs persistent à la navigation
et au rafraîchissement. Les entrées invalides et un stockage indisponible
ont été testés avec un stockage simulé.

### Qualification Vercel

Le SHA `6f68d2812681d9db704ad731721b1e10355abfe9` est déployé en Preview
(`6V6cocT4zrBPbrio2zpspc5mibNf`). Le build Linux a généré 79 pages et
recopié 460 fichiers. L'URL exacte est
https://kandaku-dojo-2d33bdtsk-kandakus-projects-83e3035f.vercel.app/
et l'alias de branche est
https://kandaku-dojo-git-refonte-kandakus-projects-83e3035f.vercel.app/.

Les 79 pages ont été ouvertes en session authentifiée et les 71 lecteurs
ont monté leurs séquences. Les 343 images ont été décodées. Les réponses
brutes authentifiées et leurs empreintes restent à contrôler. L'accès
anonyme est protégé (302 et noindex). Le navigateur a suivi l'ancienne
URL Tekki Shodan vers la nouvelle fiche. Le statut brut et Location ne sont
pas visibles derrière l'authentification. Une URL absente affiche le 404.
Le retour depuis Fumikomi dans Tekki Shodan restaure l'index 3 sur Preview.
Le contexte partagé, l'alias Tate Empi Uchi, Liens utiles et le changement
puis la réinitialisation des couleurs ont été vérifiés. Sans JavaScript,
le catalogue, les six catégories, Liens utiles et le retour statique
d'une fiche ont été contrôlés en local.

Main, dev, les deux DNS, le déploiement de production, GitHub Pages et
l'inventaire kDrive sont préservés. Ce compte rendu reste local pour
éviter un nouveau déploiement purement documentaire.

## Phase 6 — Site multipage complet

### Référentiel et publication

La migration part du compte rendu local `e325183933d4e9d556cde5bb0b55f0165bc070fa`, enfant direct du Preview de phase 5 `6f68d2812681d9db704ad731721b1e10355abfe9`. Le SHA long de refonte locale indiqué dans le prompt était une transcription erronée. Le commit vérifié contient uniquement le compte rendu attendu.

La production reste liée à `main`, au SHA `904d4beb9f50457085b0a5dde0483c022e8ea5ba`, et GitHub Pages à `dev`, au SHA `b753c8508c32527620991a14bdbe8aaf2c65c6f1`. Leur arbre commun est `cbf71ce750849a46f19b0e09be5ee031ba682dd3`. Vercel Production reste sur `Dgdpp84dyLPv5FqiMnSNatXkAP8i` et GitHub Pages sur `8176654749`.

Qualifier le build local avec Node 24, `npm ci`, puis `npm run build`. En présence d'une ancienne sortie, utiliser un dossier neuf, par exemple `npm run build -- --output=sortie-controle` dans un emplacement temporaire hors du dépôt. Eleventy ne retire pas les anciennes copies d'un dossier déjà peuplé. Le Preview Vercel est construit dans un espace neuf et gagne à être contrôlé sur son URL exacte. Publier exclusivement `refonte` par push normal, vérifier le SHA et l'état Ready et garder la protection du Preview. Pour revenir en arrière sur refonte, retrouver le Preview exact de phase 5 et annuler le commit de migration par revert sur refonte si un nouveau build de branche est nécessaire.

### Routes, données et montée des pages

Le build produit 87 pages HTML et recopie 452 fichiers. Les 79 pages déjà générées conservent leurs routes. Huit routes s'y ajoutent : `/`, `/videos/`, `/lexique/`, `/histoires/`, `/histoires/gichin-funakoshi/`, `/histoires/katas-et-techniques-du-shotokan/`, `/tutoriel/` et `/contact/`. L'index de la phase 5 ci-dessus donne les 71 URL de fiches et les six catégories.

Le gabarit `src/_includes/base.njk` génère les métadonnées, l'en-tête, les liens actifs, le menu et l'action Couleurs. La navigation native, le logo et les retours utilisent l'historique normal du navigateur. Les scripts spécifiques sont déclarés dans le front matter des pages. L'accueil contient son seul contenu éditorial. Le formulaire de couleurs est une boîte de dialogue commune, avec les mêmes champs, valeurs par défaut, validation, réinitialisation et clé `kandaku-dojo:couleurs`. Elle fonctionne sur toute l'origine. Sans JavaScript, les liens du menu restent visibles et les contenus statiques restent disponibles.

Les catégories et le catalogue génèrent les six tuiles depuis `scripts/techniques.js` et l'inclusion `src/_includes/techniques-categories.njk`. La catégorie courante est signalée par `is-active` et `aria-current="page"`. L'en-tête spécifique et le bouton Toutes les catégories sont retirés. Les lignes et séparateurs suivent immédiatement la grille, sur les mêmes routes. Les fiches multilistes utilisent toujours le paramètre de catégorie validé par le montage KPlayer.

Les vidéos présentent 11 liens YouTube natifs, avec ouverture dans un autre onglet et filtres Kata, Kumite et Karaté Contact lorsque JavaScript est actif. Ajouter ou modifier une vidéo dans `src/_data/videos.js` en préservant la clé de catégorie et l'ordre, puis contrôler le filtre correspondant. Sans JavaScript, la liste complète est disponible.

Pour le lexique, modifier le terme ou la définition dans `scripts/lexique.js`. Cette source de 1 271 entrées, séparateurs compris, expose le tableau à Node et à `window.LEXIQUE` pour les infobulles. Eleventy génère la liste et le navigateur filtre son HTML sans recréer les entrées. Après une modification, contrôler la recherche à partir du terme et de la définition puis l'infobulle dans une fiche qui l'utilise.

Pour ajouter un article historique après validation éditoriale, ajouter à `src/_data/histoires.js` son titre, sa description, son URL unique et son contenu HTML. Les articles génèrent leur page depuis `src/histoires/article.njk`. Le modèle de liste les référence automatiquement. Les deux articles existants ont conservé leur texte et leurs illustrations. Seuls les chemins d'image sont devenus absolus.

Le tutoriel conserve les sept raccourcis et les captures existantes. Les liens d'ancre natifs remplacent le défilement programmé du OnePage et rétablissent le raccourci Vocabulaire, auparavant orthographié `data-tuto-targer`. Le zoom fonctionne par clic ou clavier. `tuto-menu.png` montre le menu antérieur et `tuto-home.png` illustre une commande dont la destination a changé. Les autres captures restent utilisables. Le petit écran d'aide `section-interface-tutoriel`, absent du menu et des liens actifs, est remplacé par le tutoriel principal.

Le formulaire statique de contact préserve les champs, le message facultatif, la case humaine obligatoire et le sujet dynamique. Le paramètre public Web3Forms et la destination sont identiques à la référence. Le bouton est rendu disponible après branchement de la validation, puis désactivé pendant une soumission. Le succès renvoie vers `/`. Une simulation de succès, échec et erreur réseau s'exécute dans le navigateur de test et n'est pas distribuée avec le site. La réception réelle des messages n'a pas été testée.

### Anciennes adresses

L'ancienne URL `/techniques/Tekki_Shodan/tekkishodan.html` reste redirigée par Vercel vers `/techniques/tekki-shodan/`. Le fichier historique reste au dépôt comme référence mais ne figure plus dans la sortie. Un serveur statique local seul ne met pas en œuvre la règle Vercel. Les fichiers de données et les GIF Tekki restent accessibles à leurs chemins exacts.

Les fragments depuis la racine `#section-techniques-categories`, `#section-techniques`, `#section-videos`, `#section-lexique`, `#section-histoires`, `#section-tuto` et `#section-contact` sont repris via les liens déclarés dans le menu. `#section-interface-personnalisation` ouvre la boîte de couleurs. Un fragment inconnu ne déclenche rien. Les ancres propres au tutoriel utilisent des vrais liens. Les routes inexistantes retournent 404.

### Inventaire des changements

| Fichier | Avant et après | Risque contrôlé |
|---|---|---|
| `src/index.njk` | L'accueil injecté devient HTML généré, avec les mêmes textes et image, deux liens natifs et le filigrane existant. | Contenu accessible sans JavaScript, parcours Tuto et Contact. |
| `src/videos/index.njk`, `src/_data/videos.js`, `scripts/page-videos.js` | Les données sortent du script DOM. Le gabarit crée les 11 liens et le script filtre les éléments existants. | Ordre et destinations préservés, trois filtres et état actif. |
| `src/lexique/index.njk`, `src/_data/lexique.js`, `scripts/lexique.js`, `scripts/page-lexique.js` | Le tableau du script de rendu devient la source commune. La page est générée et la recherche filtre le HTML. | Égalité de toutes les entrées, recherche et infobulles. |
| `src/histoires/index.njk`, `src/histoires/article.njk`, `src/_data/histoires.js` | Les deux articles injectés deviennent des pages directes, avec métadonnées et lien de retour. | Textes et HTML littéral contrôlés, chemins des images et titres. |
| `src/tutoriel/index.njk`, `scripts/page-tuto.js` | Le HTML quitte le moteur de rendu OnePage. Seul le zoom reste en JS. | Ancres, zoom, clavier, retour en haut, textes de navigation actualisés. |
| `src/contact/index.njk`, `scripts/page-contact.js` | Le formulaire construit en JS devient HTML statique. La logique d'envoi reste spécifique à la page. | Champs, erreurs, double envoi, contrat Web3Forms et redirection après succès. |
| `src/techniques/index.njk`, `src/techniques/categorie.njk`, `src/_includes/techniques-categories.njk` | La grille est extraite et partagée avec les six catégories. La catégorie active réutilise le style historique. | Six liens et six retours Maison, contexte Haishu, séparateurs, responsive. |
| `src/_includes/base.njk`, `src/_data/site.js`, `scripts/site-navigation.js`, `scripts/navigation-multipage.js` | Le menu provisoire par fragments laisse place aux liens, à l'action Couleurs et à la compatibilité des fragments historiques. Speed Insights reste limité à l'accueil hébergé par Vercel. | Navigation, clavier, métadonnées, préférence d'origine, défaut sans JS. |
| `scripts/page-liens.js` | Les données Liens utiles restent utilisées à la compilation. Le rendu OnePage devenu inutilisé est supprimé. | Les trois cartes et destinations restent disponibles. |
| `scripts/diaporama.js` | Charge la source lexique commune et conserve le retour HTML du multipage. Le gestionnaire Maison du OnePage disparaît. | 71 montages, trois pilotes, sous-diaporama et retour à l'index. |
| `scripts/styles.css` | Retire le style de l'ancien en-tête des catégories. Ajoute les styles de masquage, de la boîte Couleurs et la règle isolée du paysage court. | Seuil à 768 px, 844 × 390, affichages portrait et ordinateur, pas de changement des tuiles historiques. |
| `eleventy.config.js` | Remplace la copie fondée sur l'ancien index par une liste explicite de scripts et vérifie aussi les nouvelles routes. | 87 pages, 452 copies, 414 ressources de fiches, absence de sorties obsolètes. |
| `index.html`, `scripts/menu.js`, `scripts/fonctions.js`, `scripts/debug.js`, `scripts/page-accueil.js`, `scripts/page-histoires.js` | Suppression des six fichiers OnePage après transfert du contenu et contrôle des dépendances. | Aucun script supprimé chargé, accueil Eleventy, aucun démarrage OnePage actif. |
| `AGENTS.md`, `README.md`, `docs/migration-multipage.md` | Mise à jour des instructions et des références. | Publication limitée à refonte, sources éditoriales et procédure de retour arrière documentées. |

Aucun changement de dépendance, de fichier de fiche ou d'illustration. Git peut afficher le transfert du lexique ou des articles en renommage selon le seuil de détection. Le mode hors ligne, l'optimisation du logo et des images volumineuses, et la mise en production restent hors périmètre.

### Qualification locale

- Node 24.21.0 et Eleventy 3.1.8. Installation reproductible et build dans une sortie neuve. 87 pages HTTP, 1 739 références internes vérifiées, 33 ressources directement référencées. Les 343 images et 71 scripts de fiches correspondent à la référence et à la sortie servie, avec type MIME, signature et SHA-256.
- Firefox 161 a monté 71 lecteurs et relevé 343 images avec dimensions intrinsèques positives. Trois pilotes et six catégories ont été rejoués, dont le retour de Fumikomi dans Tekki Shodan et le contexte Uke Waza de Haishu. Le passage 769 → 768 → 767 px et le retour ont été vérifiés sans rechargement. Chromium a couvert les mêmes paliers, le clavier et douze routes sans JavaScript.
- Comparaison directe des tuiles avec le OnePage de production. À 390 px, dimensions mesurées 173 × 120 px et écart de 12 px dans Firefox sur les deux versions. À 1280 px, largeur 191 px et écart 16 px. La hauteur du lien est 221 px contre 222 px pour l'ancien bouton dans ce navigateur. Les couleurs, l'ordre, les titres et les descriptions concordent. Les six tuiles passent sans débordement horizontal à 390 px dans Chromium.
- Défaut paysage reproduit à 844 × 390 dans Firefox. Avant la règle, les commandes se terminaient à y=438. Le `min-height: 40vh` de la zone d'image empêchait le flex de réserver assez d'espace. En paysage court au-dessus de 768 px, seul le minimum du slider est ramené à zéro. Les commandes se terminent à y=361, avec image de hauteur 78 px. Chromium conserve y=390 et une zone d'image de 137 px. Portrait et ordinateur inchangés.
- Succès, échec, réseau indisponible, champs obligatoires, adresse invalide, clavier, mobile et retour accueil simulés. Aucun appel Web3Forms n'est parti. Les polices et scripts externes sans rapport avec le parcours ont été isolés dans les profils automatisés.

### Qualification du Preview de phase 6

Le commit fonctionnel publié est 7bbab3d4920a09c90fda5afd9aad3b07e95a261d. Le déploiement Preview 7ZPfizYpHXQ9j27r4rtxBWiVFyfd est Ready sur refonte.

- URL exacte : https://kandaku-dojo-47bjk1zgf-kandakus-projects-83e3035f.vercel.app/
- Alias de branche : https://kandaku-dojo-git-refonte-kandakus-projects-83e3035f.vercel.app/
- Le build Linux a généré 87 pages et recopié 452 fichiers sous Eleventy 3.1.8. Les deux avertissements npm concernent le paramètre d’environnement cache-dir.
- L’accès anonyme reste protégé par une redirection 302 et X-Robots-Tag: noindex. L’alias authentifié rend le nouvel accueil et huit liens de menu.
- Les 87 pages ont été ouvertes en session authentifiée. Les 71 montages et les dimensions intrinsèques des 343 illustrations ont été vérifiés. Les 71 scripts ont été observés sur leurs fiches.
- Le navigateur a confirmé le filtre Kumite, la recherche du lexique, les articles, le zoom et les ancres du tutoriel, le retour Maison, le retour de Fumikomi à l’index parent et la persistance puis la réinitialisation des couleurs.
- L’ancienne URL Tekki Shodan atteint la fiche canonique et une route inconnue affiche 404 NOT_FOUND. Les réponses HTTP authentifiées brutes des 414 fichiers et les en-têtes authentifiés de la redirection restent à contrôler. La vérification locale couvre les empreintes des 414 fichiers.
- Le formulaire distant a été ouvert et ses commandes sont accessibles. Les soumissions simulées ont été qualifiées localement. Aucun envoi réel, ni essai sur appareil physique.
- Firefox en automation a journalisé des alertes génériques Image corrupt or truncated sans URL, avec 343 images de largeur intrinsèque positive et aucun écart d’empreinte sur les fichiers. Aucun lien avec un fichier précis n’a été établi.

Ce compte rendu est consigné par un commit documentaire local après la qualification. Le SHA GitHub et le SHA déployé restent celui du candidat fonctionnel déjà qualifié.

## Phase 6.1 — Navigation des Histoires

Les trois routes Histoires partagent le fragment `src/_includes/histoires-navigation.njk` et les données de `src/_data/histoires.js`. Le titre, la consigne corrigée et les deux liens sont toujours affichés. Sur la liste, les deux tuiles restent neutres. Dans un article, sa tuile reprend le style historique `is-active` et annonce `aria-current="page"`. L’article suit les tuiles. Le bouton « Retour aux histoires » est retiré. Les contenus et illustrations ne changent pas.

Le fragment réutilise la grille, les espacements, les bordures et les couleurs historiques. Les liens Histoires reprennent la police de contrôle Windows sous Firefox via Tahoma. La règle est limitée à ces tuiles. Les liens restent de véritables ancres et l’historique suit les trois URL indépendantes.

Qualification locale : 87 pages générées et servies, trois grilles contrôlées et articles identiques. Firefox 161 a mesuré les mêmes dimensions que le OnePage de production à 1280, 768 et 390 px, avec un écart entre les tuiles de 16 px. Accès direct, rafraîchissement, précédent, suivant et persistance des couleurs vérifiés. Les trois parcours Histoires ont été cliqués dans Chromium avec JavaScript désactivé. L’accueil, le catalogue, les vidéos, le lexique, le tutoriel et le contact ont été sondés.

## Menu commun et journal des mises à jour

L’entrée « Mises à jour » remplace « Couleurs » par une ancre native vers
/mises-a-jour/. Le gabarit commun conserve le même affichage de sélection et
annonce la page active avec l’attribut aria-current. La bordure décorative et
l’espacement sont portés par l’élément de liste de « Liens » : il n’y a aucun
élément de plus dans l’ordre de tabulation.

Le formulaire, son script et le fragment qui l’ouvrait sont retirés. Les
variables et valeurs du thème par défaut restent les mêmes. Une préférence
déjà enregistrée est ignorée sans lire, réécrire ni nettoyer le stockage.
Le tutoriel est mis à jour sans modifier ses illustrations.

Le journal attend des entrées validées dans src/_data/misesAJour.json.
Chaque entrée contient date au format AAAA-MM-JJ, title et description.
Le champ dateLabel est facultatif. Pour un même jour, regrouper les ajouts
dans une entrée si leur ordre exact n’est pas établi. Le gabarit trie les
dates ISO dans le sens décroissant. Une date de commit ne vaut pas date de
mise en ligne. En l’absence d’entrées, le journal affiche un état vide sans
dates ni jalons supposés.

Qualification locale : 88 pages générées, dont les 87 routes existantes.
Le tri du journal a été vérifié avec des entrées de test isolées. Les contrôles
sur le HTML, le CSS et le DOM simulé à 390 et 1280 px couvrent l’ordre des
liens, le séparateur, l’état actif, Échap et une préférence historique ignorée.
Le contrôle visuel dans un navigateur local n’a pas pu être exécuté. Les
illustrations, les données et le code du KPlayer sont identiques à main.
Le risque principal se limite au gabarit partagé par les 88 pages et au
chargement d’une ancienne URL ou préférence. Pour revenir en arrière,
révoquer uniquement le commit du lot sur la branche qui le contient ou
réutiliser les versions de main antérieures au lot. Ne pas restaurer
l’ancien moteur OnePage dans le multipage.

## Date du passage en production du site multipage

L’entrée « Passage au site multipage » est datée du 30 novembre 2026.
L’historique des déploiements GitHub indique une livraison Vercel réussie en
Production pour le commit ca2dc3c à 23 h 08 (heure de Paris), après le dernier
déploiement OnePage. Ce n’est pas la date du commit de préparation.
[Historique des déploiements](https://github.com/Kandaku-Git/kandaku-dojo/deployments)

Chaque fiche technique ou de kata a sa propre adresse et peut être mise en
favori dans le navigateur. La nouvelle entrée ne change ni les routes des
fiches ni le KPlayer. Contrôler les quatre entrées ordonnées, le lien
historique et la génération des 88 pages. Pour retirer l’entrée, supprimer
uniquement son objet dans le fichier de données et redéployer.


## Contrôle de publication du KPlayer

`npm run build` génère d’abord le site avec Eleventy, puis appelle
`npm run check:kplayer`. Vercel utilise la même commande de build. Pour
contrôler à nouveau une sortie locale déjà générée, lancer seulement
`npm run check:kplayer` depuis la racine du site.

Le contrôle lit les données statiques des fiches effectivement copiées dans
`_site` et suit les conventions de légendes du lecteur, y compris les alias
et les textes fixes. Une ressource absente, vide ou mal nommée, ou un renvoi
vers une fiche non publiée, fait échouer le build. Sous Windows, un dossier
d’images peut partager son nom avec la route en minuscules. La casse du
catalogue et celle des fichiers sont toujours contrôlées.

Aucun changement du lecteur n’est requis. Un libellé sans lien ne déclare
pas de sous-diaporama. Si une illustration de remplacement est volontaire,
elle doit être publiée à l’emplacement attendu. L’image `travaux.png` reste
disponible comme secours du lecteur et sa présence est elle aussi contrôlée.
Le script ne surveille pas le site après publication et n’envoie pas de mail.

Qualification en copie isolée sur 88 pages. Le contrôle valide 71 fiches,
343 illustrations et 425 renvois vers 42 cibles. Les essais négatifs couvrent
une cible inexistante, un alias incorrect, un texte fixe, une image manquante,
une erreur de casse et l’absence de l’image de secours.
En Preview uniquement, un échec volontaire permet de vérifier les
notifications Vercel du webmaster sans changer la production.
Pour retirer le contrôle, rétablir les scripts npm précédents et retirer
`scripts/check-kplayer.cjs`. Aucun retour arrière du KPlayer n’est nécessaire.



## Allègement du filigrane et du logo d’en-tête

Le logo d’en-tête est rendu à 34 px ou 48 px. Le WebP sans perte
(183 × 192 px) préserve les pixels visibles et l’alpha de la copie
redimensionnée. Il remplace la référence au PNG dans le gabarit commun.

Le filigrane conserve sa résolution de 2016 × 2112 px et son alpha exact.
L’encodage WebP qualité 90 modifie légèrement les couleurs. L’apparence,
la position et l’opacité CSS de 15 % ont été comparées à 390 × 844 et
1440 × 900. Contact réutilise le même WebP à la taille CSS d’origine.
Le gabarit empêche la création du pseudo-élément de filigrane sur l’accueil.

Poids de ces deux ressources à froid, hors favicon et autres images
(les tailles ci-dessous sont celles des fichiers) : 6 157 515 octets avant,
42 776 octets à l’accueil et 556 780 octets sur les autres pages après.
Les requêtes correspondantes ont été vérifiées sur l’accueil et Contact
dans le navigateur. Les deux originaux PNG et leurs URL sont conservés.
Le favicon, les 88 routes et les ressources des 71 fiches restent en place.
Le build a contrôlé 343 illustrations et 425 renvois vers 42 cibles.

Pour revenir en arrière, retirer les deux nouveaux WebP et restaurer
les références et la règle de filigrane des trois fichiers modifiés.
Aucune dépendance ni transformation à l’exécution n’a été ajoutée.

## Navigation multipage — fermeture du menu avant le changement de page

Un lien HTML activé normalement dans le même onglet (menu ou tuile)
ferme le menu superposé au clic, sans animation de fermeture et sans
intercepter la navigation. Les clics modifiés, les nouveaux onglets et
les ancres de la même page restent natifs. Le menu est fermé dès le HTML
initial, reste fixe sur ordinateur, et reste utilisable sans JavaScript.
Une page mise en cache par l’historique conserve le menu fermé à son retour.

La recette compare les deux parcours à 390 et 1 280 px, avec une réponse
de destination retardée dans le banc de test uniquement. Elle sépare le
clic jusqu’à la fermeture du menu du clic jusqu’au contenu de destination.
Contrôler aussi le clavier, les nouveaux onglets et le retour arrière.
Ce changement n’accélère pas le téléchargement de la page suivante.

Retour arrière : annuler le commit de navigation. Aucun changement dans
les fichiers du KPlayer ni dans les illustrations.

## Présentation et renvois du pilote hors ligne sur dev

Le service worker livre la présentation des barres aux pages déjà mises en
cache. Il neutralise les seuls liens techniques dans le script servi au kata
local sans renvois. Il ne réécrit ni le script d'origine ni les packs conservés.
Recette : enregistrer avant la mise à jour, puis contrôler les trois états de
la barre, les renvois et le vocabulaire dans le même profil sans vider le cache.
Retour arrière : annuler le commit sur dev. Les téléchargements existants
restent compatibles.

Les variantes bleue et verte reprennent le centre sombre et les deux bords
éclaircis de la barre d'origine. Le téléchargement remplace ce fond par une
jauge pleine hauteur, d'une seule couleur. Le plein reste visible une seconde
après validation de la copie, puis rend la place au dégradé.

Le menu distingue la copie enregistrée de la préférence de lecture,
mémorisée par fiche. Recharger garde le mode de la copie et valide les
nouveaux fichiers avant de remplacer la version précédente. Une technique
partagée est conservée après retrait de ses katas. La navigation allégée
affiche uniquement les catégories et fiches locales vérifiées.
Retour arrière sur dev : annuler ce lot. Le stockage garde le même format
et les mêmes clés de contenu ; aucun changement dans le lecteur.

Les catégories contenant des fiches locales restent visibles pendant la
consultation. La tuile active reprend le dégradé vert des fiches et les
autres conservent le dégradé gris. Les liens de catégorie restent natifs.

Une fiche ouverte depuis le socle conserve la catégorie hors ligne pour
« Retour au catalogue », même après rétablissement du réseau. Les fiches
ouvertes depuis le catalogue en ligne conservent leur destination habituelle.

Heian Godan dispose de copies PNG en 350 × 350 px dans
`techniques/Heian_Godan/dev-350`. Seul le build Preview de la branche dev
les publie, aux adresses habituelles du lecteur. Les originaux 1 024 ×
1 024 px restent intacts et sont utilisés dans les autres builds. Ce changement
n'ajoute pas Heian Godan au pilote hors ligne et ne touche pas à la cadence.
Pour l'annuler, retirer la substitution dans `eleventy.config.js`.

Le même filtre de build publie les copies de `assets-dev/travaux.png`
(350 × 350 px) et `assets-dev/favicon.png` (175 × 175 px) sous leurs
adresses habituelles. Aucun original n'est remplacé dans les sources.

Le bouton « Tester l’image de secours », réservé à la catégorie Kata de
dev, déclenche une erreur de décodage dans un KPlayer de recette. Il
permet de contrôler `travaux.png` sans rendre une vraie illustration
indisponible ni changer le lecteur utilisé par les fiches.

### WebP sans perte de Heian Godan sur dev

Les 34 PNG dev de 350 x 350 px ont une variante WebP sans perte dans
`techniques/Heian_Godan/dev-350-webp`. Les pixels RGBA et les dimensions
ont ete verifies sur les 34 images. Total : 847 032 octets contre 1 166 693
octets en PNG, soit 319 661 octets de moins (-27,4 %).

Seul le build Preview de la branche dev publie ces WebP et change
l'extension dans les donnees generees de Heian Godan. Les adresses PNG
restent valides et les autres builds servent les PNG habituels. Le check
KPlayer controle l'extension attendue et la presence des 34 WebP sur dev.
Pour revenir a la recette PNG, annuler ce lot. Les PNG et les scripts
sources du lecteur ne sont pas modifies.

### Catalogue hors ligne et illustrations du 12 décembre 2026

Périmètre réservé à Preview/dev, référence c0d7067. La production garde les
GIF et PNG. Les 71 fiches uniques du catalogue fournissent 64 techniques et
7 katas. Le contrôle KPlayer suit 425 renvois vers 42 cibles. Le manifeste
refuse les cycles et les ressources manquantes. Les anciens chemins restent
publiés. Les scripts de données générés versionnent les URL WebP par empreinte
de la série. Le lecteur et son rythme restent inchangés.

Reproduction depuis la racine avec Node 24, Python et Pillow 13.0.0, hors build
automatique, via `python scripts/illustrations.py`. Le script reconstruit les
309 variantes GIF dans assets-dev/techniques et [l’inventaire](illustrations-dev.csv).
Il vérifie les 34 WebP de Godan contre les PNG dev sans les réencoder. Les
44 réductions utilisent BOX en RGBA, côté maximal 350, arrondi proportionnel.
Les 343 décodages ont les mêmes pixels RGBA que leur référence. Juji Uke 1
utilise deux trames complètes de 500 et 700 ms en boucle infinie. Une divergence
arrête la conversion. Relancer le script après modification d’un dessin.
Le build dev vérifie les empreintes des originaux et des variantes.

| Fichiers en octets | Originaux | dev avant | WebP à taille dev initiale | dev après |
| --- | ---: | ---: | ---: | ---: |
| 309 GIF | 2 503 679 | 2 503 679 | 1 896 068 | 1 808 364 |
| 34 Godan | 10 621 384 | 847 032 | 847 032 | 847 032 |
| Total | 13 125 063 | 3 350 711 | 2 743 100 | 2 655 396 |

Les URL et dimensions initiales ont été relevées en lecture forcée sur dev.
Les octets sont ceux des fichiers correspondants du build, hors transport HTTP.
Le WebP seul économise 607 611 octets, puis la réduction 87 704 octets
supplémentaires à encodage identique. Certaines illustrations peuvent grossir.
Ces chiffres ne mesurent ni le quota ni l’espace physique du navigateur.

Voir [la recette hors ligne](hors-ligne-pilote.md) pour les tests, les risques
de quota et la reprise. Retour arrière sur dev par `git revert <commit-du-lot>`
puis push normal. Garder le cache et son schéma 3. Le pilote précédent limite
de nouveau la gestion des nouvelles fiches. Vérifier les copies et la mise à
jour du worker après retour arrière. Aucune intervention sur main ou le DNS.

### Qualification visuelle depuis 4944b0a

Seul le lien de gestion du socle passe au noir. Le bilan conserve son calcul
et affiche « Espace libre restant » sur une ligne distincte si le navigateur
fournit le quota. Le worker embarque les commandes CSS et JS au build. Son
contenu change sans changement de nom du cache ni purge. Une première visite
connectée est nécessaire pour obtenir le nouveau worker.

Contrôles locaux sur profils isolés : build Preview/dev, KPlayer, 13 tests,
transition depuis 4944b0a sur Chrome et Firefox, largeur de 320 à 1 440 px,
absence de quota, navigation par le lien sous WebKit. Sur Chrome, après
réouverture hors réseau, 71 lecteurs et 343 images disponibles. En production
simulée, le hors ligne et les WebP des fiches restent exclus. Une activation
et une qualification distinctes sont nécessaires avant livraison. Pour annuler
ces deux retouches, révoquer leur commit par git revert sur dev et vérifier
l’activation du worker précédent sans effacer le stockage.

## 13 décembre 2026 — Préparation de la première livraison hors ligne

Cette section remplace les anciennes restrictions au pilote Dev. Base Git de la préparation sur refonte issue de dev fdb301e, main 026661c. Publication de recette uniquement. Aucun changement de production, de DNS ou des originaux kDrive.

La fonction target de scripts/build-target.cjs décide du rendu Eleventy, des contrôles KPlayer et de la politique robots. Le manifeste suit le même socle via offlineShell. Production avec branche main active les lecteurs WebP et le hors ligne. Toute Preview les active avec noindex et robots Disallow. Seule la Preview dev ajoute la page de secours et son entrée de catégorie. Sans cible reconnue, rendu historique et non indexable. Les 88 canoniques restent sur dojo.kandaku.com. Gestion et navigation sont non indexables et absentes du sitemap.

Le favicon 175 px et le secours travaux 350 px conservent leurs URL et réduisent les transferts. Les 34 PNG réduits de Godan restent propres à dev. Les autres sorties conservent les PNG historiques et les GIF aux anciennes adresses. Les 343 WebP contrôlés par empreinte servent au lecteur, y compris Godan 34. Les deux ancres de Manji Uke rejoignent directement /techniques/uchi-uke/ et /techniques/gedan-barai/ sans dépendre de l’ancien ouvreur de fenêtre.

Contrôles en copies propres avec Node 24, npm ci, npm run build puis node --test scripts/*.test.cjs. 17 tests réussis par cible sur preview/dev, preview/qualification et production/main. Sur la sortie production, 102 documents HTML dont la vérification Google, 71 lecteurs, 425 renvois vers 42 fiches et 343 images décodées. Relecture hors connexion des 71 fiches sous Chromium après fermeture. Les 71 copies et le mode de lecture ont survécu au changement de worker sur profils persistants Chromium, Firefox et WebKit Windows. Les données privées ou évincées restent fragiles. La recette iOS physique reste distincte.

Avant publication, répéter le repli avec un worker à la même adresse. Un retour Git seul peut laisser le worker installé. Les deux nouvelles règles de cache imposent la revalidation du worker et du manifeste. Les seules URL déclarées immuables par vercel.json portent une empreinte de 24 caractères. Les enregistrements Dev ne suivent pas le visiteur en production.

La [procédure de livraison et de repli](livraison-hors-ligne.md) décrit le secours testé hors production et les vérifications après reconnexion.

## 13 décembre 2026 — Livraison autorisée

Suppression de la ligne « Tester l’image de secours » dans Kata et de sa page sur toutes les cibles. Le secours réel du lecteur et les variantes PNG Dev restent disponibles. Les tests interdisent désormais la page et son lien en Preview aussi. Vérifier les sept katas, le build des deux cibles, les empreintes de production face à bcce07a et les contrôles du guide de livraison. Une ancienne page en cache peut nécessiter un rechargement. Pour restaurer le seul test en recette, inverser ce changement sur dev. Pour retirer le hors ligne, suivre le repli spécifique du guide, en conservant le script à la racine.

### 13 décembre 2026 — Accès aux fiches par type

Dans la gestion, le titre « Mes fiches hors ligne » précède trois liens filtrés par type. Le menu conserve la liste générale. Les compteurs et les listes utilisent les mêmes critères. Validation locale sur build production avec les 17 tests et Chrome en profil isolé, catégorie vide et trois listes en ligne puis hors connexion. Un ancien worker peut nécessiter un rechargement en ligne. Pour revenir au rendu précédent, inverser ce commit et republier sans purger les fiches.

### 13 décembre 2026 — Liste intégrée à la gestion

Les trois boutons déplient une liste unique sous les compteurs. Un deuxième clic la replie. Les anciennes URL filtrées restent disponibles. Chrome en profil isolé a validé le changement de catégorie sans navigation, le cas vide, le repli et les options de fiche, avec contrôle hors réseau des trois catégories. Les 17 tests passent sur le build production. Un rechargement en ligne peut être nécessaire pour actualiser les commandes. Inverser ce commit pour rétablir les liens sans toucher au stockage.

Le bouton déplié utilise un dégradé radial noir et vert ou noir et bleu pour les diagrammes seuls. Vérifier les couleurs calculées avec et sans réseau et le retour au gris des boutons inactifs. Inverser le commit de style pour restaurer le contour.

Les compteurs de gestion emploient le singulier à 0 et 1, le pluriel dès 2. Contrôle Chrome en profil isolé avec ajout progressif de fiches et réouverture hors réseau. Une ancienne version peut rester visible avant actualisation du worker. Inverser le commit pour restaurer les libellés fixes.

### 13 décembre 2026 — Retour du lecteur vers la gestion

Les fiches ouvertes depuis la gestion transmettent une clé de catégorie reconnue. Le bouton maison restitue la liste ouverte sous le titre. Les accès directs gardent leur catalogue. Contrôle Chrome avec et sans réseau pour les trois catégories. Les anciennes commandes en cache peuvent nécessiter une actualisation en ligne. Inverser le commit pour restaurer les retours antérieurs.

### 13 décembre 2026 — WebP directement dans les dossiers des fiches

Les 71 fiches utilisent les 343 WebP dans techniques/<identifiant>/<identifiant>_<numéro>.webp. Les WebP sont les sources de référence. Aucun GIF ou PNG intermédiaire n’est requis. Les dossiers de variantes Godan et assets-dev/techniques ont été retirés. Les deux images d’interface dans assets-dev sont indépendantes. Les anciennes URL GIF et PNG de Godan sont redirigées vers les WebP. Les URL WebP, les octets et les versions par série restent identiques.

Dans docs/illustrations-dev.csv, dev_apres et sha256_final décrivent les fichiers actifs. Les autres colonnes de comparaison documentent la conversion initiale. Lors d’un remplacement, actualiser la ligne correspondante avec les dimensions, le poids, les trames et la nouvelle empreinte SHA-256. Le script python scripts/illustrations.py vérifie les fichiers avec Pillow sans régénérer les images. Eleventy copie les WebP directement et vérifie leur empreinte pour les builds visiteurs. Utiliser une sortie propre pour éviter de conserver des fichiers d’un ancien build.

Validation sur sorties neuves locale, Preview dev et production. Les contrôles KPlayer couvrent 425 renvois et 42 cibles. Les 18 tests passent sur les deux builds visiteurs. Les parcours Chrome de lecture et retour en gestion passent avec et sans réseau. Les copies déjà enregistrées sont conservées et peuvent nécessiter une actualisation après reconnexion. Pour annuler la migration du site, inverser ce commit dans Git, reconstruire et republier. Ne pas purger les enregistrements.

### 13 décembre 2026 — Tutoriel des enregistrements

Le sommaire du tutoriel renvoie aux sections D1 à D3 lorsque le hors ligne est actif. Les deux captures zoomables montrent le menu de Heian Shodan et la liste enregistrée. Vérifier les libellés lors des changements de commandes. Essais Chrome de 320 à 1440 px, liens, zoom et fermeture au clavier. Pour revenir au tutoriel précédent, inverser ce commit et reconstruire.

### 13 décembre 2026 — Menus et tutoriel des enregistrements

Kata et Kata détaillé correspondent aux modes existants solo et links. Les clés des compteurs et les URL antérieures sont conservées. Les deux copies portent la mention (local). Le menu principal conserve Gestion des enregistrements et la navigation hors ligne conserve uniquement le retour en ligne. Les anciennes routes restent disponibles. Les captures des sections A et D1 à D4 proviennent du site en profil de test. Vérifier les quatre ancres, le zoom, les deux téléchargements et le mode avion après une mise à jour des commandes. Pour revenir au rendu précédent, inverser le commit et republier sur dev sans vider le stockage.

### 13 décembre 2026 — Menus de gestion sur listes courtes

Le cadre de gestion remplit la hauteur sous le bandeau. Les options s’ouvrent au-dessus si la place manque en dessous. Sur très petit écran, le menu reste défilable. Contrôle Chrome de la visibilité des commandes sur trois katas puis après enregistrement intégral, de 320 × 568 à 1912 × 917, y compris en paysage. Inverser le commit pour restaurer le positionnement précédent.

### 13 décembre 2026 — Mention de lecture locale

La mention (local) suit le mode de lecture bleu ou vert. La ligne grise reste sans suffixe même si le menu indique une copie enregistrée. Vérifier le changement dans les deux sens pour Bassai Dai et Heian Shodan, dans le catalogue et en gestion. Le stockage reste intact. Inverser le commit pour rétablir le libellé précédent.

### 13 décembre 2026 — Description du KPlayer

La description se limite à la hauteur de la diapositive et revient à son début à chaque ouverture. Vérification sur Bassai Dai dans Firefox et Chrome sur six formats simulés de 320 à 1292 px, y compris paysage, avec contrôle du début et de la fin puis réouverture et centrage sur ordinateur. Une copie locale ancienne peut nécessiter Recharger en ligne. Inverser le commit pour rétablir les dimensions et le comportement précédents.

### 13 décembre 2026 — Illustrations A et B du tutoriel

A conserve le zoom avec un aperçu de 160 px. B montre les boutons à trois points sur quatre lignes de Zuki Waza. Vérification du zoom et des largeurs de 320 à 1440 px. Inverser le commit pour restaurer les aperçus précédents.

### 13 décembre 2026 — Sous-menus des listes de fiches

Le catalogue et les listes de fiches réutilisent le positionnement de la gestion. Les menus utilisent la hauteur disponible et remontent en cas de manque de place. Contrôle local du build Preview sur 101 pages HTML. Les six catégories présentaient des coupures avant correction. Après correction, 704 ouvertures vérifiées dans Chrome avec des fenêtres de 1910 × 997 et 390 × 844, dont 180 dans le catalogue vide de téléchargements, 464 après enregistrement intégral dans le catalogue, les fiches et la gestion, et 60 en navigation sans réseau. Les fiches protégées sans bouton ne sont pas comptées. Cas complémentaire de Heian Nidan avec un téléchargement partiel, sans défilement. En cas de régression, inverser le commit et republier sur dev.

### 13 décembre 2026 — Zuki et Maite Zuki

Correction de « point » en « poing » dans les deux descriptions. Build, 19 tests et ouverture des descriptions dans Chrome vérifiés sur le build de recette. Une copie hors ligne existante peut nécessiter « Recharger ». Pour revenir en arrière, inverser le commit sur la branche concernée.

### 20 décembre 2026 - Illustrations et légendes de Gojushio Sho

Les légendes locales et la description rejoignent la fiche. Les 53 WebP remplacés et les empreintes correspondantes sont livrés ensemble pour le contrôle du build et le renouvellement des ressources hors ligne. Contrôles de livraison : syntaxe JavaScript, build Preview et vérification KPlayer. Pour revenir en arrière, inverser le commit complet afin de rétablir simultanément les images et leurs empreintes.

Les renvois des légendes reprennent les alias des fiches publiées. Les intitulés dépourvus de fiche restent lisibles en texte simple.
### 20 décembre 2026 - Transitions sans légende de Gojushio Sho

Les lignes sans légende contiennent une espace insécable littérale entre guillemets. Le lecteur garde ainsi la légende vide et l’analyse du bloc DONNEES reste statique. Les liens invalides du même envoi sont corrigés. Vérifications : build Preview, contrôle KPlayer et test des transitions. Pour retirer la correction, repartir du dernier déploiement valide de dev.

### 21 décembre 2026 — Catalogue et illustrations sur dev

Le catalogue passe dans `scripts/techniques.js`. Le retrait de Morote Koko Gamae laisse 71 fiches et 441 WebP. Les 91 illustrations remplacées sont versionnées avec leur empreinte pour que les copies hors ligne puissent être actualisées. Les variantes H_ des katas restent hors publication.

Contrôles à effectuer avant envoi sur dev : inventaire, génération Preview, vérification des renvois KPlayer, tests du cache et absence de la fiche retirée. Une empreinte obsolète bloque la génération. Pour revenir en arrière, inverser le commit complet sur dev afin de restaurer ensemble le catalogue, les fichiers et leurs empreintes.

### 22 décembre 2026 — Keito Uke et Seiryuto Uke sur dev

Les deux fiches portent le catalogue à 73 techniques et le plan du site à 90 URL. Les WebP locaux sont publiés avec le suffixe _1 attendu par le lecteur. Les étapes 54 et 58 de Gojushio Sho affichent Shuto Uke et renvoient à Shuto. Une image mal nommée ou une empreinte périmée empêcherait la génération.

Vérifier les 443 images, la génération Preview, les renvois KPlayer, le plan du site et le cache hors ligne. Pour revenir à la version précédente, inverser ce commit sur dev avec son inventaire et ses tests.

### 22 décembre 2026 — Images du site en WebP

Les 34 fichiers de images sont en WebP. Les icônes de 80 px disposent de 240 px, les captures du tutoriel gardent leur définition et travaux.webp mesure 350 × 350 px. Le favicon WebP et le PNG dédié aux raccourcis Apple (src/apple-touch-icon.png) mesurent 180 × 180 px. Mettre à jour les deux en cas de changement de logo. Le dossier assets-dev et les substitutions Eleventy sont supprimés.

Vercel redirige les anciennes adresses PNG et JPEG de ces dossiers. Les fichiers stockés hors ligne peuvent demander une actualisation. La génération Preview à partir d’un dossier vide, le décodage des 34 WebP, les références des pages, KPlayer et les 19 tests ont été vérifiés. Pour revenir en arrière, inverser le commit complet sur dev afin de restaurer les anciens chemins et fichiers ensemble.

### 22 décembre 2026 — Tuto en vidéo

Le sommaire de « Tuto du site » et le journal du 22 décembre ouvrent le même lecteur. Eleventy copie uniquement videos/tuto_V1.mp4 dans la rubrique existante. Le navigateur charge la vidéo au clic, sans l’ajouter aux fiches hors ligne. Le plein écran natif dépend du navigateur. Si celui-ci le refuse, la fenêtre de lecture occupe toute la page. Sans JavaScript, les deux liens pointent directement vers le MP4.

Vérifications locales en configuration Preview avec le build, le contrôle du KPlayer et les 19 tests. Chrome à 390 et 1 280 px a lu le film en plein écran depuis les deux pages. À 320 px, la lecture de secours a été testée sans API plein écran. Vérifier également sur iPhone réel. Pour revenir en arrière, inverser le commit complet sur dev.

### 23 décembre 2026 — Tri dans la gestion des enregistrements

Dans « Gestion des enregistrements », chaque catégorie affiche les fiches par nom de A à Z. Le tri français porte sur le libellé de la fiche, sans la mention « (local) ». L’identifiant départage les noms équivalents. Une fiche ajoutée depuis un autre onglet prend sa place dans la liste ouverte. Le catalogue et les données enregistrées conservent leur ordre.

Les deux builds locaux, Preview et production, passent les 19 tests et le contrôle KPlayer. Dans Chromium à 390 et 1 280 px, vérifier les trois catégories en ligne et hors connexion, la suppression suivie d’un nouvel enregistrement, le retour du lecteur et « Tout enregistrer » (65 techniques et 8 katas détaillés). Cas reproduit avant et après mise à jour du service worker avec les mêmes copies de Zuki, Tate Nukite, Shuto Uchi et Awase Zuki. Après mise à jour, Awase Zuki apparaît en premier et Zuki en dernier.

Une page déjà ouverte peut conserver l’ancien script. La recharger en ligne pour actualiser l’affichage. Pour revenir à l’ordre précédent, inverser ce commit et republier sans supprimer les enregistrements.

### Consignes locales pour les assistants dans kDrive

Mise à jour de `AGENTS.md` pour séparer les sources et les archives, éviter de cibler une branche disparue et distinguer les autorisations Dev et production. Vérification des branches distantes, des chemins cités et des versions de Node.js et d’Eleventy dans le projet. Aucun changement du site ni déploiement. Pour annuler cette révision locale, restaurer uniquement `AGENTS.md` depuis le commit `b655634d24ba9cd5d49d911d3c28de4e54b299db` et retirer cette entrée. L’ancienne consigne de branche sera alors obsolète.

### Mise à jour du README dans kDrive

Le guide distingue les sources, les archives et la copie de test. Il décrit les cibles Vercel et les contrôles du hors-ligne pour éviter de confondre le serveur local par défaut avec une Preview. Les liens locaux et les deux configurations de génération ont été vérifiés. Aucun changement du code du site. Pour revenir au guide précédent, restaurer uniquement le README depuis le commit `b655634d24ba9cd5d49d911d3c28de4e54b299db` et retirer cette entrée.

### 23 décembre 2026 — Actualisation des guides techniques dans kDrive

Les consignes actuelles sont séparées des anciennes procédures pour éviter de qualifier le site avec des chiffres périmés. Le journal, les résultats du pilote et la procédure initiale de livraison et de repli sont conservés. Contrôles effectués sur le catalogue, les renvois, les ressources versionnées, les règles d’indexation et les liens locaux. Aucune nouvelle génération ni publication. Pour revenir en arrière, restaurer uniquement les cinq guides Markdown de cette révision depuis leur version kDrive précédente en préservant les entrées locales antérieures et le CSV.

### 23 décembre 2026 — Bande-son du tutoriel smartphone

La version musicale validée remplace le fichier `videos/tuto_V1.mp4` à adresse constante. Les images, les trois chapitres et la durée sont conservés. Une copie en cache peut encore contenir la piste précédente. Les générations Preview et production, les contrôles KPlayer et les 19 tests par cible ont réussi. Les liens du tutoriel et du journal restent identiques. Vérifier le SHA-256 du MP4 servi après déploiement (`195415a553dbe86b16fab5b1f0112c7031124358897098eff1d30e0823e28a83`). Pour revenir à la version précédente, restaurer uniquement ce MP4 depuis `035a943cca1588956a0934395347bad4dece98fe` et republier.

### 23 décembre 2026 — Classement de Yumi Zuki

Yumi Zuki passe de Dachi à Zuki Waza, après Yama Zuki. La fiche conserve son adresse. Les deux générations, KPlayer et les 19 tests par cible réussissent. Les pages générées confirment le nouveau classement sans doublon. Une ancienne copie hors ligne peut afficher le classement précédent. Pour annuler, rétablir les deux emplacements de scripts/techniques.js depuis 6d0883f et republier.

### 23 décembre 2026 — Fiche Yumi Zuki

La description du coup de poing de l’arc remplace celle de la posture. Les deux légendes ciblent Yumi_Zuki_1 pour éviter un affichage vide. Générations Preview et production, contrôle KPlayer et 19 tests réussis par cible. En affichage mobile, vérification des légendes et de l’ouverture puis de la fermeture du descriptif. Pour revenir en arrière, restaurer techniques/Yumi_Zuki/Yumi_Zuki.js depuis a869a1b et republier.

### 23 décembre 2026 — Titre de Yumi Zuki

Suppression du saut de ligne imposé après (zuki). Le titre peut revenir à la ligne sur un écran étroit. Les deux générations, les 19 tests par cible et la consultation du descriptif dans le KPlayer mobile ont réussi. Pour annuler, restaurer Yumi_Zuki.js depuis ebe28a3 et republier.

### 23 décembre 2026 — Harmonisation locale des fiches

Les 74 fiches, dont Yoi hors catalogue, utilisent les mêmes six rubriques. Le guide techniques/MODOP.js reste hors du site généré. Les légendes et les durées sont préservées. Les corrections HTML portent sur Age Empi Uchi, Kagi Zuki, Manji Uke, Zenkutsu Dachi, Zuki et les commentaires de Mae Empi Uchi, Otoshi Uke et Uchi Uke. Risque de changement de mise en forme ou de nouvelle version en cache. Les deux générations locales et les 19 tests par cible ont réussi. Les huit descriptions et Heian Godan ont été vérifiés en affichage mobile. Aucune publication. Pour annuler, reprendre les fiches dans la sauvegarde locale avant-harmonisation en préservant les éventuelles retouches ultérieures.

### 23 décembre 2026 — Retour à la ligne du catalogue

La maison du KPlayer restaure la hauteur de la ligne choisie dans la catégorie, avec un repère temporaire en sessionStorage propre à l’onglet. Les URL restent identiques. En accès direct, si le stockage est bloqué ou si la ligne a changé, le lien habituel continue de fonctionner. Vérification locale sur trois tailles d’écran pour Oi Zuki, Yumi Zuki, Tekki Shodan et Uraken Uke, avec contrôle du menu de lecture, des renvois et des liens directs. Les 19 tests passent en configuration production. Pour annuler, restaurer scripts/navigation-multipage.js depuis 9484614 et reconstruire le site.

### 23 décembre 2026 — Retour depuis les copies locales antérieures

Une ancienne fiche conserve son script de navigation sans gestion du retour. Le catalogue accepte alors la page précédente si elle correspond à la fiche locale sélectionnée sur la même origine. Si le navigateur masque cette provenance, une ancienne copie peut encore revenir en haut. Aucun enregistrement à migrer. Sur Chrome mobile simulé, Zuki et Oi Zuki retrouvent leur position exacte avec les copies anciennes et récentes. Les 12 parcours précédents, les accès directs et les 19 tests Preview passent. Pour annuler, restaurer scripts/navigation-multipage.js depuis 6bd50f5 et reconstruire.

### 23 décembre 2026 — Surbrillance au retour du KPlayer

La maison met en évidence la ligne retrouvée pendant deux secondes sans modifier sa hauteur ni les autres lignes qui partagent la fiche. Retour sans repère si la fiche a été ouverte directement. Contrôle du rendu et de la durée sur 12 parcours à trois tailles d’écran et 4 retours depuis des copies anciennes et récentes. Les 19 tests passent en Preview et production. Pour retirer cet effet, rétablir les deux fichiers de navigation et de styles depuis f1c9225 et reconstruire.

### 23 décembre 2026 — Durée de la surbrillance

La ligne retrouvée reste en surbrillance une seconde. Les 16 parcours, dont les anciennes copies locales, confirment la durée et la position. Les 19 tests passent en Preview et production. Si le repère est trop bref, rétablir les 2 000 ms de 50f3f61 dans scripts/navigation-multipage.js et reconstruire.

### 23 décembre 2026 — Surbrillance de 500 ms sur Dev

Le délai de retour du KPlayer passe à 500 ms. Les 19 tests Preview et les 16 parcours de retour passent. Un navigateur occupé peut retarder la disparition du repère. Pour revenir à une seconde, rétablir les 1 000 ms de b4b6dc9 dans scripts/navigation-multipage.js et reconstruire.

### 23 décembre 2026 — Dégradé rouge au retour du KPlayer

La ligne retrouvée prend pendant 500 ms un dégradé rouge à 135 degrés, avec le même centre sombre que les lignes vertes et bleues. Le contour a été retiré. Contrôle du retour à la couleur initiale, y compris au retour de fiches locales, sur 17 parcours. Les 19 tests Preview passent. En cas de contraste insuffisant, restaurer le style de retour de c784241 dans scripts/styles.css.

### 28 décembre 2026 — Heian Yondan

Les WebP 9 à 14 reprennent les fichiers locaux sans réencodage. Le référentiel conserve les données d’origine et actualise les poids et empreintes SHA-256. Les 37 images ont été vérifiées. Les six nouvelles illustrations sont transparentes, en 350 × 350 pixels, avec une seule trame. La génération Preview, le contrôle KPlayer et les 19 tests passent. Dans Chrome, la navigation jusqu’à la vue 14 confirme le chargement des six images. Une fiche enregistrée hors ligne peut conserver les anciennes vues jusqu’à son renouvellement. Pour revenir en arrière, restaurer les six WebP et les lignes du référentiel depuis 9281339, puis reconstruire le site.

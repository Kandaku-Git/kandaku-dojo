# Kandaku Dojo

[Kandaku Dojo](https://dojo.kandaku.com/) est un site de karaté Shotokan. Le [catalogue](https://dojo.kandaku.com/techniques/) donne accès aux techniques et aux katas illustrés. Le KPlayer permet de parcourir les mouvements, de consulter le lexique et de suivre les renvois vers les techniques.

Les visiteurs peuvent enregistrer une fiche ou tout le catalogue pour une consultation hors connexion. Pour un kata, ils peuvent choisir le diagramme seul ou la version détaillée avec les techniques associées. La gestion des enregistrements classe les fiches par ordre alphabétique dans chaque catégorie.

## Où travailler

- Dans kDrive, `Kandaku Dojo` contient les sources du site. Le dossier voisin `Kandaku Dojo - Travail` conserve les originaux, les fichiers GIMP, les variantes, les outils et les katas en préparation. Seuls les éléments validés rejoignent les sources du site.
- Pour les opérations Git et les tests, utiliser une copie distincte hors de kDrive. Vérifier le dépôt et la branche avant de transférer les changements sélectionnés.
- Sur [GitHub](https://github.com/Kandaku-Git/kandaku-dojo), `dev` sert à vérifier les changements en [Preview Vercel](https://dev.dojo.kandaku.com/) et `main` alimente la [production](https://dojo.kandaku.com/). Chaque cible nécessite un accord explicite avant publication. Seule la production est indexable.

## Modifier le contenu

| Contenu | Source |
|---|---|
| Pages et gabarits Eleventy | [src/](src/) |
| Catégories et fiches du catalogue | [scripts/techniques.js](scripts/techniques.js) |
| Légendes et illustrations du KPlayer | [techniques/](techniques/) |
| Lexique partagé par le lecteur et la page Lexique | [scripts/lexique.js](scripts/lexique.js) |
| Journal visible sur le site | [src/_data/misesAJour.json](src/_data/misesAJour.json) |

Numéroter les illustrations WebP à partir de 1, même pour une fiche à image unique, comme `techniques/Keito/Keito_1.webp`. Après une modification, vérifier la transparence et les animations, puis actualiser les dimensions, le poids, le nombre de trames et l’empreinte SHA-256 dans [l’inventaire des illustrations](docs/illustrations-dev.csv).

## Consulter le site en local

Dans une copie isolée hors de kDrive, utiliser Node.js 24 et npm. Le projet fixe la version d’Eleventy à 3.1.8.

```sh
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Eleventy. Les pages sont générées dans `_site/`. Par défaut, le serveur local permet de consulter les pages sans activer les fonctions d’enregistrement hors ligne.

## Vérifier les changements avant publication

Pour simuler la Preview avec le hors-ligne, ouvrir une nouvelle session PowerShell dans une copie isolée avec les dépendances installées et un dossier de sortie neuf. Ces commandes s’exécutent localement.

```powershell
$env:VERCEL = "1"
$env:VERCEL_ENV = "preview"
$env:VERCEL_GIT_COMMIT_REF = "dev"
npm run build
node --test scripts/*.test.cjs
```

La génération contrôle les fiches, les illustrations et les renvois du KPlayer. Vérifier également les parcours modifiés et les URL publiques dans `_site/sitemap.xml`. Pour simuler la production, reprendre la procédure dans une sortie neuve avec `production` et `main` à la place de `preview` et `dev`.

Consulter les [consignes du projet](AGENTS.md), le [guide hors ligne](docs/hors-ligne-pilote.md) et les [règles de référencement](docs/referencement.md). Consigner les changements, les risques, les tests et le retour arrière dans le [journal de migration](docs/migration-multipage.md).

## Services et travaux à poursuivre

Vercel héberge le site depuis GitHub. Porkbun gère le nom de domaine et Web3Forms traite le formulaire de contact.

- [ ] Ajouter les déplacements.
- [ ] Compléter et vérifier les katas manquants.
- [ ] Poursuivre l’humanisation des illustrations.

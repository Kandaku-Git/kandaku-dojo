# Kandaku Dojo

## Espaces de travail

- Dans kDrive, `Kandaku Dojo` contient les sources du site. Le dossier voisin `Kandaku Dojo - Travail` conserve les originaux, variantes, archives, outils, prompts et katas en préparation. Préserver ces fichiers et intégrer au site uniquement les éléments validés.
- Vérifier la présence d’un dépôt Git avant toute opération Git locale. Si le dossier kDrive ne contient pas de dépôt, utiliser une copie Git distincte pour les opérations de versionnement. Éviter tout remplacement global du dossier kDrive.

## Développement et publication

- Vérifier les branches et les écarts sur `Kandaku-Git/kandaku-dojo` avant publication. Utiliser `dev` pour la qualification en Preview Vercel et `main` pour la production.
- Obtenir l’accord explicite de l’utilisateur pour chaque cible avant toute publication ou tout déploiement. L’accord pour Dev ne vaut pas pour la production.
- Seule la production Vercel issue de `main` doit être indexable. Vérifier la cible dans `scripts/build-target.cjs`.

## Site et illustrations

- Utiliser Node.js 24 et Eleventy 3.1.8. Conserver les pages indépendantes, le HTML, le CSS et le JavaScript natifs, les liens, le menu commun et les scripts propres à chaque page. Ne pas réintroduire OnePage ni ajouter de dépendance sans bénéfice démontré.
- Maintenir le catalogue dans `scripts/techniques.js`. Vérifier les effectifs à partir du catalogue et du sitemap généré.
- Préserver le rendu, le KPlayer et ses renvois. Le lecteur et la page Lexique partagent la source unique `scripts/lexique.js`.
- Nommer les illustrations `techniques/Identifiant/Identifiant_N.webp` à partir de 1, même pour une image unique. Préserver transparence et animation. Vérifier les dimensions, le poids, les trames et les empreintes SHA-256 dans `docs/illustrations-dev.csv` après toute modification graphique.
- Préserver les enregistrements hors ligne, les modes simple et détaillé des katas et le tri alphabétique par catégorie dans la gestion des enregistrements.

## Vérifications

- Avant tout commit de qualification, générer le site dans une copie isolée hors kDrive avec `npm run build` (contrôle KPlayer inclus), exécuter `node --test scripts/*.test.cjs` et tester les parcours touchés dans l’environnement visé.
- Documenter les changements, les risques, les tests et le retour arrière dans `docs/migration-multipage.md`.

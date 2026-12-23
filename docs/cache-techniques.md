# Techniques — cache des ressources communes

La génération publie neuf copies versionnées. Il s’agit des six icônes WebP
du sous-menu, de la feuille CSS commune, du script de navigation et
du filigrane WebP. Les chemins d’origine restent accessibles.

Le chemin de chaque copie comprend 24 chiffres hexadécimaux du SHA-256
du contenu publié. La feuille versionnée référence le WebP versionné.
L’accueil continue de désactiver son filigrane dans le gabarit commun.
Seuls les chemins versionnés reçoivent un an de cache et `immutable`.
Le HTML reste revalidable. Les [neuf ressources communes](../src/_data/assetsVersionnes.js) sont distinctes des illustrations des fiches. Pour chaque fiche, [Eleventy](../eleventy.config.js) calcule la valeur du paramètre `?v=` à partir des empreintes de toute sa série WebP en Preview et en production.

## Contrôles dans une copie isolée

Pour vérifier l’invalidation, modifier une icône dans une copie de
recette puis reconstruire. L’icône doit prendre une nouvelle URL et
les huit autres chemins doivent rester identiques.

Pour vérifier la navigation, contrôler à part les transferts HTTP et
la continuité visuelle lors des passages entre catégories, notamment
à cache chaud. Le site conserve les liens HTML et les six pages séparées.

## Historique du cache

Les six icônes du sous-menu étaient initialement au format PNG. [Vercel](../vercel.json) redirige leurs anciennes adresses vers les WebP.

Retour arrière prévu à l’époque sur la branche de recette. Annuler le commit de ce lot
pour repointer les gabarits vers leurs URL d’origine.

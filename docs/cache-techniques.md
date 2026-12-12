# Techniques — cache des ressources communes

Le build publie neuf copies versionnées. Il s’agit des six icônes PNG
du sous-menu, de la feuille CSS commune, du script de navigation et
du filigrane WebP. Les chemins d’origine restent accessibles.

Le chemin de chaque copie comprend 24 chiffres hexadécimaux du SHA-256
du contenu publié. La feuille versionnée référence le WebP versionné.
L’accueil continue de désactiver son filigrane dans le gabarit commun.
Seuls les chemins versionnés reçoivent un an de cache et `immutable`.
Le HTML reste revalidable et les illustrations des katas sont inchangées.

Pour vérifier l’invalidation, modifier une icône dans une copie de
recette puis reconstruire. L’icône doit prendre une nouvelle URL et
les huit autres chemins doivent rester identiques.

Pour vérifier la navigation, contrôler à part les transferts HTTP et
la continuité visuelle lors des passages entre catégories, notamment
à cache chaud. Le site conserve les liens HTML et les six pages séparées.

Retour arrière sur la branche de recette. Annuler le commit de ce lot
pour repointer les gabarits vers leurs URL d’origine.

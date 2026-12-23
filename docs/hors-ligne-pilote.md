# Fiches hors ligne

Les Previews Vercel et la production sur `main` publient le service worker et le manifeste. Le serveur local par défaut ne les active pas.
Les 65 techniques se sauvegardent seules. Pour chacun des 8 katas, choisir
le diagramme seul (vocabulaire actif) ou le kata avec les renvois techniques.
La lecture en ligne forcée permet aussi les renvois. Recharger garde le mode
choisi. Les techniques communes restent disponibles après retrait du kata.

Le socle léger comporte dix routes. Mes fiches hors ligne ouvre la bibliothèque.
Dans « Gestion des enregistrements », le tri alphabétique français s’applique séparément aux techniques, aux katas simples et aux katas détaillés. Il ignore la mention « (local) » et conserve l’ordre des données enregistrées.

La gestion montre les copies complètes, le poids des contenus
uniques du cache (hors index et métadonnées) et, si fourni, le quota restant
estimé de l’origine. Tout enregistrer vérifie les SHA-256, télécharge au plus
quatre fichiers simultanément et valide chaque fiche séparément, techniques
avant katas. Les fichiers identiques ne sont transférés qu’une fois. Le manifeste
est revalidé avant l’opération. Les anciennes copies restent indexées jusqu’à
validation. Tout supprimer demande confirmation et retire uniquement le cache
kandaku-dojo-bibliotheque-1, préférences locales comprises.

Une fermeture, une coupure ou un refus de quota peut interrompre le lot.
Rouvrir la gestion en ligne et choisir Reprendre. Le navigateur peut évincer
des fichiers. La reprise recalcule ce qui manque. Aucun téléchargement
automatique après fermeture n’est garanti. Une lecture en ligne forcée tente
de mettre à jour la copie en arrière-plan.

## Contrôles dans une copie isolée

Suivre les [commandes du README](../README.md) pour la Preview puis la production dans des sorties neuves. Dans un profil de test, vérifier le tri des trois catégories en ligne et hors connexion. Ajouter une fiche depuis un autre onglet et contrôler sa position dans la liste ouverte. Vérifier le retour depuis le lecteur, la reprise après interruption et la lecture après fermeture du navigateur.

## Historique du pilote

Le pilote comptait 63 techniques et 8 katas. Les cases ci-dessous conservent les résultats et les contrôles en attente de cette étape.

- [x] Manifeste, socle sous 80 Kio, hachage, alias et renvois, modes et préférences.
- [x] Ancienne copie GIF de c0d7067, puis actualisation WebP sans purge.
- [x] Technique, diagramme, kata complet, renvoi et retour, Godan 34 hors réseau.
- [x] Lot vide puis partiel, second passage sans transfert de fiche, concurrence,
  coupure et quota simulés, rechargement, reprise, suppression hors ligne et réenregistrement.
- [x] Chrome isolé en 390 et 1 280 px, modification témoin du dessin et nouvelle URL.
- [x] Gestion, worker, commandes et WebP présents en production main, sans page de test.
- [ ] Safari iOS et Chrome Android sur appareils physiques après fermeture.

Voir [le journal de migration](migration-multipage.md) pour les mesures et le retour arrière.

// Mode opératoire des fiches de techniques et de katas
// =====================================================
// Ce guide ne s’exécute pas. Dans une fiche, écrire les instructions
// window... sans les deux barres obliques. Conserver les six rubriques
// dans cet ordre, avec une ligne vide entre elles. Le titre commun est
// Fichier de configuration, précédé de // comme les titres des rubriques.
//
// Le dossier et le fichier portent le même identifiant.
// Exemple  techniques/Bassai_Dai/Bassai_Dai.js
// Respecter les majuscules et les traits de soulignement.
//
// 1. Extension des images
// Écrire le point et l’extension entre accents graves. Le site utilise
// le format WebP. La version de cache est ajoutée lors de la génération.
// window.EXTENSION = `.webp`;
//
// 2. Nombre d'images
// Indiquer le nombre de fichiers, en entier, sans guillemets. Numéroter
// les images à partir de 1, sans saut ni zéro initial, même pour une seule
// image. Pour Bassai_Dai_1.webp à Bassai_Dai_60.webp, écrire
// window.COUNT = 60;
//
// 3. Description
// Le bouton œil affiche ce texte HTML. Encadrer tout le texte par des
// accents graves. Utiliser <b> pour le gras, <center> pour centrer et
// <br> pour un saut de ligne. Fermer les balises ouvertes sauf <br>.
// Le début de la description sert aussi au résumé de la page.
// window.DESCRIPTION = `
// <center><b>Défense basse</b></center>
// <br><br>
// Balayage avec le bras.
// `;
//
// 4. Arrière-plan
// Choisir une seule valeur. Le fond par défaut est blanc.
// window.BACKGROUND = 1;                       // Blanc
// window.BACKGROUND = 0;                       // Noir
// window.BACKGROUND = "transparent";           // Transparent
// window.BACKGROUND = "#202020";               // Couleur hexadécimale
// window.BACKGROUND = "rgb(32, 32, 32)";       // Couleur RVB
// window.BACKGROUND = "/images/fond.webp";     // Chemin sans url(...)
// Pour une image de fond, vérifier que le fichier est publié à ce chemin.
//
// 5. Durée par défaut
// Temps d’affichage de chaque image en millisecondes. Utiliser un entier
// positif. 700 ms = 0,7 s. Conserver ce réglage pour une image unique,
// même si la lecture automatique est alors désactivée.
// window.SLIDE_DURATION = 700;
//
// 6. Données techniques et temps
// Dans window.DONNEES, écrire une instruction par ligne. Séparer la clé de
// sa valeur par un espace. Ne mettre ni signe égal ni point-virgule.
// Encadrer le bloc entier par des accents graves.
//
// FIXE_L1 et FIXE_L2 donnent les textes communs à toutes les images.
// Exemple pour une technique
// window.DONNEES = `
// FIXE_L1 Uke Waza
// FIXE_L2 "Technique de défense"
// `;
//
// Pour une image, reprendre son nom exact sans extension et ajouter
// _L1 pour la technique en bleu, _L2 pour la position en vert ou _TIME
// pour une durée particulière en millisecondes. Chaque valeur remplace
// uniquement le réglage correspondant pour cette image. Une clé vide
// ne masque pas un texte fixe. Utiliser " " pour le masquer.
// Exemple pour un kata, avec un affichage de 2 secondes sur l’image 4
// window.DONNEES = `
// Bassai_Dai_4_L1 <Morote Uke>
// Bassai_Dai_4_L2 Migi <Kake Dachi>
// Bassai_Dai_4_TIME 2000
//
// Bassai_Dai_5_L1 <Uchi Uke>
// Bassai_Dai_5_L2 Hidari <Zenkutsu Dachi>
// `;
// L’image 5 reprend la durée normale. Sans _TIME, la durée de la
// rubrique 5 s’applique. Ne pas écrire deux fois la même clé.
//
// Écriture des légendes
// Migi                     Terme du lexique souligné en pointillé.
// <Kake Dachi>             Lien vers la fiche Kake_Dachi.
// <<Oi Zuki>><Zuki>        Affiche Oi Zuki et ouvre la fiche Zuki.
// "Transition"             Texte gris sans définition du lexique.
// " "                      Ligne vide, un espace entre les guillemets.
// Les mots du lexique sont détectés automatiquement hors guillemets.
// Les chevrons créent des liens vers des fiches existantes. Ne pas les
// utiliser dans un commentaire destiné à rester non cliquable.
//
// Récapitulatif commun à toutes les fiches
// ---------------------------------------
// Fichier de configuration
// 1. Extension des images        window.EXTENSION       `.webp`
// 2. Nombre d'images             window.COUNT           entier à partir de 1
// 3. Description                 window.DESCRIPTION     texte HTML
// 4. Arrière-plan                window.BACKGROUND      1 par défaut
// 5. Durée par défaut            window.SLIDE_DURATION  700 ms par défaut
// 6. Données techniques et temps window.DONNEES         légendes et durées

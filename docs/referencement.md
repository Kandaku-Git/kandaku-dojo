# Référencement des pages publiques

Chaque page du gabarit commun déclare son URL canonique absolue. La base
est `https://dojo.kandaku.com`, sans paramètre ni fragment. En particulier,
`?categorie=` reste utilisable pour la navigation du KPlayer, mais ne
crée pas dʼURL canonique supplémentaire.

Eleventy produit `sitemap.xml` à partir des pages de ce gabarit, y compris
les sorties de pagination des catégories, fiches et histoires. Les
redirections, fichiers dʼillustrations et pages de Preview ne sont pas
listés. `robots.txt` annonce le sitemap de production sans bloquer les
pages publiques. Dans un build Vercel Preview ou Development, le fichier
bloque lʼexploration et le gabarit déclare `noindex, nofollow`.

Recette. Vérifier la correspondance exacte entre les pages générées,
les canoniques et les entrées XML. Vérifier la règle hors production
et tester un lien incluant `?categorie=`. Après publication, contrôler
les fichiers au domaine public avant de soumettre le sitemap à un
moteur de recherche. Pour retirer ce lot, annuler son commit.

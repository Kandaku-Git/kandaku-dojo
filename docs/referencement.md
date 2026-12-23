# Référencement des pages publiques

Chaque page publique du gabarit commun déclare son URL canonique absolue. La base
est `https://dojo.kandaku.com`, sans paramètre ni fragment. En particulier,
`?categorie=` reste utilisable pour la navigation du KPlayer, mais ne
crée pas dʼURL canonique supplémentaire.

Eleventy produit `sitemap.xml` à partir des pages de ce gabarit, y compris
les sorties de pagination des catégories, fiches et histoires. Les
redirections, fichiers dʼillustrations et pages de Preview ne sont pas
listés. Pour le [catalogue actuel](migration-multipage.md), vérifier 90 URL distinctes. Les pages `/gestion-des-enregistrements/` et `/mes-fiches-hors-ligne/` restent hors du sitemap et portent `noindex, nofollow`, y compris en production.

Selon [la configuration de génération](../scripts/build-target.cjs), seule la production Vercel sur `main` autorise l’exploration et annonce le sitemap dans `robots.txt`. Dans les autres environnements, `robots.txt` bloque l’exploration et le gabarit déclare `noindex, nofollow`. Les URL canoniques restent celles du domaine de production.

Recette. Vérifier la correspondance exacte entre les pages générées,
les canoniques et les entrées XML. Vérifier la règle hors production
et tester un lien incluant `?categorie=`. Après publication, contrôler
les fichiers au domaine public avant de soumettre le sitemap à un
moteur de recherche. Pour retirer ce lot, annuler son commit.

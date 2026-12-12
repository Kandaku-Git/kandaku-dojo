# kandaku-dojo

... Site de karaté Shotokan ...

Liens externes :
- Vercel : publication du site à partir de GitHub
- PorkBun : nom de domain dojo.kandaku.com (lié à vercel)
- Web3Forms : formulaire contact

## A faire
- [ ] Ajouter les déplacements
- [ ] Ajouter et vérifier les katas manquants
- [x] Techniques hors ligne sur dev, katas et [gestion des enregistrements](docs/hors-ligne-pilote.md)
- [ ] Humaniser les schemas

## Développement local

Sur la branche locale `refonte`, utiliser Node.js 24 et npm.

```sh
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Eleventy. Le site multipage génère 87 pages dans _site.
Le catalogue commence à /techniques/. Les vidéos, le lexique, les histoires, les liens utiles, le tutoriel et le contact ont leurs propres routes.

Le dépôt conserve les illustrations et les données de fiches d’origine. Pour éviter les fichiers résiduels d’une ancienne sortie, effectuer le build dans un dossier de sortie neuf.
Voir [le dossier de migration](docs/migration-multipage.md) pour les sources éditoriales, les anciennes adresses, les tests et la publication limitée à refonte.

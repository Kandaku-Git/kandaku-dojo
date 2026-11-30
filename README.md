# kandaku-dojo

... Site de karaté Shotokan ...

Liens externes :
- Vercel : publication du site à partir de GitHub
- PorkBun : nom de domain dojo.kandaku.com (lié à vercel)
- Web3Forms : formulaire contact

## A faire
- [ ] Ajouter les déplacements
- [ ] Ajouter et vérifier les katas manquants
- [ ] Techniques hors ligne
- [ ] Humaniser les schemas

## Développement local

Sur la branche locale `refonte`, utiliser Node.js 24 et npm.

```sh
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Eleventy, puis `/techniques/` ou `/liens/`. `npm run build` génère
le site dans `_site/`. Le OnePage reste à la racine pendant le pilote.
Voir [le dossier de migration](docs/migration-multipage.md) pour la référence,
les contrôles et les conditions de publication.

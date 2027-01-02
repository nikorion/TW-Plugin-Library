# TW-Plugin-Library

[English](README.md) · **Français**

![Status](https://img.shields.io/badge/status-experimental-orange)

La bibliothèque des plugins TiddlyWiki de nikorion : **[nikorion.github.io/TW-Plugin-Library](https://nikorion.github.io/TW-Plugin-Library/)**.

Glisser une fois le bouton de cette page sur votre wiki ; *Panneau de configuration → Plugins → Obtenir d'autres plugins → Ouvrir la bibliothèque de plugins* affiche alors un onglet **nikorion** pour installer tous les plugins nikorion, et propose chaque nouvelle version en mise à jour.

**Plusieurs plugins en un seul fichier** : sur la même page, cochez les thèmes et les plugins voulus et téléchargez-les en un seul fichier JSON, à glisser sur votre wiki. Le tableau donne le poids de chacun, le formulaire celui de l’ensemble. Chacun reste un plugin distinct. Un lien peut les cocher d’avance, par leurs noms courts : `https://nikorion.github.io/TW-Plugin-Library/?select=folio,components#plugins`.

## Ce que construit ce dépôt

- `library/tiddlywiki.info` : la bibliothèque de plugins (`docs/library/`), tous les plugins listés dans le `plugins.json` de [tw-dev](https://github.com/nikorion/tw-dev) sauf `dev-lingo` et `detect-language`, qui servent aux démos, chacun pris sur la branche par défaut de son dépôt.
- `page/` : la page d'accueil (`docs/index.html`, au style des wikis de démo, en anglais ou en français selon le navigateur) et le tiddler d'abonnement en fichier (`docs/nikorion-plugin-library.json`). `build.cjs` lit les noms, versions et descriptions anglaises des plugins dans le catalogue de la bibliothèque elle-même ; les autres langues viennent de `page/descriptions.json`, écrit à la main (à compléter pour chaque nouveau plugin ou description modifiée). Le tableau les regroupe par genre : thèmes (avec les autres plugins de TW-Themes), plugins, puis plugins bâtis sur une bibliothèque tierce (`LIBRARY_BASED` dans `build.cjs`, à compléter à la main). Le formulaire lit les plugins cochés dans les fichiers de la bibliothèque elle-même : il donne donc toujours la version et le poids affichés dans le tableau. Cocher un plugin coche aussi les plugins nikorion nommés dans son champ `dependents`. Ce qu’il faut savoir avant d’en cocher un (Node.js seulement, autre plugin nécessaire) est dans `NOTES` de `build.cjs`, à compléter à la main. Lucide Core, le plugin de pmario dont les thèmes se servent, est proposé en copie non modifiée : `THIRD_PARTY` donne son auteur, sa page et son dépôt.
- `.github/workflows/publish.yml` : construit les deux et les publie sur GitHub Pages à chaque push, une fois par jour et à la demande (Actions → Run workflow) : une nouvelle version de plugin y apparaît en moins d'un jour. L'exécution quotidienne est prévue à 04:17 UTC, mais GitHub la lance souvent plusieurs heures plus tard ; la page affiche la dernière mise à jour et l'heure prévue, que `build.cjs` lit dans ce fichier.

**Build local**

Avec `TIDDLYWIKI_PLUGIN_PATH` posé comme sur la machine de dev et `tw-dev` cloné à côté de ce dépôt :

```
npx tiddlywiki library --build library
node page/build.cjs ../tw-dev/plugins.json
```

## Licence

MIT.

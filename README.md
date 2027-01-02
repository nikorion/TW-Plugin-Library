# TW-Plugin-Library

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)

The nikorion TiddlyWiki plugin library: **[nikorion.github.io/TW-Plugin-Library](https://nikorion.github.io/TW-Plugin-Library/)**.

Drag the button of that page onto your wiki once; *Control Panel → Plugins → Get more plugins → Open plugin library* then shows a **nikorion** tab to install every nikorion plugin, and offers each new version as an update.

**Several plugins in one file**: on the same page, tick the themes and plugins you want and download them as one JSON file to drag onto your wiki. The table gives the size of each, the form the size of the whole. Each stays a separate plugin. A link can tick them in advance, by their short names: `https://nikorion.github.io/TW-Plugin-Library/?select=folio,components#plugins`.

## What this repository builds

- `library/tiddlywiki.info`: the plugin library (`docs/library/`), every plugin listed in [tw-dev](https://github.com/nikorion/tw-dev)'s `plugins.json` except `dev-lingo` and `detect-language`, which serve the demos, each taken from its repository's default branch.
- `page/`: the landing page (`docs/index.html`, in the look of the demo wikis, English or French after the browser) and the subscription tiddler as a file (`docs/nikorion-plugin-library.json`). `build.cjs` reads the plugin names, versions and English descriptions from the library's own catalogue; other languages come from `page/descriptions.json`, written by hand (update it with each new plugin or changed description). The table groups them by kind: themes (with the other plugins of TW-Themes), plugins, then plugins built on a third-party library (`LIBRARY_BASED` in `build.cjs`, to complete by hand). The form reads the ticked plugins from the files of the library itself, so it always gives the version and the size shown in the table. Ticking a plugin also ticks the nikorion plugins named in its `dependents` field. What a visitor must know before ticking one (Node.js only, another plugin needed) is in `NOTES` of `build.cjs`, to complete by hand. Lucide Core, the plugin by pmario that the themes use, is offered as an unmodified copy: `THIRD_PARTY` gives its author, its page and its repository.
- `.github/workflows/publish.yml`: builds both and publishes them to GitHub Pages on every push, once a day, and on demand (Actions → Run workflow), so a new plugin version shows up within a day. The daily run is planned at 04:17 UTC, but GitHub often starts it several hours later; the page shows both the last update and the planned hour, which `build.cjs` reads in this file.

**Local build**

With `TIDDLYWIKI_PLUGIN_PATH` set as on the dev machine and `tw-dev` cloned next to this repository:

```
npx tiddlywiki library --build library
node page/build.cjs ../tw-dev/plugins.json
```

## License

MIT.

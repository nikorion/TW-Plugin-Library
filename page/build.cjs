#!/usr/bin/env node
"use strict";

// Builds the landing page of the nikorion plugin library, after the library
// itself (docs/library/): docs/index.html + docs/nikorion-plugin-library.json.
//
//   node page/build.cjs <plugins.json of tw-dev>
//
// The plugin list comes from the library's own catalogue
// (docs/library/recipes/library/tiddlers.json: names, versions, descriptions),
// the demo links from tw-dev's plugins.json (short name → repository).

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DOCS = path.join(ROOT, "docs");
const SITE = "https://nikorion.github.io/TW-Plugin-Library/";
const LIBRARY_URL = SITE + "library/index.html";

// Former repositories without a demo of their own: their link goes to the repository
const NO_DEMO = new Set(["TW-PKM-Theme", "TW-PKM-Palette"]);

const repos = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const catalogue = JSON.parse(fs.readFileSync(path.join(DOCS, "library/recipes/library/tiddlers.json"), "utf8"));

// Descriptions in other languages, written by hand here (plugin.info only
// carries the English one). A missing entry falls back to English.
const translations = JSON.parse(fs.readFileSync(path.join(__dirname, "descriptions.json"), "utf8"));

// Short name of a plugin or theme in plugins.json. A theme whose folder is named <name>-theme
// ($:/themes/nikorion/pkm, in pkm-theme) comes before a plugin of the same name.
function shortName(title) {
  const theme = title.match(/^\$:\/themes\/nikorion\/(.+)$/);
  if (theme) return repos[theme[1] + "-theme"] ? theme[1] + "-theme" : theme[1];
  return title.replace("$:/plugins/nikorion/", "");
}

const plugins = catalogue
  .map((p) => {
    const short = shortName(p.title);
    const description = { en: p.description || "" };
    for (const lang of Object.keys(translations)) {
      if (translations[lang][short]) description[lang] = translations[lang][short];
      else process.stderr.write(`warning: no ${lang} description for ${short} (English shown)\n`);
    }
    return {
      name: p.name || short,
      version: p.version || "",
      description,
      demo: repos[short] ? (NO_DEMO.has(repos[short]) ? `https://github.com/nikorion/${repos[short]}` : `https://nikorion.github.io/${repos[short]}/`) : SITE,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

// The tiddler that subscribes a wiki to the library (same shape as the core's
// $:/config/OfficialPluginLibrary).
const libraryTiddler = {
  title: "$:/config/nikorion/PluginLibrary",
  tags: "$:/tags/PluginLibrary",
  url: LIBRARY_URL,
  caption: "nikorion",
  text: "TiddlyWiki plugins by nikorion: " + SITE,
};

// JSON safe inside a <script> element.
const inline = (value) => JSON.stringify(value).replace(/</g, "\\u003c");

const html = fs
  .readFileSync(path.join(__dirname, "index.template.html"), "utf8")
  .replaceAll("{{LIBRARY_TIDDLER}}", inline(libraryTiddler))
  .replaceAll("{{PLUGINS}}", inline(plugins))
  .replaceAll("{{LIBRARY_URL}}", LIBRARY_URL)
  .replaceAll("{{BUILT}}", new Date().toISOString().slice(0, 10));

fs.writeFileSync(path.join(DOCS, "index.html"), html);
fs.writeFileSync(path.join(DOCS, "nikorion-plugin-library.json"), JSON.stringify([libraryTiddler], null, 2) + "\n");
process.stdout.write(`landing page: ${plugins.length} plugins\n`);

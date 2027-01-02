#!/usr/bin/env node
"use strict";

// Builds the landing page of the nikorion plugin library, after the library
// itself (docs/library/): docs/index.html + docs/nikorion-plugin-library.json.
//
//   node page/build.cjs <plugins.json of tw-dev>
//
// The plugin list comes from the library's own catalogue
// (docs/library/recipes/library/tiddlers.json: names, versions, descriptions),
// the demo links from tw-dev's plugins.json (short name → repository). The
// page groups them by kind (see kindOf).
//
// The form of the page puts the ticked plugins in one file. It reads them from
// the files of the library (docs/library/recipes/library/tiddlers/), so what it
// gives always has the version and the size shown in the table.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DOCS = path.join(ROOT, "docs");
const SITE = "https://nikorion.github.io/TW-Plugin-Library/";
const LIBRARY_URL = SITE + "library/index.html";

const repos = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const catalogue = JSON.parse(fs.readFileSync(path.join(DOCS, "library/recipes/library/tiddlers.json"), "utf8"));

// Descriptions in other languages, written by hand here (plugin.info only
// carries the English one). A missing entry falls back to English.
const translations = JSON.parse(fs.readFileSync(path.join(__dirname, "descriptions.json"), "utf8"));

// Short name of a plugin or theme in plugins.json.
function shortName(title) {
  return title.replace(/^\$:\/(?:plugins|themes)\/(?:nikorion|tiddlywiki)\//, "");
}

// Plugins that embed a third-party library and exist to bring it to TiddlyWiki,
// however much code of their own comes with it. To complete by hand.
const LIBRARY_BASED = ["chart", "editor", "font-awesome", "highlight-languages", "hover-tilt", "math"];

// What a visitor must know before ticking a plugin. To complete by hand.
const NOTES = {
  "external-files": {
    en: "Only useful in a wiki served by Node.js.",
    fr: "Utile seulement dans un wiki servi par Node.js.",
  },
  "highlight-languages": {
    en: "Needs the official Highlight plugin, to install from the TiddlyWiki library.",
    fr: "Demande le plugin officiel Highlight, à installer depuis la bibliothèque de TiddlyWiki.",
  },
  pkm: {
    en: "Experimental, not ready for use.",
    fr: "Expérimental, pas prêt à l’emploi.",
  },
};

// Plugins by someone else, offered as an unmodified copy: their own pages and sources.
const THIRD_PARTY = {
  "lucide-core": {
    author: "pmario",
    demo: "https://pmario.github.io/lucide-tiddlywiki-plugin/",
    source: "https://github.com/pmario/lucide-tiddlywiki-plugin",
    description: "Replaces the icons of TiddlyWiki with those of Lucide",
  },
};

// The file of a plugin in the library: its address from the page, its weight.
const FILES = "library/recipes/library/tiddlers/";
function fileOf(title) {
  const name = encodeURIComponent(title) + ".json";
  return { file: FILES + encodeURIComponent(name), size: fs.statSync(path.join(DOCS, FILES, name)).size };
}

// Short names of the nikorion plugins this one relies on (field `dependents`).
const titles = new Set(catalogue.map((p) => p.title));
function needsOf(p) {
  return (p.dependents || "").split(/\s+/).filter((title) => titles.has(title)).map(shortName);
}

// Group of an entry on the page: the themes, then the plugins made with them
// (repository TW-Themes: fonts, palettes, layout), share the first one.
function kindOf(p, short) {
  if (p["plugin-type"] === "theme" || repos[short] === "TW-Themes") return "theme";
  return LIBRARY_BASED.includes(short) ? "library" : "plugin";
}

const plugins = catalogue
  .map((p) => {
    const short = shortName(p.title);
    const other = THIRD_PARTY[short];
    const description = { en: (other && other.description) || p.description || "" };
    for (const lang of Object.keys(translations)) {
      if (translations[lang][short]) description[lang] = translations[lang][short];
      else process.stderr.write(`warning: no ${lang} description for ${short} (English shown)\n`);
    }
    return {
      id: short,
      kind: kindOf(p, short),
      isTheme: p["plugin-type"] === "theme",
      name: p.name || short,
      version: p.version || "",
      description,
      note: NOTES[short],
      by: other && { author: other.author, source: other.source },
      needs: needsOf(p),
      core: (p["core-version"] || "").replace(/^>=/, ""),
      ...fileOf(p.title),
      url: other ? other.demo : repos[short] ? `https://nikorion.github.io/${repos[short]}/` : SITE,
    };
  })
  .sort((a, b) => b.isTheme - a.isTheme || a.name.localeCompare(b.name));

// The tiddler that subscribes a wiki to the library (same shape as the core's
// $:/config/OfficialPluginLibrary).
const libraryTiddler = {
  title: "$:/config/nikorion/PluginLibrary",
  tags: "$:/tags/PluginLibrary",
  url: LIBRARY_URL,
  caption: "nikorion",
  text: "TiddlyWiki plugins by nikorion: " + SITE,
};

// Hour of the daily update, in UTC: the one of the workflow, its only source.
const workflow = fs.readFileSync(path.join(ROOT, ".github/workflows/publish.yml"), "utf8");
const cron = workflow.match(/cron: "(\d+) (\d+) \* \* \*"/);
if (!cron) throw new Error("publish.yml: no daily schedule found");
const planned = cron[2].padStart(2, "0") + ":" + cron[1].padStart(2, "0");
const built = new Date().toISOString();

// JSON safe inside a <script> element.
const inline = (value) => JSON.stringify(value).replace(/</g, "\\u003c");

const html = fs
  .readFileSync(path.join(__dirname, "index.template.html"), "utf8")
  .replaceAll("{{LIBRARY_TIDDLER}}", inline(libraryTiddler))
  .replaceAll("{{PLUGINS}}", inline(plugins))
  .replaceAll("{{LIBRARY_URL}}", LIBRARY_URL)
  .replaceAll("{{BUILT}}", built)
  .replaceAll("{{BUILT_TEXT}}", built.slice(0, 16).replace("T", " ") + " UTC")
  .replaceAll("{{PLANNED}}", planned);

fs.writeFileSync(path.join(DOCS, "index.html"), html);
fs.writeFileSync(path.join(DOCS, "nikorion-plugin-library.json"), JSON.stringify([libraryTiddler], null, 2) + "\n");
process.stdout.write(`landing page: ${plugins.length} plugins and themes\n`);

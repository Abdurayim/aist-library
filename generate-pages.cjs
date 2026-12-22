// Regenerate the static language pages and sitemap from the English layout.
const { readFileSync, writeFileSync } = require("node:fs");
const translations = require("./translations.js");
const template = readFileSync("index.html", "utf8");
const urls = [];
const fallback = {
  uz: "Kutubxonalar ro‘yxatini ko‘rish uchun JavaScript’ni yoqing.",
  ru: "Включите JavaScript, чтобы открыть каталог библиотек."
};

for (const [lang, copy] of Object.entries(translations)) {
  const url = template.match(new RegExp('hreflang="' + lang + '" href="([^"]+)"'))[1];
  urls.push(url);
  if (lang === "en") continue;

  const html = template
    .replace('lang="en"', 'lang="' + lang + '"')
    .replace(/<title>.*<\/title>/, '<title>' + copy.headline + ' | ' + copy.school + '</title>')
    .replace(translations.en.searchDescription, copy.searchDescription)
    .replace(/rel="canonical" href="[^"]+"/, 'rel="canonical" href="' + url + '"')
    .replace(/(data-copy="(\w+)">)[^<]*/g, (_, prefix, key) => prefix + copy[key])
    .replace(/<[^>]+data-label="(\w+)"[^>]*>/g, (tag, key) =>
      tag.replace(/aria-label="[^"]*"/, 'aria-label="' + copy[key] + '"'))
    .replace('value="' + lang + '"', 'value="' + lang + '" selected')
    .replace("Website language", copy.language)
    .replaceAll("Search libraries", copy.search)
    .replace("Switch to dark mode", copy.darkTheme)
    .replace("Enable JavaScript to browse the library directory and switch languages.", fallback[lang]);
  writeFileSync(lang + ".html", html);
}

writeFileSync("sitemap.xml", [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url => '  <url><loc>' + url + '</loc></url>'),
  '</urlset>', ''
].join("\n"));

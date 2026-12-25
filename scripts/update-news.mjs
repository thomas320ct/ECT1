import { mkdir, writeFile } from "node:fs/promises";

const FEEDS = [
  { url: "https://www.lemonde.fr/economie/rss_full.xml", category: "Économie", language: "fr", source: "Le Monde" },
  { url: "https://www.lemonde.fr/politique/rss_full.xml", category: "Politique", language: "fr", source: "Le Monde" },
  { url: "https://www.francetvinfo.fr/titres.rss", category: "À la une", language: "fr", source: "franceinfo" },
  { url: "https://www.nachrichtenleicht.de/nachrichten-leicht-startseite-100.rss", category: "Actualité en allemand facile", language: "de", source: "Nachrichtenleicht" },
  { url: "https://rss.dw.com/rdf/rss-sp-top", category: "Actualidad en español", language: "es", source: "Deutsche Welle" },
  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", category: "English news", language: "en", source: "BBC News" },
  { url: "https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9", category: "أخبار بالعربية", language: "ar", source: "الجزيرة نت" },
  { url: "https://feeds.bbci.co.uk/zhongwen/simp/rss.xml", category: "中文新闻", language: "zh", source: "BBC 中文" },
];

function decode(s = "") {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, " ").trim();
}
function tag(block, name) {
  const re = new RegExp("<(?:[\\w.-]+:)?" + name + "\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + name + ">", "i");
  return decode(block.match(re)?.[1] || "");
}
function parseFeed(xml, feed) {
  const blocks = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(m => m[0]);
  return blocks.map(block => {
    const title = tag(block, "title");
    const summary = tag(block, "description") || tag(block, "summary") || tag(block, "content");
    const linkTag = block.match(/<link\b([^>]*)\/?\s*>/i)?.[1] || "";
    const link = tag(block, "link") || linkTag.match(/href=["']([^"']+)["']/i)?.[1] || "";
    const published = tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "date");
    if (!published) return null;
    const date = new Date(published);
    if (!title || !link || !/^https?:\/\//i.test(link) || Number.isNaN(date.getTime())) return null;
    const url = new URL(link, feed.url).href;
    const cleanSummary = summary.slice(0, 420);
    const id = url.replace(/#.*$/, "");
    const languageLabel = ({fr:"Français",en:"English",es:"Español",de:"Deutsch – einfache Sprache",ar:"العربية",zh:"中文"})[feed.language] || feed.language;
    return { id, title, summary: cleanSummary || title, url, source: feed.source, category: feed.category, language: feed.language, languageLabel, publishedAt: date.toISOString() };
  }).filter(Boolean);
}
async function fetchFeed(feed) {
  const response = await fetch(feed.url, { headers: { "user-agent": "ECT-Performance-News/1.0 (+https://thomas320ct.github.io/ECT1/)" }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(feed.url + " returned " + response.status);
  return parseFeed(await response.text(), feed);
}
const results = await Promise.allSettled(FEEDS.map(fetchFeed));
const articles = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
const fresh = articles.filter(a => new Date(a.publishedAt).getTime() >= cutoff);
const unique = [...new Map(fresh.map(a => [a.id, a])).values()];
const pick = (language, category, count) => unique.filter(a => a.language === language && (!category || a.category === category))
  .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, count);
let selected = [
  ...pick("fr", "Économie", 1),
  ...pick("fr", "Politique", 1),
  ...pick("fr", "À la une", 1),
  ...pick("en", null, 1),
  ...pick("es", null, 1),
  ...pick("de", null, 1),
  ...pick("ar", null, 1),
  ...pick("zh", null, 1),
];
selected = [...new Map(selected.map(a => [a.id, a])).values()]
  .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
if (!selected.length) throw new Error("No recent articles were retrieved; refusing to overwrite the previous daily file.");
const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const output = { date, updatedAt: new Date().toISOString(), articles: selected, sources: [...new Set(selected.map(a => a.source))], feedErrors: results.filter(r => r.status === "rejected").length };
await mkdir("news", { recursive: true });
await writeFile("news/daily.json", JSON.stringify(output, null, 2) + "\n");
console.log("Published " + selected.length + " articles for " + date + " across French, English and all LVB feeds; failed feeds: " + output.feedErrors);

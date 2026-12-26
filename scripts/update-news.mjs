import { mkdir, readFile, writeFile } from "node:fs/promises";

const FEEDS = [
  { url: "https://www.lemonde.fr/economie/rss_full.xml", category: "Économie", language: "fr", source: "Le Monde" },
  { url: "https://www.lemonde.fr/politique/rss_full.xml", category: "Politique", language: "fr", source: "Le Monde" },
  { url: "https://www.lemonde.fr/international/rss_full.xml", category: "International", language: "fr", source: "Le Monde" },
  { url: "https://www.nachrichtenleicht.de/nachrichten-leicht-startseite-100.rss", category: "Politique et économie", language: "de", source: "Nachrichtenleicht" },
  { url: "https://rss.dw.com/rdf/rss-sp-all", category: "Política y economía", language: "es", source: "Deutsche Welle" },
  { url: "https://www.rainews.it/rss/tutti", category: "Politica ed economia", language: "it", source: "RaiNews" },
  { url: "https://feeds.bbci.co.uk/news/business/rss.xml", category: "Business and economy", language: "en", source: "BBC News" },
  { url: "https://feeds.bbci.co.uk/news/politics/rss.xml", category: "Politics", language: "en", source: "BBC News" },
  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", category: "World affairs", language: "en", source: "BBC News" },
  { url: "https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9", category: "سياسة واقتصاد", language: "ar", source: "الجزيرة نت" },
  { url: "https://feeds.bbci.co.uk/zhongwen/simp/rss.xml", category: "政治与经济", language: "zh", source: "BBC 中文" },
];

const TOPIC_TERMS = {
  fr: [
    /économ|inflation|croissance|emploi|chômage|budget|impôt|taxe|entreprise|industrie|banque|marché|bourse|commerce|export|import|dette|déficit|taux d'intérêt|pouvoir d'achat|salaire|recrutement|investissement|énergie|prix|puces|douane|tarif/i,
    /gouvernement|président|ministre|élection|parlement|assemblée|sénat|loi|vote|parti|diplomatie|sommet|sanction|conflit|guerre|armée|otan|union européenne|commission européenne|ukraine|russie|chine|états-unis|iran|israël|palestine|négociation|accord|traité|réforme|politique|géopolit|frontière|attaque|cessez-le-feu|coalition/i
  ],
  en: [
    /econom|inflation|growth|jobs|employment|unemployment|budget|tax|business|company|industry|bank|market|stock|trade|export|import|debt|deficit|interest rate|wage|investment|prices|chips|tariff|customs|finance/i,
    /government|president|minister|election|parliament|congress|senate|law|vote|party|diplomac|summit|sanction|conflict|war|military|nato|european union|ukraine|russia|china|united states|iran|israel|palestine|negotiat|treaty|reform|politic|geopolit|border|ceasefire|coalition|prime minister/i
  ],
  es: [
    /econom|inflaci[oó]n|crecimiento|empleo|desempleo|presupuesto|impuesto|empresa|industria|banco|mercado|bolsa|comercio|export|import|deuda|d[eé]ficit|inter[eé]s|salario|inversi[oó]n|precios|arancel|finanzas/i,
    /gobierno|presidente|ministro|elecci[oó]n|parlamento|congreso|senado|ley|voto|partido|diplomacia|cumbre|sanci[oó]n|conflicto|guerra|ej[eé]rcito|otan|uni[oó]n europea|ucrania|rusia|china|estados unidos|ir[aá]n|israel|palestina|negociaci[oó]n|tratado|reforma|pol[ií]tica|geopol[ií]tica|frontera|alto el fuego/i
  ],
  de: [
    /wirtschaft|inflation|wachstum|arbeit|arbeitslos|haushalt|steuer|unternehmen|industrie|bank|markt|börse|handel|export|import|schulden|defizit|zinsen|lohn|investition|preise|zoll|finanz/i,
    /regierung|präsident|minister|wahl|parlament|gesetz|stimme|partei|diplomatie|gipfel|sanktion|konflikt|krieg|militär|nato|europäische union|ukraine|russland|china|usa|iran|israel|palästina|verhandlung|vertrag|reform|politik|geopolitik|grenze|waffenstillstand/i
  ],
  it: [
    /economia|inflazione|crescita|lavoro|occupazione|disoccupazione|bilancio|tasse|imposte|impresa|aziend|industria|banca|mercato|borsa|commercio|export|import|debito|deficit|tassi|salari|investimenti|prezzi|dazi|finanza/i,
    /governo|presidente|ministro|elezioni|parlamento|legge|voto|partito|diplomazia|vertice|sanzioni|conflitto|guerra|esercito|nato|unione europea|ucraina|russia|cina|stati uniti|iran|israele|palestina|negoziati|accordo|trattato|riforma|politica|geopolitica|confine|cessate il fuoco/i
  ],
  ar: [
    /اقتصاد|اقتصادي|تضخم|نمو|وظائف|بطالة|ميزانية|ضريبة|شركة|صناعة|بنك|سوق|تجارة|صادرات|واردات|ديون|عجز|استثمار|أسعار|مالية|رسوم جمركية/i,
    /حكومة|رئيس|وزير|انتخابات|برلمان|مجلس|قانون|تصويت|حزب|دبلوماسية|قمة|عقوبات|صراع|حرب|جيش|الناتو|الاتحاد الأوروبي|أوكرانيا|روسيا|الصين|أمريكا|إيران|إسرائيل|فلسطين|مفاوضات|اتفاق|معاهدة|سياسة|جيوسياسي|حدود|هدنة/i
  ],
  zh: [
    /经济|通胀|通货膨胀|增长|就业|失业|预算|税|企业|公司|工业|银行|市场|股市|贸易|出口|进口|债务|赤字|利率|工资|投资|物价|关税|金融|芯片/i,
    /政府|总统|部长|选举|议会|国会|法律|投票|政党|外交|峰会|制裁|冲突|战争|军队|北约|欧盟|乌克兰|俄罗斯|中国|美国|伊朗|以色列|巴勒斯坦|谈判|协议|条约|改革|政治|地缘|边境|停火/i
  ]
};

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
    const languageLabel = ({fr:"Français",en:"English",es:"Español",de:"Deutsch – einfache Sprache",ar:"العربية",zh:"中文",it:"Italiano"})[feed.language] || feed.language;
    return { id, title, summary: cleanSummary || title, url, source: feed.source, category: feed.category, language: feed.language, languageLabel, publishedAt: date.toISOString() };
  }).filter(Boolean);
}
async function fetchFeed(feed) {
  const response = await fetch(feed.url, { headers: { "user-agent": "ECT-Performance-News/1.0 (+https://thomas320ct.github.io/ECT1/)" }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(feed.url + " returned " + response.status);
  return parseFeed(await response.text(), feed);
}
function relevance(article) {
  const patterns = TOPIC_TERMS[article.language] || [];
  const title = article.title || "";
  const summary = article.summary || "";
  let score = 0;
  for (const pattern of patterns) {
    if (pattern.test(title)) score += 3;
    if (pattern.test(summary)) score += 1;
  }
  return score;
}
const results = await Promise.allSettled(FEEDS.map(fetchFeed));
const articles = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
const fresh = articles.filter(a => new Date(a.publishedAt).getTime() >= cutoff);
const unique = [...new Map(fresh.map(a => [a.id, a])).values()];
const pick = (language, category = null, count = 1) => unique
  .filter(a => a.language === language && (!category || a.category === category) && relevance(a) >= 2)
  .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt) || relevance(b) - relevance(a))
  .slice(0, count);
let selected = [
  ...pick("fr", "Économie", 1),
  ...pick("fr", "Politique", 1),
  ...pick("fr", "International", 1),
  ...pick("en", null, 1),
  ...pick("es", null, 1),
  ...pick("de", null, 1),
  ...pick("it", null, 1),
  ...pick("ar", null, 1),
  ...pick("zh", null, 1),
];
selected = [...new Map(selected.map(a => [a.id, a])).values()]
  .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
if (!selected.length) throw new Error("No relevant economic or political articles were retrieved; refusing to overwrite the previous daily file.");
const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const output = { date, updatedAt: new Date().toISOString(), articles: selected, sources: [...new Set(selected.map(a => a.source))], feedErrors: results.filter(r => r.status === "rejected").length };
if (process.env.GITHUB_EVENT_NAME === "schedule") {
  try {
    const previous = JSON.parse(await readFile("news/daily.json", "utf8"));
    if (previous.date === date) {
      console.log("Daily news already refreshed for " + date + "; skipping duplicate scheduled run.");
      process.exit(0);
    }
  } catch {}
}
await mkdir("news", { recursive: true });
await writeFile("news/daily.json", JSON.stringify(output, null, 2) + "\n");
console.log("Published " + selected.length + " relevant economic and political articles for " + date + "; failed feeds: " + output.feedErrors);

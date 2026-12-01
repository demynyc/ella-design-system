// Article data store, Jessica's articles.
// Words: content/articles/<id>.json, one file per article, both languages in
// one file (dashboard: Articles). This module turns those files into the shape
// the rest of the site has always used:
//
//   getArticles(lang) → [{ id, category, categoryKey, tone, title, lede,
//                          readTime, published, updated, takeaways,
//                          references, body }]
//   getArticle(id, lang), window.ELLA_ARTICLES = { en: [...], es: [...] }
//
// `category` is the category's label in that language; `categoryKey` is the
// stable key from content/settings/categories.json.
//
// Body block kinds:
//   { kind: 'p',    text }
//   { kind: 'h2',   text }
//   { kind: 'pull', text }
//   { kind: 'ul',   items: [...] }
//   { kind: 'table', headers: [...], rows: [[...], ...] }
//
// In the dashboard a table is typed as "Column | Column" lines, so headers may
// arrive as a string and rows as strings; they are split on "|" here.
//
// An article written in only one language shows that language's text on both
// versions of the site, so every article has a page and a link in English and
// Spanish (nothing breaks while a translation is still being written).

const ELLA_ARTICLE_LANGS = ['en', 'es'];

function ellaSplitCells(row) {
  if (Array.isArray(row)) return row.map((c) => String(c == null ? '' : c));
  return String(row == null ? '' : row).split('|').map((c) => c.trim());
}

function ellaNormalizeBlock(b) {
  if (!b || typeof b !== 'object') return null;
  if (b.kind === 'ul') {
    const items = (Array.isArray(b.items) ? b.items : []).filter((it) => it != null && it !== '');
    return { kind: 'ul', items };
  }
  if (b.kind === 'table') {
    return { kind: 'table', headers: ellaSplitCells(b.headers), rows: (Array.isArray(b.rows) ? b.rows : []).map(ellaSplitCells) };
  }
  if (b.kind === 'p' || b.kind === 'h2' || b.kind === 'pull') return { kind: b.kind, text: b.text == null ? '' : String(b.text) };
  return null;
}

function ellaHasArticleText(half) {
  return !!(half && typeof half === 'object' && half.title);
}

function ellaBuildArticles() {
  const files = ellaContent('articles');
  const list = Array.isArray(files) ? files : [];
  const out = { en: [], es: [] };
  const seen = new Set();
  for (const f of list) {
    if (!f || !f.id || seen.has(f.id)) continue;
    seen.add(f.id);
    for (const lang of ELLA_ARTICLE_LANGS) {
      const other = lang === 'en' ? 'es' : 'en';
      // A half-translated article fills its empty fields from the other language.
      const half = ellaHasArticleText(f[lang]) ? ellaWords({ en: f[other], [lang]: f[lang] }, lang)
        : ellaHasArticleText(f[other]) ? f[other] : null;
      if (!half) continue;
      out[lang].push({
        id: f.id,
        category: ellaCategoryLabel(f.categoryKey, lang),
        categoryKey: f.categoryKey,
        tone: f.tone || 'rose',
        title: half.title,
        lede: half.lede || '',
        readTime: half.readTime || '',
        published: half.published || '',
        updated: half.updated || '',
        takeaways: (Array.isArray(half.takeaways) ? half.takeaways : []).filter(Boolean),
        references: (Array.isArray(half.references) ? half.references : []).filter((r) => r && (r.title || r.source)),
        body: (Array.isArray(half.body) ? half.body : []).map(ellaNormalizeBlock).filter(Boolean),
      });
    }
  }
  return out;
}

const ELLA_ARTICLES = ellaBuildArticles();

function getArticles(lang) {
  return ELLA_ARTICLES[lang] || ELLA_ARTICLES.en;
}

function getArticle(id, lang) {
  return getArticles(lang).find(a => a.id === id) || getArticles(lang)[0];
}

window.getArticles = getArticles;
window.getArticle = getArticle;
window.ELLA_ARTICLES = ELLA_ARTICLES;

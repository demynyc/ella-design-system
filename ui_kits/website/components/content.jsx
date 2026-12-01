// Site content, edited by Jessica in the dashboard (/admin).
//
// Every word, list and setting the dashboard can change lives as JSON under
// content/ at the repo root. The build bundles all of it into
// window.ELLA_CONTENT before any component runs (and `npm run content` writes
// it to content.js for the in-browser prototype), so components read content
// synchronously:
//
//   const c = ellaContent('pages.privacy', lang);   // the `en` or `es` half
//   const s = ellaContent('settings.site');         // the whole file
//   const list = ellaContent('articles');           // a folder: array, sorted by `order`
//
// Bilingual files keep both languages side by side: { "en": {...}, "es": {...} }.
// Text fields may use a tiny markup, rendered by <Rich>:
//   *words*       → <em>words</em>
//   **words**     → <strong>words</strong>
//   [label](url)  → <a href="url">label</a>
//   blank line    → new paragraph (only with <Rich block>)

function ellaContent(path, lang) {
  let v = window.ELLA_CONTENT || {};
  for (const k of String(path).split('.')) {
    if (v == null) break;
    v = v[k];
  }
  if (v == null) {
    if (typeof console !== 'undefined') console.warn('[ella] missing content: ' + path);
    return lang ? {} : undefined;
  }
  if (lang) return ellaWords(v, lang);
  return v;
}

// One language's half of a bilingual object, falling back to English field by
// field: an empty Spanish field (the dashboard saves untouched fields as "")
// shows the English text instead of a blank.
function ellaMergeLang(en, other) {
  if (other == null || other === '') return en;
  if (Array.isArray(other)) return other.length ? other : (en != null ? en : other);
  if (typeof other === 'object' && en && typeof en === 'object' && !Array.isArray(en)) {
    const out = { ...en };
    for (const k of Object.keys(other)) out[k] = ellaMergeLang(en[k], other[k]);
    return out;
  }
  return other;
}
function ellaWords(obj, lang) {
  if (!obj) return {};
  const en = obj.en || {};
  return lang === 'en' ? en : ellaMergeLang(en, obj[lang]) || {};
}

// Links typed in the dashboard: only web, email and phone links, in-page
// anchors and site-relative paths are allowed. Anything else (javascript:,
// a bare "calendar.app.google/x" that would resolve against the site) is
// fixed up or dropped.
function ellaSafeUrl(u) {
  const s = String(u == null ? '' : u).trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:)/i.test(s)) return s;
  if (/^(#|\/|\.\.?\/)/.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return '';            // other schemes: javascript:, data:, ...
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(s)) return 'https://' + s; // looks like a domain
  return s;
}

// Inline markup → React nodes. Unknown or unbalanced markers stay as text.
function ellaRichInline(text, keyBase) {
  const out = [];
  const s = String(text == null ? '' : text);
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g;
  let last = 0, m, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const key = (keyBase || 'r') + i++;
    if (m[1] != null) out.push(<strong key={key}>{m[1]}</strong>);
    else if (m[2] != null) out.push(<em key={key}>{m[2]}</em>);
    else if (!ellaSafeUrl(m[4])) out.push(m[3]);
    else {
      const href = ellaSafeUrl(m[4]);
      const external = /^https?:/i.test(href);
      out.push(<a key={key} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{m[3]}</a>);
    }
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out.length === 1 && typeof out[0] === 'string' ? out[0] : out;
}

// <Rich text="Where should I *start?*" />           → inline, no wrapper
// <Rich block text={'Para one\n\nPara two'} />        → <p> per paragraph
function Rich({ text, block, className }) {
  if (!block) return <>{ellaRichInline(text)}</>;
  const paras = String(text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return <>{paras.map((p, i) => <p key={i} className={className}>{ellaRichInline(p, 'p' + i + '-')}</p>)}</>;
}

// Plain text with the markup stripped (for aria-labels, <title>, alt text).
function ellaPlain(text) {
  return String(text == null ? '' : text)
    .replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, '$1');
}

window.ellaContent = ellaContent;
window.ellaWords = ellaWords;
window.ellaSafeUrl = ellaSafeUrl;
window.ellaRichInline = ellaRichInline;
window.ellaPlain = ellaPlain;
window.Rich = Rich;

// Article categories (content/settings/categories.json). Articles store a
// category key; screens show the label in the current language.
//   ellaCategories('es') → [{ key: 'menopause', label: 'Menopausia' }, ...]
//   ellaCategoryLabel('menopause', 'es') → 'Menopausia'
function ellaCategories(lang) {
  const list = (ellaContent('settings.categories') || {}).categories || [];
  return list.map((c) => ({ key: c.key, label: (lang !== 'en' && c[lang]) || c.en || c.key }));
}
function ellaCategoryLabel(key, lang) {
  const c = ellaCategories(lang).find((x) => x.key === key);
  return c ? c.label : key;
}
window.ellaCategories = ellaCategories;
window.ellaCategoryLabel = ellaCategoryLabel;

// Glossary, Spanish–English menopause terms plus phrases to use with an
// English-speaking doctor. Searchable in either language.

// Terms, groups and phrases: content/pages/glossary.json (dashboard: Pages → Glossary).
// Rows keep the old shape the header search reads:
//   [group index, es term, en term, es meaning, en meaning]
function ellaGlossaryRows() {
  const g = ellaContent('pages.glossary') || {};
  const rows = [];
  (g.groups || []).forEach((grp, gi) => (grp.terms || []).forEach((t) =>
    rows.push([gi, t.es || '', t.en || '', t.meaningEs || '', t.meaningEn || ''])));
  return rows;
}
const ELLA_GLOSSARY = ellaGlossaryRows();

window.ELLA_GLOSSARY = ELLA_GLOSSARY;

export function Glossary({ lang, setRoute }) {
  const isEs = lang === 'es';
  const G = ellaContent('pages.glossary') || {};
  const c = ellaContent('pages.glossary', lang);
  const phrases = G.phrases || [];
  // Arriving from the header search pre-fills the same word.
  const [q, setQ] = React.useState(() => { const v = window.__ellaGlossaryQuery || ''; window.__ellaGlossaryQuery = ''; return v; });

  const groups = (G.groups || []).map((g, i) => [i, (isEs ? g.es : g.en) || g.en || '']);

  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const term = norm(q.trim());
  const match = (row) => !term || norm(row.slice(1).join(' ')).includes(term);
  const total = ELLA_GLOSSARY.filter(match).length;

  return (
    <div data-screen-label="10 Glossary">
      <section className="ella-section-tight">
        <div className="ella-container">
          <div style={{ maxWidth: 760 }}>
            <div className="ella-eyebrow">{c.eyebrow}</div>
            <h1 className="ella-page-title"><Rich text={c.title} /></h1>
            <p className="ella-gloss-lede">
              <Rich text={c.lede} />
            </p>
            <input
              type="search"
              className="ella-gloss-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={c.searchPlaceholder}
              aria-label={c.searchLabel}
            />
          </div>

          {total === 0 && (
            <p className="ella-gloss-empty">{c.noResults}</p>
          )}

          {groups.map(([key, label]) => {
            const rows = ELLA_GLOSSARY.filter((r) => r[0] === key && match(r));
            if (!rows.length) return null;
            return (
              <div key={key} className="ella-gloss-group">
                <h2 className="ella-section-title">{label}</h2>
                <dl className="ella-gloss-list">
                  {rows.map((r, ri) => (
                    <div key={ri} className="ella-gloss-row">
                      <dt>
                        <span className="ella-gloss-es" lang="es">{r[1]}</span>
                        <span className="ella-gloss-en" lang="en">{r[2]}</span>
                      </dt>
                      <dd>{isEs ? r[3] : r[4]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}

          {!term && phrases.length > 0 && (
            <div className="ella-gloss-group">
              <h2 className="ella-section-title">{c.phrasesTitle}</h2>
              <ul className="ella-gloss-phrases">
                {phrases.map(({ es, en }, i) => (
                  <li key={i}>
                    <span lang="es">{es}</span>
                    <span lang="en">{en}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

window.Glossary = Glossary;

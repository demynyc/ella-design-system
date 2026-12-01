// NutritionHub, nutrition-focused landing. Pre-filters articles to Nutrition
// + Exercise and links out to supplements.
// Words: content/pages/nutrition.json (dashboard: Pages → Nutrition page);
// its `categories` list picks which article categories are shown.

export function NutritionHub({ lang, setRoute, setArticleId }) {
  const c = ellaContent('pages.nutrition', lang);
  const keys = (ellaContent('pages.nutrition') || {}).categories;
  const show = new Set(Array.isArray(keys) ? keys : []);
  const all = getArticles(lang);
  const nutrition = all.filter(a => show.has(a.categoryKey));

  function open(id) { setArticleId(id); setRoute('article'); window.scrollTo({ top: 0 }); }

  return (
    <div data-screen-label="04 Nutrition Hub">
      {/* Hero */}
      <section className="ella-section-tight">
        <div className="ella-container">
          <div className="ella-section-head" style={{ maxWidth: 820, margin: 0 }}>
            <div className="ella-eyebrow" style={{ color: 'var(--ella-sage-700)' }}>{c.eyebrow}</div>
            <h1 className="ella-h2-italic ella-page-title">
              <Rich text={c.title} />
            </h1>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--ella-clay-700)', marginTop: 16, maxWidth: '62ch' }}>
              <Rich text={c.intro} />
            </p>
          </div>
        </div>
      </section>

      {/* Article cards */}
      <section className="ella-section-tight">
        <div className="ella-container">
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 27, color: 'var(--ella-clay-900)', margin: 0 }}>
              {c.readingHeading}
            </h2>
          </div>
          <div className="ella-article-grid">
            {nutrition.map((a) => (
              <article key={a.id} className="ella-article-card" data-tone={a.tone}>
                <button type="button" className="ella-article-card-inner" onClick={() => open(a.id)}>
                  <div className="ella-article-card-cat">{a.category} · {a.readTime}</div>
                  <h3 className="ella-article-card-title">{a.title}</h3>
                  <p className="ella-article-card-lede"><Rich text={a.lede} /></p>
                  <span className="ella-article-card-cta">
                    {c.read} <IconArrow width="14" height="14" />
                  </span>
                </button>
              </article>
            ))}
          </div>

          <div style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="ella-btn ella-btn-primary" onClick={() => setRoute('supplements')}>
              {c.supplementsButton}
              <IconArrow width="18" height="18" />
            </button>
            <button type="button" className="ella-btn ella-btn-text" onClick={() => setRoute('resources')}>
              {c.resourcesButton}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

window.NutritionHub = NutritionHub;

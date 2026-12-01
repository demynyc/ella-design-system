// ArticlesHub, grid of all Ella articles, filterable by category.
// Words: content/pages/articles.json (dashboard: Pages → Articles page). The
// category buttons are its `filters` list, in order; labels come from
// content/settings/categories.json. The filter itself works on the category's
// label in the current language (that is what the homepage and menu pass in).

export function ArticlesHub({ lang, setRoute, setArticleId, initialCategory }) {
  const c = ellaContent('pages.articles', lang);
  const filterKeys = (ellaContent('pages.articles') || {}).filters;
  const articles = getArticles(lang);
  // Buttons in the order set in the dashboard; any other category (e.g. one
  // added later) follows, so its articles always get a button.
  const allKeys = ellaCategories(lang).map((x) => x.key);
  const listed = (Array.isArray(filterKeys) && filterKeys.length ? filterKeys : allKeys).filter((k) => allKeys.includes(k));
  const CATEGORY_ORDER = [...listed, ...allKeys.filter((k) => !listed.includes(k))]
    .map((k) => ellaCategoryLabel(k, lang));
  const present = new Set(articles.map(a => a.category));
  const categories = ['All', ...CATEGORY_ORDER];
  const allLabel = c.all;

  const [filter, setFilter] = React.useState(initialCategory || 'All');
  React.useEffect(() => { if (initialCategory) setFilter(initialCategory); }, [initialCategory]);

  const PER_PAGE = 9;
  const [page, setPage] = React.useState(1);
  React.useEffect(() => { setPage(1); }, [filter, lang]);

  const matching = filter === 'All' ? articles : articles.filter(a => a.category === filter);
  const pageCount = Math.max(1, Math.ceil(matching.length / PER_PAGE));
  const current = Math.min(page, pageCount);
  const shown = matching.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  function goPage(n) {
    setPage(n);
    const top = document.querySelector('[data-screen-label="04 Articles Hub"]');
    if (top) window.scrollTo({ top: top.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  }

  function open(id) {
    setArticleId(id);
    setRoute('article');
    window.scrollTo({ top: 0 });
  }

  return (
    <div data-screen-label="04 Articles Hub">
      <section className="ella-section-tight">
        <div className="ella-container">
          <div style={{ maxWidth: 820, marginBottom: 32 }}>
            <h1 className="ella-h2-italic ella-page-title" style={{ marginTop: 12 }}>
              {filter === 'All' ? c.title : filter}
            </h1>
          </div>

          {/* Filter chips */}
          <div className="ella-article-filters">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={'ella-article-filter' + (filter === c ? ' is-active' : '') + (c !== 'All' && !present.has(c) ? ' is-empty' : '')}
                onClick={() => setFilter(c)}
              >{c === 'All' ? allLabel : c}</button>
            ))}
          </div>

          {/* Article grid */}
          <div className="ella-article-grid">
            {shown.map((a) => (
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

          {matching.length > 0 ? (
            <nav className="ella-pager" aria-label={c.pagination}>
              <button
                type="button"
                className="ella-pager-arrow"
                onClick={() => goPage(current - 1)}
                disabled={current === 1}
                aria-label={c.previous}
              >
                <IconChevron width="15" height="15" style={{ transform: 'rotate(180deg)' }} />
              </button>

              <div className="ella-pager-nums">
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={'ella-pager-num' + (n === current ? ' is-active' : '')}
                    onClick={() => goPage(n)}
                    aria-current={n === current ? 'page' : undefined}
                  >{n}</button>
                ))}
              </div>

              <button
                type="button"
                className="ella-pager-arrow"
                onClick={() => goPage(current + 1)}
                disabled={current === pageCount}
                aria-label={c.next}
              >
                <IconChevron width="15" height="15" />
              </button>

              <span className="ella-pager-count">
                {String(c.pageCount || '').replace('{page}', current).replace('{total}', pageCount)}
              </span>
            </nav>
          ) : null}

          {shown.length === 0 ? (
            <div className="ella-empty-cat">
              <h2>{c.emptyTitle}</h2>
              <p>
                {String(c.emptyText || '').replace('{category}', filter.toLowerCase())}
              </p>
              <button type="button" className="ella-btn ella-btn-secondary" onClick={() => setFilter('All')}>
                {c.emptyButton}
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

window.ArticlesHub = ArticlesHub;

// Resources, curated external links organized by topic. Mirrors the
// "Click here for..." slots in Jessica's draft. Every link is an outside
// authority, Ella points, it doesn't republish.

// Words and links: content/pages/resources.json (dashboard: Pages → Resources).
export function Resources({ lang, setRoute }) {
  const c = ellaContent('pages.resources', lang);
  const groups = c.groups || [];

  return (
    <div data-screen-label="05 Resources">
      <section className="ella-section-tight">
        <div className="ella-container">
          <div style={{ maxWidth: 780 }}>
            <div className="ella-eyebrow">{c.eyebrow}</div>
            <h1 className="ella-h2-italic ella-page-title" style={{ marginTop: 12 }}>
              <Rich text={c.title} />
            </h1>
          </div>
          <a href={(window.ellaHref ? window.ellaHref(lang, 'glossary') : '#')} className="ella-gloss-callout" onClick={(e) => { e.preventDefault(); setRoute('glossary'); window.scrollTo({ top: 0 }); }}>
            <span>
              <strong>{c.glossaryTitle}</strong>
              {c.glossaryText}
            </span>
            <IconArrow width="16" height="16" />
          </a>
          <div className="ella-resource-grid" style={{ marginTop: 30 }}>
            {groups.map((g, gi) => (
              <div key={gi} className="ella-resource-col" data-tone={g.tone}>
                <h2 className="ella-resource-title">{g.title}</h2>
                <p className="ella-resource-note"><Rich text={g.note} /></p>
                <ul className="ella-resource-list">
                  {(g.links || []).map((l, li) => (
                    <li key={li}>
                      <a href={ellaSafeUrl(l.href)} target="_blank" rel="noopener noreferrer">
                        <span className="ella-resource-label">
                          {l.label}
                          <IconArrow width="14" height="14" style={{ transform: 'rotate(-45deg)' }} />
                        </span>
                        <span className="ella-resource-desc">{l.desc}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 44, padding: '22px 26px', background: 'var(--ella-cream-100)', borderRadius: 16, fontSize: 14.5, color: 'var(--ella-clay-700)', fontStyle: 'italic', lineHeight: 1.6, maxWidth: 760 }}>
            <Rich text={c.disclaimer} />
          </div>

          <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="ella-btn ella-btn-text" onClick={() => setRoute('articles')}>
              {c.libraryButton}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

window.Resources = Resources;

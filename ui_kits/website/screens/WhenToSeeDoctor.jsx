// When to see a doctor right away. Short, scannable, both languages.
// Words: content/pages/urgent.json (dashboard: Pages → When to see a doctor).

export function WhenToSeeDoctor({ lang, setRoute }) {
  const c = ellaContent('pages.urgent', lang);
  const now = c.emergencyItems || [];
  const soon = c.soonItems || [];

  return (
    <div data-screen-label="12 When to see a doctor">
      <section className="ella-section-tight">
        <div className="ella-container">
          <div style={{ maxWidth: 760 }}>
            <div className="ella-eyebrow">{c.eyebrow}</div>
            <h1 className="ella-page-title"><Rich text={c.title} /></h1>
            <p className="ella-sym-lede">
              <Rich text={c.intro} />
            </p>
          </div>

          <div className="ella-urgent-box is-now">
            <h2>{c.emergencyHeading}</h2>
            <ul>{now.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>
          </div>

          <div className="ella-urgent-box is-crisis">
            <h2>{c.crisisHeading}</h2>
            <p>
              <Rich text={c.crisisText} />
            </p>
            <a className="ella-btn ella-btn-primary" href={'tel:' + String(c.crisisPhone || '988').replace(/[^0-9+]/g, '')}>{c.crisisButton}</a>
          </div>

          <div className="ella-urgent-box is-soon">
            <h2>{c.soonHeading}</h2>
            <ul>{soon.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>
          </div>

          <p className="ella-urgent-foot">
            {c.footText ? c.footText + ' ' : ''}
            <a href={(window.ellaHref ? window.ellaHref(lang, 'budget') : '#')} onClick={(e) => { e.preventDefault(); setRoute('budget'); window.scrollTo({ top: 0 }); }}>
              {c.footLink}
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}

window.WhenToSeeDoctor = WhenToSeeDoctor;

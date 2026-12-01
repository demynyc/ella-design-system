// Privacy, short plain-language note. Reflects how the site actually works today:
// no accounts, no tracking, check-in answers stay in the browser.
// Words: content/pages/privacy.json (dashboard: Pages → Privacy).

export function Privacy({ lang, setRoute }) {
  const c = ellaContent('pages.privacy', lang);
  const email = (window.ELLA_LINKS && window.ELLA_LINKS.email) || 'info@ellabienestar.com';
  const sections = c.sections || [];

  return (
    <div data-screen-label="09 Privacy">
      <section className="ella-section-tight">
        <div className="ella-container">
          <div className="ella-privacy">
            <div className="ella-eyebrow">{c.eyebrow}</div>
            <h1 className="ella-page-title"><Rich text={c.title} /></h1>
            <div className="ella-privacy-list">
              {sections.map((s, i) => (
                <div key={i} className="ella-privacy-item">
                  <h2>{s.heading}</h2>
                  <p><Rich text={s.body} /></p>
                </div>
              ))}
            </div>
            <p className="ella-privacy-contact">
              {c.contactLabel + ' '}
              <a href={'mailto:' + email}>{email}</a>
            </p>
            {c.updated ? <p className="ella-privacy-updated">{c.updated}</p> : null}
          </div>
        </div>
      </section>
    </div>
  );
}

window.Privacy = Privacy;

// Care on a budget: how to get menopause care with little money or no insurance.
// Words: content/pages/budget.json (dashboard: Pages → Care on a budget).

export function CareOnBudget({ lang, setRoute }) {
  const c = ellaContent('pages.budget', lang);
  const sections = (c.sections || []).map((x) => ({
    h: x.heading, p: x.body,
    ask: x.askItems && x.askItems.length ? x.askItems : null,
    links: x.links && x.links.length ? x.links : null,
  }));

  return (
    <div data-screen-label="13 Care on a budget">
      <section className="ella-section-tight">
        <div className="ella-container">
          <div style={{ maxWidth: 760 }}>
            <div className="ella-eyebrow">{c.eyebrow}</div>
            <h1 className="ella-page-title"><Rich text={c.title} /></h1>
            <p className="ella-sym-lede">
              <Rich text={c.intro} />
            </p>
          </div>
          <div className="ella-budget-list">
            {sections.map((s, si) => (
              <div key={si} className="ella-budget-item">
                <h2>{s.h}</h2>
                <p><Rich text={s.p} /></p>
                {s.ask ? (
                  <div className="ella-budget-ask">
                    <span>{c.askLabel}</span>
                    <ul>{s.ask.map((a, i) => <li key={i}><Rich text={a} /></li>)}</ul>
                  </div>
                ) : null}
                {s.links ? (
                  <div className="ella-budget-links">
                    {s.links.map((l, i) => (
                      <a key={i} href={ellaSafeUrl(l.href)} target="_blank" rel="noopener noreferrer">
                        {l.label} <IconArrow width="13" height="13" style={{ transform: 'rotate(-45deg)' }} />
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <p className="ella-urgent-foot">
            <Rich text={c.footnote} />
          </p>
        </div>
      </section>
    </div>
  );
}

window.CareOnBudget = CareOnBudget;

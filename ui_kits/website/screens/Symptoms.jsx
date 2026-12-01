// Symptoms: hub (list) when no symptomId, detail page otherwise.
// Words: content/pages/symptoms.json (dashboard: Pages → Symptoms) and
// content/symptoms/<id>.json (dashboard: Symptoms).

export function Symptoms({ lang, setRoute, symptomId, openSymptom, openArticle }) {
  const c = ellaContent('pages.symptoms', lang);
  const list = getSymptoms(lang);
  const s = symptomId ? list.find((x) => x.id === symptomId) : null;
  const articles = typeof getArticles === 'function' ? getArticles(lang) : [];

  if (!s) {
    return (
      <div data-screen-label="11 Symptoms">
        <section className="ella-section-tight">
          <div className="ella-container">
            <div style={{ maxWidth: 720 }}>
              <div className="ella-eyebrow">{c.eyebrow}</div>
              <h1 className="ella-page-title"><Rich text={c.title} /></h1>
              <p className="ella-sym-lede">
                <Rich text={c.intro} />
              </p>
            </div>
            <div className="ella-sym-grid">
              {list.map((x) => (
                <button key={x.id} type="button" className="ella-sym-card" data-tone={x.tone} onClick={() => openSymptom(x.id)}>
                  <span className="ella-sym-card-name">{x.name}</span>
                  <span className="ella-sym-card-short">{x.short}</span>
                  <span className="ella-sym-card-cta">{c.cardButton} <IconArrow width="14" height="14" /></span>
                </button>
              ))}
            </div>
            <a href={(window.ellaHref ? window.ellaHref(lang, 'urgent') : '#')} className="ella-urgent-strip" onClick={(e) => { e.preventDefault(); setRoute('urgent'); window.scrollTo({ top: 0 }); }}>
              <IconHeart width="18" height="18" />
              <span>{c.urgentStrip}</span>
              <IconArrow width="15" height="15" />
            </a>
          </div>
        </section>
      </div>
    );
  }

  const related = articles.find((a) => a.id === s.article);
  const block = (title, items) => items && items.length ? (
    <div className="ella-sym-block">
      <h3>{title}</h3>
      <ul>{items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>
    </div>
  ) : null;

  return (
    <div data-screen-label="11 Symptom">
      <section className="ella-section-tight">
        <div className="ella-container">
          <div className="ella-sym-detail">
            <a href={(window.ellaHref ? window.ellaHref(lang, 'symptoms') : '#')} className="ella-article-back" onClick={(e) => { e.preventDefault(); openSymptom(null); }}>
              <IconChevron width="16" height="16" style={{ transform: 'rotate(180deg)' }} />
              {c.backLink}
            </a>
            <div className="ella-eyebrow" style={{ marginTop: 14 }}>{c.detailEyebrow}</div>
            <h1 className="ella-page-title">{s.name}</h1>

            <div className="ella-sym-why">
              <h2>{c.whyHeading}</h2>
              <p><Rich text={s.why} /></p>
            </div>

            <h2 className="ella-sym-sub">{c.helpsHeading}</h2>
            <div className="ella-sym-blocks">
              {block(c.habitsHeading, s.habits)}
              {block(c.naturalHeading, s.natural)}
              {block(c.treatmentHeading, s.treatment)}
            </div>

            {s.doctor.length ? <div className="ella-sym-doctor">
              <h2>{c.doctorHeading}</h2>
              <ul>{s.doctor.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>
              <a href={(window.ellaHref ? window.ellaHref(lang, 'urgent') : '#')} onClick={(e) => { e.preventDefault(); setRoute('urgent'); window.scrollTo({ top: 0 }); }}>
                {c.urgentLink}
              </a>
            </div> : null}

            <div className="ella-sym-next">
              {related ? (
                <button type="button" className="ella-btn ella-btn-primary" onClick={() => openArticle(related.id)}>
                  {c.readPrefix ? c.readPrefix + ' ' : ''}{related.title.replace(/\.$/, '')}
                  <IconArrow width="17" height="17" />
                </button>
              ) : null}
              {s.supp ? (
                <button type="button" className="ella-btn ella-btn-secondary" onClick={() => { setRoute('supplements'); window.scrollTo({ top: 0 }); }}>
                  {c.supplementsButton}
                </button>
              ) : null}
              <button type="button" className="ella-btn ella-btn-text" onClick={() => { setRoute('glossary'); window.scrollTo({ top: 0 }); }}>
                {c.glossaryButton}
              </button>
            </div>

            {s.sources.length ? <section className="ella-refs">
              <h2 className="ella-refs-hd">{c.sourcesHeading}</h2>
              <ol>
                {s.sources.map((r, i) => (
                  <li key={i}>
                    <span className="ella-ref-src">{r.source}</span>{' '}
                    <a href={ellaSafeUrl(r.href)} target="_blank" rel="noopener noreferrer">{r.title}</a>
                  </li>
                ))}
              </ol>
            </section> : null}

            <aside className="ella-disclaimer" style={{ marginTop: 24 }}>
              <p>
                <Rich text={c.disclaimer} />
              </p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

window.Symptoms = Symptoms;

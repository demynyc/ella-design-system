// Supplements hub, list of supplements Ella discusses. Click any card to
// expand the full "why", dosing notes, and the research backing it up.

// Words and the list of supplements: content/pages/supplements.json
// (dashboard: Pages → Supplements). The list is read outside the component so
// other pages can count it and search it.
function buildSupplementItems(isEs) {
  const lang = isEs ? 'es' : 'en';
  const items = (ellaContent('pages.supplements') || {}).items || [];
  return items.map((x) => {
    const w = ellaWords(x, lang);
    return {
      name: w.name,
      food: w.food,
      form: w.form,
      caution: w.caution,
      group: x.group,
      tag: w.tag,
      desc: w.desc,
      tone: x.tone || 'rose',
      why: Array.isArray(w.why) ? w.why : [],
      dose: w.dose,
      research: w.research,
      source: x.source && x.source.link ? { label: x.source.label || x.source.link, href: x.source.link } : null,
    };
  });
}
window.getSupplementCount = () => buildSupplementItems(false).length;
window.getSupplementItems = (isEs) => buildSupplementItems(isEs);

export function SupplementsHub({ lang, setRoute }) {
  const isEs = lang === 'es';
  const c = ellaContent('pages.supplements', lang);
  const L = c.labels || {};
  const [open, setOpen] = React.useState(null); // index of open supplement

  const items = buildSupplementItems(isEs);

  const GROUPS = ((ellaContent('pages.supplements') || {}).groups || []).map((g) => ({
    key: g.key, tone: g.tone || 'rose', title: ellaWords(g, lang).title,
  }));
  const PRINCIPLES = (c.principles || []).map((t) => ({ t }));
  const FAQS = (c.faqs || []).map((f) => ({ q: f.question, a: f.answer }));

  const toneBg = (tone) => tone === 'rose' ? 'var(--card-rose)' : tone === 'plum' ? 'var(--card-plum)' : 'var(--card-sage)';
  const toneFg = (tone) => tone === 'rose' ? 'var(--ella-rose)' : tone === 'plum' ? 'var(--ella-plum-500)' : 'var(--ella-sage-500)';
  const tagFg  = (tone) => tone === 'rose' ? 'var(--ella-terracotta)' : tone === 'plum' ? 'var(--ella-plum-700)' : 'var(--ella-sage-700)';

  const s = open != null ? items[open] : null;

  return (
    <div data-screen-label="06 Supplements">
      <section className="ella-section-tight ella-supp-page">
        <div className="ella-container">
          <div className="ella-section-head ella-supp-intro">
            <div className="ella-eyebrow">{c.eyebrow}</div>
            <h2><Rich text={c.title} /></h2>
            <p className="ella-supp-lede">
              <Rich text={c.lede} />
            </p>
          </div>

          <ol className="ella-supp-principles">
            {PRINCIPLES.map((p, i) => (
              <li key={i}>{p.t}</li>
            ))}
          </ol>

          <div className="ella-supp-sections">
            {GROUPS.map((g) => (
              <div key={g.key} className="ella-supp-section" data-tone={g.tone}>
                <div className="ella-supp-section-head">
                  <h2>{g.title}</h2>
                </div>
                <div className="ella-supp-cards">
                  {items.map((sup, idx) => sup.group === g.key ? (
                    <button
                      key={idx}
                      type="button"
                      className="ella-supp-card"
                      data-tone={sup.tone}
                      onClick={() => setOpen(idx)}
                      aria-haspopup="dialog"
                    >
                      <span className="ella-supp-card-top">
                        <span className="ella-supp-card-name">{sup.name}</span>
                        <IconArrow width="16" height="16" className="ella-supp-card-arrow" aria-hidden="true" />
                      </span>
                      <span className="ella-supp-card-desc">{sup.desc}</span>
                    </button>
                  ) : null)}
                </div>
              </div>
            ))}
          </div>

          <div className="ella-supp-faq">
            <h2 className="ella-section-title"><Rich text={c.faqTitle} /></h2>
            <div className="ella-supp-faq-list">
              {FAQS.map((f, i) => (
                <details key={i}>
                  <summary>{f.q}<IconDown width="16" height="16" /></summary>
                  <p><Rich text={f.a} /></p>
                </details>
              ))}
            </div>
          </div>

          <div className="ella-supp-disc">
            <Rich text={c.disclaimer} />
          </div>
        </div>
      </section>

      {/* ---------- Detail modal ---------- */}
      {s && (
        <div className="ella-supp-modal-overlay" onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label={s.name}>
          <div className="ella-supp-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="ella-supp-modal-close" aria-label={L.close} onClick={() => setOpen(null)}>×</button>
            <div className="ella-supp-modal-head">
              <div style={{
                width: 52, height: 52, borderRadius: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: toneBg(s.tone), color: toneFg(s.tone), flex: '0 0 52px',
              }}>
                <IconDroplet width="26" height="26" />
              </div>
              <div>
                <span className="ella-supp-tag" style={{ background: toneBg(s.tone), color: tagFg(s.tone) }}>{s.tag}</span>
                <h3>{s.name}</h3>
              </div>
            </div>

            <div className="ella-supp-modal-body">
            <div className="ella-supp-modal-col">
            <h4 className="ella-supp-modal-sub">{L.why}</h4>
            <ul className="ella-supp-why">
              {s.why.map((w, i) => <li key={i}><Rich text={w} /></li>)}
            </ul>

            <div className="ella-supp-facts">
              <div className="ella-supp-fact">
                <span className="ella-supp-fact-lbl">{L.food}</span>
                <p><Rich text={s.food} /></p>
              </div>
              <div className="ella-supp-fact">
                <span className="ella-supp-fact-lbl">{L.form}</span>
                <p><Rich text={s.form} /></p>
              </div>
            </div>

            </div>

            <div className="ella-supp-modal-col">
            <div className="ella-supp-dose">
              <span className="ella-supp-dose-lbl">{L.dose}</span>
              <p><Rich text={s.dose} /></p>
            </div>

            <div className="ella-supp-caution">
              <span className="ella-supp-fact-lbl">{L.caution}</span>
              <p><Rich text={s.caution} /></p>
            </div>

            <div className="ella-supp-evidence">
              <span className="ella-supp-fact-lbl">{L.evidence}</span>
              <p><Rich text={s.research} /></p>
              {s.source && (
                <a className="ella-supp-source" href={ellaSafeUrl(s.source.href)} target="_blank" rel="noopener noreferrer">
                  {s.source.label}
                  <IconArrow width="15" height="15" style={{ transform: 'rotate(-45deg)' }} />
                </a>
              )}
            </div>

            </div>
            </div>

            <div className="ella-supp-modal-disc">
              <Rich text={c.modalDisclaimer} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

window.SupplementsHub = SupplementsHub;

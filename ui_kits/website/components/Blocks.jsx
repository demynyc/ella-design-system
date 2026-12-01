// Page sections ("blocks") that Jessica can add, remove, reorder and edit in
// the dashboard (Pages → Homepage). Content: content/pages/home.json.
//
// A block is { type, hidden, ...settings, en: {...words}, es: {...words} }.
// Settings that don't depend on language (photo, background, where a button
// goes) sit on the block itself; words sit in the `en` / `es` halves.
//
//   <EllaBlocks blocks={sections} lang={lang} setRoute={setRoute}
//               openSymptom={openSymptom} goToCategory={goToCategory} />
//
// Built-in types reproduce the original homepage exactly (hero, topics,
// checkin, consultation). Generic types (text, imageText, quotes, cta, faq,
// photo) can be added anywhere. Unknown types are skipped.
//
// "Where does this button go?" values (`target`):
//   'home' | 'articles' | 'symptoms' | 'quiz' | ...   a page of the site
//   'category:<key>'                                  the articles page, filtered
//   'book'                                            the booking section (or the booking link)
//   'link'                                            the block's `link` field (another website)

const ELLA_DEFAULT_HERO_PHOTO = 'assets/photos/hands-flower.jpg';

function ellaBlockWords(block, lang) {
  return (block && (block[lang] || block.en)) || {};
}

// An uploaded image wins over a picked site photo. Paths are relative to the
// site root (pages carry a <base>), so a leading slash is dropped.
function ellaBlockImage(block) {
  const src = (block && (block.image || block.photo)) || '';
  return String(src).replace(/^\/+/, '');
}

function ellaBlockBg(block) {
  const bg = block && block.background;
  return bg && bg !== 'default' ? ' ella-blk-bg-' + bg : '';
}

function ellaBlockGo(target, ctx, link) {
  const { lang, setRoute, openSymptom, goToCategory } = ctx;
  if (!target) return;
  if (target === 'link') {
    if (link) window.open(link, '_blank', 'noopener');
    return;
  }
  if (target === 'book') {
    const el = document.getElementById('book');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else if (window.ELLA_LINKS && window.ELLA_LINKS.booking) window.open(window.ELLA_LINKS.booking, '_blank', 'noopener');
    return;
  }
  if (target.indexOf('category:') === 0) {
    const label = ellaCategoryLabel(target.slice(9), lang);
    if (goToCategory) goToCategory('articles', label);
    else setRoute('articles');
    window.scrollTo({ top: 0 });
    return;
  }
  if (target === 'symptoms' && openSymptom) { openSymptom(null); return; }
  setRoute(target);
  window.scrollTo({ top: 0 });
}

function ellaBlockHref(target, ctx, link) {
  const { lang } = ctx;
  if (target === 'link') return link || '#';
  if (target === 'book') return '#book';
  const route = !target ? 'home' : target.indexOf('category:') === 0 ? 'articles' : target;
  return window.ellaHref ? window.ellaHref(lang, route) : '#';
}

// A real link (so it works without JavaScript and "open in new tab" works),
// handled in-page on click.
function EllaBlockButton({ target, link, label, ctx, className }) {
  if (!label) return null;
  const external = target === 'link';
  return (
    <a
      className={className || 'ella-btn ella-btn-primary'}
      href={ellaBlockHref(target, ctx, link)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={(e) => {
        if (external) return;
        e.preventDefault();
        ellaBlockGo(target, ctx, link);
      }}
    >
      {label}
      {!external ? <IconArrow width="18" height="18" /> : null}
    </a>
  );
}

// ============== Built-in: HERO ==============
// Full-bleed photo, large serif headline, one line of copy, two pill buttons,
// and the five-step path on the right. Everything rises in on load, staggered.
function EllaHeroBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const lines = Array.isArray(w.headline) ? w.headline : [w.headline].filter(Boolean);
  const steps = Array.isArray(block.steps) ? block.steps : [];
  const photo = ellaBlockImage(block);
  const photoStyle = photo && photo !== ELLA_DEFAULT_HERO_PHOTO ? { backgroundImage: 'url("' + photo + '")' } : undefined;
  return (
    <section className="ella-hero ella-hero-v3" data-screen-label="hero">
      <div className="ella-hero-v3-bg" aria-hidden="true"><div className="ella-hero-v3-photo" style={photoStyle} /></div>
      <div className="ella-container ella-hero-v3-inner">
        <div className="ella-hero-v3-copy">
          <h1>
            {lines.map((line, i) => (
              <span key={i} className={'ella-rise ella-rise-' + Math.min(i + 1, 3)}><Rich text={line} /></span>
            ))}
          </h1>
          {w.subtitle ? <p className="ella-rise ella-rise-4"><Rich text={w.subtitle} /></p> : null}
          <div className="ella-hero-v3-ctas ella-rise ella-rise-5">
            {w.primaryButton ? (
              <button type="button" className="ella-hero-btn is-solid" onClick={() => ellaBlockGo(block.primaryTarget, ctx, block.primaryLink)}>
                {w.primaryButton}
              </button>
            ) : null}
            {w.secondaryButton ? (
              <button type="button" className="ella-hero-btn is-ghost" onClick={() => ellaBlockGo(block.secondaryTarget, ctx, block.secondaryLink)}>
                {w.secondaryButton}
              </button>
            ) : null}
          </div>
        </div>

        {steps.length ? (
          <ol className="ella-hero-path" aria-label={w.stepsLabel}>
            {steps.map((st, i) => {
              const label = ellaBlockWords(st, ctx.lang).label;
              return (
                <li key={label + i} style={{ '--i': i }}>
                  <button type="button" onClick={() => ellaBlockGo(st.target, ctx, st.link)}>
                    <span className="ella-hero-path-label">{label}</span>
                    <span className={'ella-hero-path-node' + (i === 0 ? ' is-first' : '')} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>
    </section>
  );
}

// ============== Built-in: EXPLORE BY TOPIC ==============
function EllaTopicsBlock({ block, ctx }) {
  const { lang } = ctx;
  const w = ellaBlockWords(block, lang);
  const articles = typeof getArticles === 'function' ? getArticles(lang) : [];
  const countIn = (key) => {
    const label = ellaCategoryLabel(key, lang);
    return articles.filter((a) => a.categoryKey === key || a.category === label).length;
  };
  const cards = (Array.isArray(block.cards) ? block.cards : []).map((c) => {
    const target = c.target || '';
    let count = null;
    if (target.indexOf('category:') === 0) count = countIn(target.slice(9));
    else if (target === 'supplements') count = -1;
    return { label: ellaBlockWords(c, lang).label || '', tone: c.tone || 'rose', icon: c.icon || 'leaf', target, link: c.link, count };
  });
  const countText = (n) => {
    if (n === -1) {
      const s = typeof window.getSupplementCount === 'function' ? window.getSupplementCount() : 0;
      return s + ' ' + w.supplements;
    }
    if (n === 0) return w.comingSoon;
    return n + ' ' + (n === 1 ? w.article : w.articles);
  };

  return (
    <section className={'ella-section ella-bg-cream' + ellaBlockBg(block)} data-screen-label="topics">
      <div className="ella-container">
        <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 28px' }}>
          <div className="ella-eyebrow">{w.eyebrow}</div>
          <h2 className="ella-h2-italic ella-section-title" style={{ marginTop: 8 }}>
            <Rich text={w.title} />
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--ella-clay-700)', marginTop: 12 }}>
            <Rich text={w.intro} />
          </p>
        </div>

        <div className="ella-topics">
          {cards.map((tp) => (
            <button
              key={tp.label}
              type="button"
              className={'ella-topic' + (tp.count === 0 ? ' is-soon' : '')}
              data-tone={tp.tone}
              onClick={() => ellaBlockGo(tp.target, ctx, tp.link)}
            >
              <span className="ella-topic-icon"><Icons name={tp.icon} width="19" height="19" /></span>
              <span className="ella-topic-body">
                <span className="ella-topic-label">{tp.label}</span>
                {tp.count !== null ? <span className="ella-topic-count">{countText(tp.count)}</span> : null}
              </span>
              <IconArrow width="15" height="15" className="ella-topic-arrow" />
            </button>
          ))}
        </div>

        {block.showSymptoms !== false ? (
          <div className="ella-hero-syms ella-topics-syms">
            <span className="ella-topics-syms-head">
              <strong>{w.symptomsHeading}</strong>
              <em>{w.symptomsText}</em>
            </span>
            <div>
              {(typeof getSymptoms === 'function' ? getSymptoms(lang) : []).map((x) => (
                <button key={x.id} type="button" className="ella-hero-sym" onClick={() => ctx.openSymptom && ctx.openSymptom(x.id)}>
                  {x.name.split(/ (&|y) /)[0]}
                </button>
              ))}
              <button type="button" className="ella-hero-sym is-more" onClick={() => ctx.openSymptom && ctx.openSymptom(null)}>
                {w.seeAll} →
              </button>
            </div>
          </div>
        ) : null}
        {w.browseButton ? (
          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <button type="button" className="ella-btn ella-btn-secondary" onClick={() => ellaBlockGo(block.browseTarget || 'articles', ctx, block.browseLink)}>
              {w.browseButton}
              <IconArrow width="17" height="17" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

// ============== Built-in: CHECK-IN BANNER ==============
function EllaCheckinBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const steps = Array.isArray(w.steps) ? w.steps : [];
  return (
    <section className={'ella-section-tight' + ellaBlockBg(block)} data-screen-label="checkin">
      <div className="ella-container">
        <div className="ella-checkin">
          <div className="ella-checkin-body">
            <div className="ella-eyebrow">{w.eyebrow}</div>
            <h2 className="ella-h2-italic">
              <Rich text={w.title} />
            </h2>
            <p>
              <Rich text={w.text} />
            </p>
            {w.button ? (
              <button type="button" className="ella-btn ella-btn-primary" onClick={() => ellaBlockGo(block.buttonTarget || 'quiz', ctx, block.buttonLink)}>
                {w.button}
                <IconArrow width="18" height="18" />
              </button>
            ) : null}
          </div>
          {steps.length ? (
            <ol className="ella-checkin-steps" aria-label={w.stepsLabel}>
              {steps.map((s, i) => (
                <li key={i}><span>{String(i + 1).padStart(2, '0')}</span>{s}</li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ============== Built-in: CONSULTATION ==============
// Keeps id="book": the hero's "Book a consultation" step scrolls here.
function EllaConsultationBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const booking = (window.ELLA_LINKS && window.ELLA_LINKS.booking) || '#';
  return (
    <section className="ella-section" data-screen-label="consultation" id="book">
      <div className="ella-container">
        <div className="ella-consult ella-consult-solo">
          <div className="ella-consult-body">
            <h2 className="ella-h2-italic">
              <Rich text={w.title} />
            </h2>
            <p>
              <Rich text={w.text} />
            </p>
            <div className="ella-consult-actions">
              <a className="ella-btn ella-btn-primary" href={booking} target="_blank" rel="noopener noreferrer">
                {w.button}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============== Generic: TEXT ==============
function EllaTextBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const align = block.align === 'center' ? ' is-center' : '';
  return (
    <section className={'ella-section ella-blk ella-blk-text' + align + ellaBlockBg(block)}>
      <div className="ella-container">
        <div className="ella-blk-narrow">
          {w.eyebrow ? <div className="ella-eyebrow">{w.eyebrow}</div> : null}
          {w.title ? <h2 className="ella-h2-italic ella-blk-title"><Rich text={w.title} /></h2> : null}
          {w.body ? <div className="ella-blk-body"><Rich block text={w.body} /></div> : null}
          {w.button ? (
            <div className="ella-blk-actions">
              <EllaBlockButton target={block.buttonTarget} link={block.buttonLink} label={w.button} ctx={ctx} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ============== Generic: IMAGE + TEXT ==============
function EllaImageTextBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const src = ellaBlockImage(block);
  const side = block.side === 'right' ? ' is-image-right' : '';
  return (
    <section className={'ella-section ella-blk ella-blk-imagetext' + side + ellaBlockBg(block)}>
      <div className="ella-container">
        <div className="ella-blk-split">
          <div className="ella-blk-split-media">
            {src ? <img src={src} alt={w.imageAlt || ''} loading="lazy" /> : <div className="ella-blk-img-empty" aria-hidden="true" />}
          </div>
          <div className="ella-blk-split-copy">
            {w.eyebrow ? <div className="ella-eyebrow">{w.eyebrow}</div> : null}
            {w.title ? <h2 className="ella-h2-italic ella-blk-title"><Rich text={w.title} /></h2> : null}
            {w.body ? <div className="ella-blk-body"><Rich block text={w.body} /></div> : null}
            {w.button ? (
              <div className="ella-blk-actions">
                <EllaBlockButton target={block.buttonTarget} link={block.buttonLink} label={w.button} ctx={ctx} />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============== Generic: QUOTES / TESTIMONIALS ==============
function EllaQuotesBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const quotes = (Array.isArray(w.quotes) ? w.quotes : []).filter((q) => q && q.quote);
  if (!quotes.length && !w.title) return null;
  return (
    <section className={'ella-section ella-blk ella-blk-quotes' + ellaBlockBg(block)}>
      <div className="ella-container">
        {w.eyebrow || w.title ? (
          <div className="ella-blk-head">
            {w.eyebrow ? <div className="ella-eyebrow">{w.eyebrow}</div> : null}
            {w.title ? <h2 className="ella-h2-italic ella-blk-title"><Rich text={w.title} /></h2> : null}
          </div>
        ) : null}
        <div className={'ella-blk-quote-grid' + (quotes.length === 1 ? ' is-single' : '')}>
          {quotes.map((q, i) => (
            <figure key={i} className="ella-blk-quote">
              <IconQuote width="26" height="26" className="ella-blk-quote-mark" aria-hidden="true" />
              <blockquote><Rich text={q.quote} /></blockquote>
              {q.name || q.detail ? (
                <figcaption>
                  {q.name ? <strong>{q.name}</strong> : null}
                  {q.detail ? <span>{q.detail}</span> : null}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============== Generic: CALL-TO-ACTION BANNER ==============
function EllaCtaBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  return (
    <section className={'ella-section-tight ella-blk ella-blk-cta' + ellaBlockBg(block)}>
      <div className="ella-container">
        <div className="ella-blk-cta-band">
          <div className="ella-blk-cta-copy">
            {w.eyebrow ? <div className="ella-eyebrow">{w.eyebrow}</div> : null}
            {w.title ? <h2 className="ella-h2-italic ella-blk-title"><Rich text={w.title} /></h2> : null}
            {w.text ? <p><Rich text={w.text} /></p> : null}
          </div>
          {w.button ? (
            <div className="ella-blk-cta-action">
              <EllaBlockButton target={block.buttonTarget} link={block.buttonLink} label={w.button} ctx={ctx} className="ella-btn ella-blk-cta-btn" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ============== Generic: QUESTIONS & ANSWERS ==============
function EllaFaqBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const items = (Array.isArray(w.items) ? w.items : []).filter((x) => x && x.question);
  return (
    <section className={'ella-section ella-blk ella-blk-faq' + ellaBlockBg(block)}>
      <div className="ella-container">
        <div className="ella-blk-narrow">
          {w.eyebrow ? <div className="ella-eyebrow">{w.eyebrow}</div> : null}
          {w.title ? <h2 className="ella-h2-italic ella-blk-title"><Rich text={w.title} /></h2> : null}
          {w.intro ? <div className="ella-blk-body"><Rich block text={w.intro} /></div> : null}
          <div className="ella-blk-faq-list">
            {items.map((it, i) => (
              <details key={i} className="ella-blk-faq-item">
                <summary>
                  <span>{it.question}</span>
                  <IconDown width="20" height="20" className="ella-blk-faq-icon" aria-hidden="true" />
                </summary>
                <div className="ella-blk-faq-answer"><Rich block text={it.answer} /></div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============== Generic: PHOTO ==============
function EllaPhotoBlock({ block, ctx }) {
  const w = ellaBlockWords(block, ctx.lang);
  const src = ellaBlockImage(block);
  if (!src) return null;
  const wide = block.size === 'full' ? ' is-full' : '';
  return (
    <section className={'ella-section-tight ella-blk ella-blk-photo' + wide + ellaBlockBg(block)}>
      <div className={block.size === 'full' ? '' : 'ella-container'}>
        <figure className="ella-blk-photo-fig">
          <img src={src} alt={w.alt || ''} loading="lazy" />
          {w.caption ? <figcaption><Rich text={w.caption} /></figcaption> : null}
        </figure>
      </div>
    </section>
  );
}

const ELLA_BLOCK_TYPES = {
  hero: EllaHeroBlock,
  topics: EllaTopicsBlock,
  checkin: EllaCheckinBlock,
  consultation: EllaConsultationBlock,
  text: EllaTextBlock,
  imageText: EllaImageTextBlock,
  quotes: EllaQuotesBlock,
  cta: EllaCtaBlock,
  faq: EllaFaqBlock,
  photo: EllaPhotoBlock,
};

export function EllaBlocks({ blocks, lang, setRoute, openSymptom, goToCategory, setArticleId }) {
  const ctx = { lang, setRoute, openSymptom, goToCategory, setArticleId };
  const list = Array.isArray(blocks) ? blocks : [];
  return (
    <>
      {list.map((block, i) => {
        if (!block || block.hidden) return null;
        const Cmp = ELLA_BLOCK_TYPES[block.type];
        if (!Cmp) return null;
        return <Cmp key={block.type + i} block={block} ctx={ctx} />;
      })}
    </>
  );
}

window.EllaBlocks = EllaBlocks;
window.ELLA_BLOCK_TYPES = ELLA_BLOCK_TYPES;

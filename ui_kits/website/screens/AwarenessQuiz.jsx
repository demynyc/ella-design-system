// Awareness Quiz, a gentle 5-question check-in. No score, no diagnosis.
// Answers (stage, symptoms, impact, goals, doctor history) feed a
// recommendation engine that points each woman to the right reading.
//
// Words, answer choices and result cards: content/pages/quiz.json
// (dashboard: Pages → Personal check-in). The rules that pick the cards stay
// here; each answer choice names the result card it leads to.

// Icons a result card can show (the dashboard offers these names).
const QUIZ_ICONS = {
  sparkle: () => <IconSparkle width="26" height="26" />,
  heart: () => <IconHeart width="26" height="26" />,
  moon: () => <IconMoon width="26" height="26" />,
  brain: () => <IconBrain width="26" height="26" />,
  download: () => <IconDownload width="26" height="26" />,
  dumbbell: () => <IconDumbbell width="26" height="26" />,
  leaf: () => <IconLeaf width="26" height="26" />,
  droplet: () => <IconDroplet width="26" height="26" />,
  arrow: () => <IconArrow width="26" height="26" />,
  users: () => <IconUsers width="26" height="26" />,
  apple: () => <IconApple width="26" height="26" />,
  sun: () => <IconSun width="26" height="26" />,
  calendar: () => <IconCalendar width="26" height="26" />,
  mail: () => <IconMail width="26" height="26" />,
  bookmark: () => <IconBookmark width="26" height="26" />,
  check: () => <IconCheck width="26" height="26" />,
};

// The five questions always come in this order; the rules below depend on them.
const QUIZ_ORDER = [
  { id: 'stage', kind: 'single' },
  { id: 'symptoms', kind: 'multi' },
  { id: 'impact', kind: 'single' },
  { id: 'goals', kind: 'multi' },
  { id: 'care', kind: 'single' },
];

export function AwarenessQuiz({ lang, setRoute, openArticle }) {
  const C = ellaContent('pages.quiz') || {};
  const c = ellaContent('pages.quiz', lang);
  const [step, setStep] = React.useState(0);
  const [answers, setAnswers] = React.useState({});
  const fill = (s, vars) => { s = s || ''; for (const k in vars) s = s.replace('{' + k + '}', vars[k]); return s; };
  const pick = (x) => ellaWords(x, lang);

  // ---- Question set. The engine matches on stable answer KEYS regardless of
  // language; an answer added in the dashboard gets a key from its position. ----
  const qContent = C.questions || {};
  const questions = QUIZ_ORDER.map(({ id, kind }) => {
    const qc = qContent[id] || {};
    const words = pick(qc);
    return {
      id, kind,
      text: words.text,
      help: words.help || undefined,
      opts: (qc.options || []).map((o, i, all) => ({
        // A missing or repeated key (e.g. a duplicated answer) falls back to its position.
        key: (o.key && all.findIndex((x) => x.key === o.key) === i) ? o.key : (id + '-' + i),
        label: pick(o).label,
        recap: pick(o).recap,
        card: o.card,
        exclusive: !!o.exclusive,
      })),
    };
  });

  const done = step >= questions.length;
  const q = questions[step];
  const selected = answers[q?.id] || (q?.kind === 'multi' ? [] : null);

  function select(opt) {
    if (q.kind === 'multi') {
      let next;
      if (opt.exclusive) {
        next = selected.includes(opt.key) ? [] : [opt.key];
      } else {
        const base = selected.filter(k => {
          const o = q.opts.find(x => x.key === k);
          return !(o && o.exclusive); // picking a real option clears "none"
        });
        next = base.includes(opt.key) ? base.filter(o => o !== opt.key) : [...base, opt.key];
      }
      setAnswers({ ...answers, [q.id]: next });
    } else {
      setAnswers({ ...answers, [q.id]: opt.key });
    }
  }

  const canAdvance = q && (q.kind === 'multi' ? true : !!selected);

  // ---------- Recommendation engine ----------
  // Result cards by key. A card pointing at an article that no longer exists
  // is left out rather than showing a broken link.
  function buildCards() {
    const known = typeof getArticles === 'function' ? new Set(getArticles(lang).map((a) => a.id)) : null;
    const cards = {};
    (C.cards || []).forEach((cd) => {
      if (!cd || !cd.key) return;
      const isArticle = cd.link === 'article';
      if (isArticle && (!cd.article || (known && !known.has(cd.article)))) return;
      const w = pick(cd);
      const Icon = QUIZ_ICONS[cd.icon] || QUIZ_ICONS.heart;
      cards[cd.key] = {
        icon: <Icon />, tone: cd.tone || 'rose',
        route: isArticle ? 'article' : (cd.link || 'home'),
        ...(isArticle ? { articleId: cd.article } : {}),
        title: w.title, desc: w.desc, cta: w.cta,
      };
    });
    return cards;
  }

  const optionOf = (qid, key) => {
    const q = questions.find((x) => x.id === qid);
    return q ? q.opts.find((o) => o.key === key) : null;
  };
  const isExclusive = (qid, key) => { const o = optionOf(qid, key); return !!(o && o.exclusive); };
  // Symptoms she actually picked (not "None of these").
  const realSymptoms = () => (answers.symptoms || []).filter((k) => !isExclusive('symptoms', k));

  function getRecommendations() {
    const cards = buildCards();
    const cardFor = (qid, key) => { const o = optionOf(qid, key); return o && o.card ? cards[o.card] : null; };
    const stage = answers.stage;
    const symptoms = realSymptoms();
    const goals = answers.goals || [];
    const impact = answers.impact;
    const care = answers.care;

    const recs = [];
    const seen = new Set();
    const add = (card) => {
      if (!card) return;
      const key = card.articleId || card.route;
      if (seen.has(key)) return;
      seen.add(key); recs.push(card);
    };

    // 1. If she felt dismissed or hasn't raised it yet, lead with advocacy tools.
    if ((care === 'dismissed' || care === 'how') && (symptoms.length || impact === 'lot' || impact === 'some')) {
      add(cards.doctor);
      if (care === 'dismissed') add(cards.specialist);
    }

    // 2. Symptom-specific reading, in the order she selected.
    symptoms.forEach((s) => add(cardFor('symptoms', s)));

    // 3. Honor what she said she's looking for.
    goals.forEach((g) => add(cardFor('goals', g)));

    // 4. Stage-aware foundations.
    if (stage) add(cardFor('stage', stage));

    // 5. Make sure she leaves with at least three doors open.
    [cards.foundations, cards.nutrition, cards.supplements].forEach(add);

    return recs.slice(0, 4);
  }

  // Responsible flag: postmenopausal bleeding is always worth a doctor visit.
  function safetyNote() {
    const stage = answers.stage;
    const symptoms = answers.symptoms || [];
    if ((stage === 'post' || stage === 'surgical') && symptoms.includes('periods')) {
      return c.safetyNote || null;
    }
    return null;
  }

  function resultIntro() {
    const symptoms = realSymptoms();
    const impact = answers.impact;
    const care = answers.care;
    if (care === 'dismissed') return c.introDismissed;
    if (impact === 'lot') return c.introHardToIgnore;
    if (symptoms.length === 0) return c.introNoSymptoms;
    return c.introDefault;
  }

  // Small human-readable recap of the answers.
  function recapChips() {
    const chips = [];
    const st = answers.stage && optionOf('stage', answers.stage);
    if (st && st.recap) chips.push(st.recap);
    const symCount = realSymptoms().length;
    if (symCount) chips.push(fill(symCount > 1 ? c.symptomCountMany : c.symptomCountOne, { n: symCount }));
    const im = answers.impact && optionOf('impact', answers.impact);
    if (im && im.recap) chips.push(im.recap);
    return chips;
  }

  // ============ RESULTS ============
  if (done) {
    const recs = getRecommendations();
    const note = safetyNote();
    const chips = recapChips();
    return (
      <div data-screen-label="03 Quiz Results">
        <section className="ella-section">
          <div className="ella-container">
            <div className="ella-quiz">
              <div className="ella-eyebrow">{c.resultsEyebrow}</div>
              <h2 className="ella-quiz-q" style={{ marginTop: 14 }}>
                <Rich text={c.resultsTitle} />
              </h2>

              {chips.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18, marginBottom: 4 }}>
                  {chips.map((c, i) => (
                    <span key={i} style={{
                      fontSize: 13, fontWeight: 700, letterSpacing: '0.02em',
                      color: 'var(--ella-clay-700)', background: 'var(--ella-cream-100)',
                      border: '1px solid var(--border-default)', borderRadius: 999, padding: '6px 14px',
                    }}>{c}</span>
                  ))}
                </div>
              )}

              <p style={{ fontSize: 18, lineHeight: 1.65, color: 'var(--ella-clay-700)', maxWidth: '60ch', marginTop: 16 }}>
                {resultIntro()}
              </p>

              {note && (
                <div style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                  background: 'var(--ella-blush-50)', border: '1px solid var(--ella-blush-100)',
                  borderRadius: 14, padding: '16px 18px', margin: '20px 0 4px', maxWidth: '62ch',
                }}>
                  <span style={{ color: 'var(--ella-rose-deep)', flexShrink: 0, marginTop: 2 }}><IconHeart width="20" height="20" /></span>
                  <p style={{ fontSize: 15.5, lineHeight: 1.55, color: 'var(--ella-clay-700)', margin: 0 }}>{note}</p>
                </div>
              )}

              <div className="ella-pillars" style={{ marginTop: 32 }}>
                {recs.map((r, i) => (
                  <a key={i} className="ella-pillar-card" data-tone={r.tone} href={(window.ellaHref ? (r.articleId ? window.ellaHref(lang, 'article', r.articleId) : window.ellaHref(lang, r.route)) : '#')} onClick={(e) => { e.preventDefault(); if (r.articleId && openArticle) openArticle(r.articleId); else { setRoute(r.route); window.scrollTo({ top: 0 }); } }}>
                    <div className="ella-pillar-icon">{r.icon}</div>
                    <h3>{r.title}</h3>
                    <p>{r.desc}</p>
                    <span className="ella-pillar-cta">{r.cta} <IconArrow width="16" height="16" /></span>
                  </a>
                ))}
              </div>

              <div style={{ marginTop: 32, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <button type="button" className="ella-btn ella-btn-text" onClick={() => { setStep(0); setAnswers({}); }}>
                  {c.retake}
                </button>
                <button type="button" className="ella-btn ella-btn-text" onClick={() => setRoute('articles')}>
                  {c.browseAll} <IconArrow width="16" height="16" />
                </button>
              </div>

              <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ella-taupe-500)', marginTop: 28, maxWidth: '60ch' }}>
                {c.disclaimer}
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ============ QUESTION ============
  const pct = Math.round((step / questions.length) * 100);
  return (
    <div data-screen-label="03 Quiz">
      <section className="ella-section">
        <div className="ella-container">
          <div className="ella-quiz">
            <div className="ella-quiz-progress">
              <span>{fill(c.progress, { n: step + 1, total: questions.length })}</span>
              <span>{pct}%</span>
            </div>
            <div className="ella-quiz-bar">
              <div className="ella-quiz-bar-fill" style={{ width: `${pct}%` }} />
            </div>

            <h2 className="ella-quiz-q"><Rich text={q.text} /></h2>
            {q.help && (
              <p style={{ fontSize: 16, lineHeight: 1.5, color: 'var(--ella-taupe-500)', margin: '-4px 0 22px' }}>{q.help}</p>
            )}

            <div className="ella-quiz-opts">
              {q.opts.map((opt) => {
                const isSel = q.kind === 'multi' ? (selected || []).includes(opt.key) : selected === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={'ella-quiz-opt' + (isSel ? ' is-selected' : '')}
                    onClick={() => select(opt)}
                  >
                    <span className="ella-quiz-check" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="ella-quiz-nav">
              <button
                type="button"
                className="ella-btn ella-btn-text"
                onClick={() => (step === 0 ? setRoute('home') : setStep(step - 1))}
              >{'\u2190 '}{c.back}</button>
              <button
                type="button"
                className="ella-btn ella-btn-primary"
                disabled={!canAdvance}
                style={!canAdvance ? { opacity: 0.45, cursor: 'not-allowed' } : null}
                onClick={() => canAdvance && setStep(step + 1)}
              >
                {step === questions.length - 1 ? c.finish : c.next}
                <IconArrow width="18" height="18" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

window.AwarenessQuiz = AwarenessQuiz;

// Footer, modeled on the Ella Wellness site: a deep band with a centered
// booking call-to-action, four link columns, then the legal notes and
// copyright row. The call-to-action is skipped on the homepage, which already
// ends with the consultation section.
// Words and link columns: content/settings/navigation.json → footer
// (dashboard: Settings → Menu & footer).

export function Footer({ lang, setLang, route, setRoute }) {
  const L = window.ELLA_LINKS || {};
  const email = L.email || 'info@ellabienestar.com';
  const NAV = ellaContent('settings.navigation') || {};
  const f = ellaContent('settings.navigation', lang).footer || {};
  const onPage = (r) => { setRoute(r); window.scrollTo({ top: 0 }); };
  const go = (r) => (e) => { e.preventDefault(); onPage(r); };
  const linkProps = (l) => (window.ellaNavLinkProps
    ? window.ellaNavLinkProps(l, lang, onPage)
    : { href: '#', onClick: go(l.page) });

  return (
    <footer className={'ella-ft' + (route === 'home' ? ' is-home' : '')}>
      {route !== 'home' ? (
        <div className="ella-ft-cta">
          <h2>{f.ctaTitle}</h2>
          <p>{f.ctaText}</p>
          <a className="ella-ft-cta-btn" href={L.booking || '#'} target="_blank" rel="noopener noreferrer">
            {f.ctaButton}
          </a>
        </div>
      ) : (
        <div className="ella-ft-sep" aria-hidden="true">
          <span className="ella-ft-sep-badge"><LogoMarkSvg size={26} color="#d9b3c4" center="#f6ece9" /></span>
        </div>
      )}

      <div className="ella-ft-inner">
        <div className="ella-ft-cols">
          <div className="ella-ft-brand">
            <div className="ella-ft-logo">
              <LogoEllaSvg width={150} color="#f6ece9" accent="#d9b3c4" />
              <span className="ella-ft-logo-by">{NAV.byline}</span>
            </div>
            <p><Rich text={f.tagline} /></p>
            {setLang ? (
              <div className="ella-ft-lang">
                <button type="button" className={lang === 'en' ? 'is-active' : ''} onClick={() => setLang('en')}>English</button>
                <span aria-hidden="true">|</span>
                <button type="button" className={lang === 'es' ? 'is-active' : ''} onClick={() => setLang('es')}>Español</button>
              </div>
            ) : null}
          </div>

          {(f.columns || []).map((col, ci) => (
            <nav key={ci} className="ella-ft-col" aria-label={col.title}>
              <h3>{col.title}</h3>
              <ul>{(col.links || []).map((l, li) => <li key={li}><a {...linkProps(l)}>{l.label}</a></li>)}</ul>
            </nav>
          ))}

          <div className="ella-ft-col">
            <h3>{f.contactTitle}</h3>
            <ul>
              <li><a href={'mailto:' + email}>{email}</a></li>
              <li><a href={L.booking || '#'} target="_blank" rel="noopener noreferrer">{f.contactBookLink}</a></li>
            </ul>
          </div>
        </div>

        <div className="ella-ft-rule" />

        <div className="ella-ft-legal">
          {(f.legal || []).map((p, i) => <p key={i}><Rich text={p} /></p>)}
        </div>

        <div className="ella-ft-bottom">
          <span>© {new Date().getFullYear()} {f.copyright}</span>
          <a href={(window.ellaHref ? window.ellaHref(lang, 'privacy') : '#')} onClick={go('privacy')}>{f.privacyLink}</a>
        </div>
      </div>
    </footer>
  );
}

window.Footer = Footer;

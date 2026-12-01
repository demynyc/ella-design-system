// Homepage: a list of sections Jessica arranges in the dashboard
// (Pages → Homepage, content/pages/home.json). Each section type is drawn by
// components/Blocks.jsx. The default order is hero → explore by topic →
// check-in banner → consultation.

export function Homepage({ lang, setRoute, setArticleId, openSymptom, goToCategory }) {
  const home = ellaContent('pages.home') || {};

  // Parallax: the hero photo moves at about a third of the scroll speed.
  React.useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const photo = document.querySelector('.ella-hero-v3-photo');
    if (!photo) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return; // hero is off screen
      photo.style.setProperty('--py', Math.round(y * 0.32) + 'px');
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <div data-screen-label="01 Homepage">
      <EllaBlocks
        blocks={home.sections}
        lang={lang}
        setRoute={setRoute}
        setArticleId={setArticleId}
        openSymptom={openSymptom}
        goToCategory={goToCategory}
      />
    </div>
  );
}

window.Homepage = Homepage;

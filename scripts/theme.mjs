// Turns content/settings/theme.json (dashboard: Settings → Colors & fonts) into CSS.
//
// DEFAULTS are the colors the stylesheets already produce. Only values that
// differ from them are written out, so the untouched theme adds nothing and
// the site looks exactly as designed until Jessica changes something.

export const THEME_FIELDS = {
  primary:       { default: '#8a5d72', vars: ['--ella-rose', '--brand-primary', '--border-focus'], dark: ['--ella-rose-deep', '--brand-primary-hover'] },
  dark:          { default: '#6a4f5f', vars: ['--ella-ink'], also: '.ella-ft{--ft-bg:VALUE}' },
  darkText:      { default: '#f6ece9', vars: ['--ella-ink-fg'], also: '.ella-ft{--ft-fg:VALUE}' },
  background:    { default: '#f8f4f0', vars: ['--ella-oat-100', '--bg-canvas'], also: 'body{background:VALUE}' },
  surface:       { default: '#f8f0ee', vars: ['--ella-cream-50', '--bg-elevated'] },
  section:       { default: '#f1e6e4', vars: ['--ella-cream-100', '--bg-muted'] },
  card:          { default: '#efe8e2', vars: ['--card-bg'], hover: ['--card-bg-hover'] },
  highlightCard: { default: '#f3e9e8', vars: ['--card-rose'], hover: ['--card-rose-hover'] },
  heading:       { default: '#2f261d', vars: ['--ella-clay-900', '--fg-primary'] },
  text:          { default: '#3f342a', vars: ['--ella-clay-700', '--fg-secondary'] },
  muted:         { default: '#6f6250', vars: ['--ella-taupe-500', '--fg-muted'] },
  accent:        { default: '#6e4559', vars: ['--ella-plum-500'] },
  accent2:       { default: '#7e5266', vars: ['--ella-sage-500'] },
  border:        { default: '#e6ddd6', vars: ['--border-default'] },
};

// Fonts the dashboard offers, with the Google Fonts spec for each.
export const FONTS = {
  display: {
    'DM Serif Display': 'DM+Serif+Display:ital@0;1',
    'Cormorant Garamond': 'Cormorant+Garamond:ital,wght@0,400;0,600;1,400',
    'Fraunces': 'Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400',
    'Lora': 'Lora:ital,wght@0,400;0,600;1,400',
    'Playfair Display': 'Playfair+Display:ital,wght@0,400;0,600;1,400',
  },
  body: {
    'Nunito': 'Nunito:ital,wght@0,300..900;1,300..900',
    'Manrope': 'Manrope:wght@300..800',
    'Inter': 'Inter:wght@300..800',
    'Lato': 'Lato:ital,wght@0,300;0,400;0,700;1,400',
    'Source Sans 3': 'Source+Sans+3:ital,wght@0,300..900;1,300..900',
  },
};
const DEFAULT_FONTS = { display: 'DM Serif Display', body: 'Nunito' };

const HEX = /^#[0-9a-f]{6}$/i;

// Same darkening the site has always used for hover/press shades.
export function darken(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, v));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => cl(v - amt).toString(16).padStart(2, '0')).join('');
}

export function checkTheme(theme) {
  const problems = [];
  if (theme.useOriginalColors) return;
  for (const k of Object.keys(THEME_FIELDS)) {
    if (theme[k] != null && !HEX.test(theme[k])) problems.push(`theme.${k} must be a color like #8a5d72 (got ${JSON.stringify(theme[k])})`);
  }
  if (theme.headlineFont && !FONTS.display[theme.headlineFont]) problems.push(`Unknown headline font: ${theme.headlineFont}`);
  if (theme.bodyFont && !FONTS.body[theme.bodyFont]) problems.push(`Unknown body font: ${theme.bodyFont}`);
  if (problems.length) throw new Error('content/settings/theme.json:\n  ' + problems.join('\n  '));
}

export function themeCss(theme) {
  checkTheme(theme);
  const root = [];
  const extra = [];
  for (const [k, f] of Object.entries(THEME_FIELDS)) {
    // "Go back to the original colors" switch: ignore every color override.
    const v = theme.useOriginalColors ? null : theme[k];
    if (!v || v.toLowerCase() === f.default) continue;
    for (const name of f.vars) root.push(`${name}:${v}`);
    for (const name of f.dark || []) root.push(`${name}:${darken(v, 25)}`);
    for (const name of f.hover || []) root.push(`${name}:${darken(v, 7)}`);
    if (f.also) extra.push(f.also.replace('VALUE', v));
  }
  const display = theme.headlineFont || DEFAULT_FONTS.display;
  const body = theme.bodyFont || DEFAULT_FONTS.body;
  if (display !== DEFAULT_FONTS.display) root.push(`--font-display:'${display}','Cormorant Garamond',Georgia,serif`);
  if (body !== DEFAULT_FONTS.body) root.push(`--font-body:'${body}','Avenir Next','Segoe UI',system-ui,sans-serif`);
  if (!root.length && !extra.length) return '';
  return `\n/* Theme from the dashboard (content/settings/theme.json) */\n:root{${root.join(';')}}\n${extra.join('\n')}\n`;
}

export function googleFontsUrl(theme) {
  const d = FONTS.display[theme.headlineFont] || FONTS.display[DEFAULT_FONTS.display];
  const b = FONTS.body[theme.bodyFont] || FONTS.body[DEFAULT_FONTS.body];
  return `https://fonts.googleapis.com/css2?family=${d}&family=${b}&display=swap`;
}

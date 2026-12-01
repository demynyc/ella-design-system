// Dashboard: Settings → Colors & fonts, Contact & booking, Search & sharing.
import { bilingual, fileEntry, text, longText, color, select, toggle, group, url } from './_helpers.mjs';
import { FONTS } from '../../scripts/theme.mjs';

const fontOptions = (set) => Object.keys(set).map((f) => ({ label: f, value: f }));

const theme = fileEntry('theme', 'Colors & fonts', 'content/settings/theme.json', [
  toggle('useOriginalColors', 'Use the original Ella colors', 'Turn this on to undo all color changes below at once (your choices are kept, just not used). Turn it off to use them again.', { required: false, default: false }),
  color('primary', 'Main brand color', 'Buttons, links and highlights. A slightly darker shade for hover is made automatically.'),
  color('dark', 'Dark band color', 'The top menu bar, the booking section and the footer.'),
  color('darkText', 'Text on dark bands', 'Should be light so it is easy to read on the dark band color.'),
  color('background', 'Page background'),
  color('surface', 'Raised panels', 'Pop-ups and panels that sit above the page.'),
  color('section', 'Alternate section background', 'Used to set some sections apart from the page background.'),
  color('card', 'Card background', 'Topic cards, quiz answers and similar boxes.'),
  color('highlightCard', 'Highlighted card background', 'Supplement cards and selected quiz answers.'),
  color('heading', 'Headline color'),
  color('text', 'Body text color'),
  color('muted', 'Secondary text color', 'Small notes, dates and labels.'),
  color('accent', 'Accent color'),
  color('accent2', 'Second accent color'),
  color('border', 'Borders and dividers'),
  select('headlineFont', 'Headline font', fontOptions(FONTS.display)),
  select('bodyFont', 'Body text font', fontOptions(FONTS.body)),
], { description: 'The colors and fonts used across the whole site. Tip: change one thing at a time and check the site after it updates.' });

const site = fileEntry('site', 'Contact & booking', 'content/settings/site.json', [
  text('email', 'Contact email', 'Shown on the site and used for "email me" links.', { pattern: ['^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', 'Must be an email address'] }),
  url('bookingLink', 'Booking link', 'Where "Book a consultation" goes, for example your Google Calendar booking page. Leave empty and the button will open an email to you instead.', { required: false }),
], { description: 'Your email address and booking link, used everywhere on the site.' });

const SEO_PAGES = [
  ['home', 'Home'], ['articles', 'Articles'], ['nutrition', 'Nutrition'], ['supplements', 'Supplements'],
  ['resources', 'Resources'], ['quiz', 'Personal check-in'], ['privacy', 'Privacy'], ['glossary', 'Glossary'],
  ['symptoms', 'Symptoms'], ['urgent', 'When to see a doctor'], ['budget', 'Care on a budget'],
];
const seoFields = SEO_PAGES.map(([name, label]) => group(name, label, [
  text('title', 'Title in search results and browser tabs'),
  longText('description', 'Description in search results', 'About 150 characters.'),
], undefined, { collapsed: true }));

const seo = fileEntry('seo', 'Search & sharing', 'content/settings/seo.json', bilingual(seoFields),
  { description: 'How each page appears in Google results and when someone shares a link. Articles and symptoms use their own title and summary.' });

const categories = fileEntry('categories', 'Article categories', 'content/settings/categories.json', [
  { name: 'categories', label: 'Categories', label_singular: 'category', widget: 'list', summary: '{{fields.en}}', hint: 'The topics articles are grouped under. Rename freely. To add one, give it a short code in lowercase with dashes (for example sleep-health); never change the code of an existing category, because articles and buttons point at it.', fields: [
    text('key', 'Code', 'Lowercase letters, numbers and dashes. Never change it once articles use it.', { pattern: ['^[a-z0-9-]+$', 'Use lowercase letters, numbers and dashes only'] }),
    text('en', 'Name in English'),
    text('es', 'Nombre en español'),
  ] },
]);

export default { settings: [theme, site, seo, categories] };

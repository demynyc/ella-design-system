// Dashboard: Settings → Menu & footer  (content/settings/navigation.json,
// components/Header.jsx, components/Footer.jsx)
import { bilingual, fileEntry, text, list, stringList, group, select, ROUTES, RICH_HINT } from './_helpers.mjs';

const PAGE_HINT = 'Pick a page of the site. To link somewhere else instead, fill in "Outside web address" below.';
const URL_HINT = 'Only for links to another website, starting with https://. Leave empty to use the page above.';

// A link that goes to a site page, or to an outside address when `url` is set.
const linkFields = [
  text('label', 'Link text'),
  select('page', 'Goes to page', ROUTES, PAGE_HINT, { required: false }),
  text('url', 'Outside web address', URL_HINT, { required: false, pattern: ['^(https?://|mailto:).+', 'Start with https:// (or mailto: for an email)'] }),
];

const fields = [
  list('menu', 'Top menu links', linkFields,
    'The links across the top of every page (and in the phone menu). Drag to reorder. Keep it to about 5 so it fits on one line.',
    { label_singular: 'menu link', summary: '{{fields.label}}', min: 1 }),
  text('bookButton', 'Booking button (top right)', 'Short, 2 to 4 words. Where it goes is set in Settings → Contact & booking.'),
  text('menuButton', 'Phone menu button name', 'Read aloud by screen readers. For example "Menu".'),
  group('search', 'Search box', [
    text('buttonLabel', 'Search button name', 'Read aloud by screen readers. For example "Search".'),
    text('placeholder', 'Hint inside the empty search box'),
    text('startHint', 'Message before she types'),
    stringList('suggestions', 'Suggested searches',
      'Shown as buttons before anything is typed. 4 to 6 short words work best.',
      { label_singular: 'suggestion', field: { name: 'item', label: 'Word or phrase', widget: 'string' } }),
    group('tabs', 'Filter tabs', [
      text('all', '"All" tab'), text('articles', 'Articles tab'), text('symptoms', 'Symptoms tab'),
      text('supplements', 'Supplements tab'), text('glossary', 'Glossary tab'),
    ], undefined, { collapsed: true }),
    group('groups', 'Result group headings', [
      text('articles', 'Articles'), text('symptoms', 'Symptoms'), text('supplements', 'Supplements'),
      text('glossary', 'Glossary'), text('pages', 'Pages'),
    ], 'Small capital-letter headings above each kind of result.', { collapsed: true }),
    text('noResults', 'No results message', 'Write {query} where the searched words should appear.'),
    text('relatedIntro', 'Before the list of related topics', 'For example "Also showing related topics:". The topics follow after a space.'),
    text('relatedLabel', 'Note on a related result', 'Write {word} where the related word should appear.'),
    text('mentions', 'How many times a word appears', 'Write {count} where the number should appear, for example "{count} mentions".'),
    text('openHint', 'Keyboard hint: open'),
    text('closeHint', 'Keyboard hint: close'),
    list('pages', 'Pages the search can find', [
      text('label', 'Page name'),
      select('page', 'Page', ROUTES),
      text('blurb', 'One-line description', 'Shown under the page name in the results, and searched too.'),
    ], undefined, { label_singular: 'page', summary: '{{fields.label}}' }),
  ], 'The words in the search pop-up.', { collapsed: true }),
  group('footer', 'Footer', [
    text('ctaTitle', 'Booking band title', 'The dark band at the bottom of every page except the homepage.'),
    text('ctaText', 'Booking band text'),
    text('ctaButton', 'Booking band button'),
    text('tagline', 'Tagline under the logo', 'One warm line, about 8 to 14 words. ' + RICH_HINT),
    list('columns', 'Link columns', [
      text('title', 'Column title'),
      list('links', 'Links', linkFields, 'Drag to reorder.', { label_singular: 'link', summary: '{{fields.label}}' }),
    ], 'Drag to reorder columns. Two or three columns look best.', { label_singular: 'column', summary: '{{fields.title}}' }),
    text('contactTitle', 'Contact column title', 'The email and booking link under it come from Settings → Contact & booking.'),
    text('contactBookLink', 'Booking link text in contact column'),
    stringList('legal', 'Small print',
      'The notes under the columns, for example the medical disclaimer. ' + RICH_HINT,
      { label_singular: 'paragraph', field: { name: 'item', label: 'Paragraph', widget: 'text' } }),
    text('copyright', 'Copyright line', 'The © sign and the year are added automatically.'),
    text('privacyLink', 'Privacy link text'),
  ]),
];

export default {
  settings: [
    fileEntry('navigation', 'Menu & footer', 'content/settings/navigation.json', [
      text('brandName', 'Name next to the logo', 'Same in both languages.'),
      text('byline', 'Name under the logo', 'Same in both languages. Shown in the top bar and the footer.'),
      ...bilingual(fields),
    ]),
  ],
};

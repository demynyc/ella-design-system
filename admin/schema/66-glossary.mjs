// Dashboard: Pages → Glossary  (content/pages/glossary.json, screens/Glossary.jsx)
// Each term is written in both languages at once, so terms are not split into
// English and Español halves like other pages.
import { bilingual, fileEntry, text, longText, list, RICH_HINT } from './_helpers.mjs';

export default {
  pages: [
    fileEntry('glossary', 'Glossary', 'content/pages/glossary.json', [
      ...bilingual([
        text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
        text('title', 'Page title', RICH_HINT),
        longText('lede', 'Text under the title', RICH_HINT),
        text('searchPlaceholder', 'Hint inside the empty search box'),
        text('searchLabel', 'Search box name', 'Read aloud by screen readers.'),
        text('noResults', 'Message when a search finds nothing'),
        text('phrasesTitle', 'Title above the useful phrases'),
      ]),
      list('groups', 'Groups of terms', [
        text('en', 'Group name in English'),
        text('es', 'Group name in Spanish'),
        list('terms', 'Terms', [
          text('es', 'Term in Spanish'),
          text('en', 'Term in English'),
          longText('meaningEs', 'Meaning, in Spanish', 'One short, plain sentence.'),
          longText('meaningEn', 'Meaning, in English', 'One short, plain sentence.'),
        ], 'Drag to reorder.', { label_singular: 'term', summary: '{{fields.es}} · {{fields.en}}' }),
      ], 'Drag to reorder groups. Each group is a heading with its terms.', { label_singular: 'group', summary: '{{fields.en}} / {{fields.es}}' }),
      list('phrases', 'Useful phrases for the doctor visit', [
        text('es', 'In Spanish'),
        text('en', 'In English'),
      ], 'Shown at the bottom of the page. Drag to reorder.', { label_singular: 'phrase', summary: '{{fields.es}}' }),
    ]),
  ],
};

// Dashboard: Articles (content/articles/<id>.json, one file per article)
// and Pages → Articles page / Article page labels / Nutrition page.
// Read by screens/articleData.jsx, ArticleView.jsx, ArticlesHub.jsx, NutritionHub.jsx.
import { readFileSync } from 'node:fs';
import { bilingual, fileEntry, text, longText, optionalText, url, number, select, list, stringList, RICH_HINT } from './_helpers.mjs';

// Category options come from content/settings/categories.json, so they stay in sync.
const CATEGORIES = JSON.parse(readFileSync(new URL('../../content/settings/categories.json', import.meta.url), 'utf8')).categories;
const categoryOptions = CATEGORIES.map((c) => ({ label: c.en === c.es ? c.en : `${c.en} / ${c.es}`, value: c.key }));

const TONES = [
  { label: 'Rose', value: 'rose' },
  { label: 'Plum', value: 'plum' },
  { label: 'Sage green', value: 'sage' },
];

// The article body: a list of pieces she can add, drag into order and remove.
const body = {
  name: 'body',
  label: 'Article text',
  label_singular: 'piece',
  widget: 'list',
  typeKey: 'kind',
  hint: 'Build the article from pieces: paragraphs, headings, quotes, lists and tables. Drag them into order. Every heading also appears in the "In this article" contents box.',
  types: [
    { name: 'p', label: 'Paragraph', widget: 'object', summary: '{{fields.text}}', fields: [
      longText('text', 'Paragraph', RICH_HINT),
    ] },
    { name: 'h2', label: 'Heading', widget: 'object', summary: '{{fields.text}}', fields: [
      text('text', 'Heading', 'Starts a new section. Keep it short.'),
    ] },
    { name: 'pull', label: 'Highlighted quote', widget: 'object', summary: '{{fields.text}}', fields: [
      longText('text', 'Quote', 'One or two sentences shown large, to make a key point stand out. Include the quotation marks you want shown.'),
    ] },
    { name: 'ul', label: 'Bullet list', widget: 'object', fields: [
      stringList('items', 'Items', 'One item per line. Short items (a few words each) are shown as rounded tags; longer ones as a regular list.', { label_singular: 'item' }),
    ] },
    { name: 'table', label: 'Table', widget: 'object', fields: [
      text('headers', 'Column titles', 'Separate columns with a straight line, like: Food | Protein | Serving'),
      stringList('rows', 'Rows', 'One row per item, columns separated the same way, like: Eggs | 12 g | 2 eggs', { label_singular: 'row' }),
    ] },
  ],
};

const articleFields = [
  text('title', 'Title', 'The headline. Also used in Google results and when the article is shared.'),
  longText('lede', 'Summary', 'One or two sentences under the title, also shown on the article cards. ' + RICH_HINT),
  text('readTime', 'Reading time', 'For example "5 min read" or "5 min de lectura".'),
  text('published', 'Published', 'For example "August 2026".'),
  optionalText('updated', 'Last updated', 'For example "October 2026". Shown only when it is different from the published date.'),
  stringList('takeaways', 'The short version', 'Three or four one-sentence key points, shown in a box at the top. ' + RICH_HINT, { required: false, label_singular: 'key point' }),
  list('references', 'Sources', [
    text('source', 'Organization', 'Who published it, for example "The Menopause Society".'),
    text('title', 'Title of the page or study'),
    url('href', 'Link', 'The full web address, starting with https://', { required: false }),
  ], 'The trusted sources this article is based on. Shown at the bottom under "References".', { required: false, label_singular: 'source', summary: '{{fields.source}}: {{fields.title}}' }),
  body,
];

// Only the English half is required. A Spanish half left empty is fine: the
// Spanish site then shows the English text until the translation is added.
function translationOptional([en, es]) {
  const optional = (f) => ({ ...f, required: false });
  return [en, { ...es, required: false, hint: 'You can save the article before the Spanish version is ready. Until you add a Spanish title, the Spanish site shows the English text.', fields: es.fields.map(optional) }];
}

const articles = {
  name: 'articles',
  label: 'Articles',
  label_singular: 'Article',
  icon: 'article',
  description: 'Your articles, in English and Spanish. Each article gets its own page, and appears in the library and its category.',
  folder: 'content/articles',
  format: 'json',
  extension: 'json',
  create: true,
  delete: true,
  slug: '{{fields.id}}',
  identifier_field: 'id',
  summary: '{{fields.en.title}}',
  sortable_fields: ['order', 'id'],
  fields: [
    text('id', 'Web address name', 'Used in the web address, like /articles/inflammation/. Lowercase letters, numbers and dashes only. Do not change it after the article is published, or old links will stop working.', { pattern: ['^[a-z0-9]+(-[a-z0-9]+)*$', 'Use lowercase letters, numbers and dashes only, like heart-health'] }),
    number('order', 'Position in the list', 'Lower numbers come first. Tip: use steps of 10 (10, 20, 30) so you can slot a new article in between.', { default: 100 }),
    select('categoryKey', 'Category', categoryOptions, 'Which topic this article belongs to. It is listed under that topic on the homepage and in the library.'),
    select('tone', 'Accent color', TONES, 'The color of the small category label and the card.', { default: 'rose' }),
    ...translationOptional(bilingual(articleFields)),
  ],
};

const articlesPage = fileEntry('articles', 'Articles page', 'content/pages/articles.json', [
  { name: 'filters', label: 'Category buttons', widget: 'list', field: select('key', 'Category', categoryOptions), label_singular: 'category button', hint: 'The category buttons above the article list, in this order.' },
  ...bilingual([
    text('title', 'Page title', 'Shown when "All" is selected.'),
    text('all', 'The "All" button'),
    text('read', 'Button on each article card', 'For example "Read".'),
    text('pageCount', 'Page counter', 'Keep {page} and {total}: they are replaced with the numbers.'),
    text('emptyTitle', 'Heading when a category has no articles yet'),
    text('emptyText', 'Text when a category has no articles yet', 'Keep {category}: it is replaced with the category name.'),
    text('emptyButton', 'Button when a category has no articles yet'),
    text('pagination', 'Label for screen readers: page buttons'),
    text('previous', 'Label for screen readers: previous page'),
    text('next', 'Label for screen readers: next page'),
  ]),
], { description: 'The library page that lists every article.' });

const articlePage = fileEntry('article', 'Article page labels', 'content/pages/article.json', bilingual([
  text('back', 'Back link', 'Above the article title, for example "All articles".'),
  text('updated', 'Words before the updated date', 'For example "Updated". The date follows it.'),
  text('share', 'Share label'),
  text('copyLink', 'Copy link button (for screen readers)'),
  text('copied', 'Shown after the link is copied'),
  text('takeaways', 'Heading of the key points box'),
  text('contents', 'Heading of the contents box'),
  text('disclaimerHeading', 'Medical notice heading'),
  longText('disclaimer', 'Medical notice', 'Shown at the end of every article. ' + RICH_HINT),
  text('references', 'Sources heading'),
  text('shareAgain', 'Share prompt at the end'),
  text('keepReading', 'Heading above the "keep reading" suggestions', 'Short, in capital letters.'),
]), { description: 'The words around every article: headings, the medical notice, share buttons.' });

const nutritionPage = fileEntry('nutrition', 'Nutrition page', 'content/pages/nutrition.json', [
  { name: 'categories', label: 'Article categories shown', widget: 'list', field: select('key', 'Category', categoryOptions), label_singular: 'category', hint: 'Articles in these categories are listed on this page.' },
  ...bilingual([
    text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
    text('title', 'Page title', RICH_HINT),
    longText('intro', 'Introduction', RICH_HINT),
    text('readingHeading', 'Heading above the articles'),
    text('read', 'Button on each article card'),
    text('supplementsButton', 'Supplements button'),
    text('resourcesButton', 'Resources link'),
  ]),
], { description: 'The food and movement page.' });

export default {
  pages: [articlesPage, articlePage, nutritionPage],
  collections: [articles],
};

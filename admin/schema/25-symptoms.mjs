// Dashboard: Symptoms (content/symptoms/<id>.json, screens/symptomData.jsx)
// and Pages → Symptoms (content/pages/symptoms.json, screens/Symptoms.jsx).
import { bilingual, fileEntry, text, longText, list, stringList, number, select, toggle, RICH_HINT, URL_PATTERN } from './_helpers.mjs';

const TONES = [
  { label: 'Rose', value: 'rose' },
  { label: 'Plum', value: 'plum' },
  { label: 'Sage green', value: 'sage' },
];

const symptomText = [
  text('name', 'Symptom name', 'For example "Hot flashes & night sweats". Shown on the card and as the page title.'),
  text('short', 'One-line description', 'Shown on the symptom card. About 5 to 10 words, like "Sudden heat, sweating, and waking up drenched."'),
  longText('why', 'Why it happens', '2 or 3 plain sentences. ' + RICH_HINT),
  stringList('habits', 'What helps: day to day', 'One tip per item. Drag to reorder.', { required: false, label_singular: 'Tip' }),
  stringList('natural', 'What helps: natural options', 'One option per item. Leave empty to hide this box.', { required: false, label_singular: 'Option' }),
  stringList('treatment', 'What helps: treatments to ask about', 'One treatment per item. Leave empty to hide this box.', { required: false, label_singular: 'Treatment' }),
  stringList('doctor', 'See a doctor if…', 'One warning sign per item. Leave empty to hide this box.', { required: false, label_singular: 'Warning sign' }),
  list('sources', 'Sources', [
    text('source', 'Organization', 'For example "National Institute on Aging (NIH)".'),
    text('title', 'Page title', 'The name of the page you are citing. This becomes the link.'),
    text('href', 'Web address', 'The full link, starting with https://', { pattern: URL_PATTERN }),
  ], 'Trusted sites this page is based on. Shown at the bottom of the page. Leave empty to hide.', { required: false, label_singular: 'Source', summary: '{{fields.source}}: {{fields.title}}' }),
];

const symptoms = {
  name: 'symptoms',
  label: 'Symptoms',
  label_singular: 'Symptom',
  icon: 'healing',
  description: 'Each symptom has its own page: why it happens, what helps and when to see a doctor. Add one with "New Symptom". Delete one from inside it.',
  folder: 'content/symptoms',
  format: 'json',
  extension: 'json',
  create: true,
  delete: true,
  slug: '{{fields.id}}',
  identifier_field: 'id',
  summary: '{{en.name}}',
  sortable_fields: ['order', 'en.name'],
  fields: [
    text('id', 'Web address name', 'Short name used in the page address, like "hot-flashes" for /symptoms/hot-flashes/. Lowercase letters, numbers and dashes only. Do not change it after the page is published, or old links will break.',
      { pattern: ['^[a-z0-9-]+$', 'Use only lowercase letters, numbers and dashes, like hot-flashes'] }),
    number('order', 'Position in the list', 'Lower numbers come first. The current symptoms use 10, 20, 30… so a new one can go in between (for example 25).', { default: 100 }),
    select('tone', 'Card color', TONES, 'The soft color of this symptom’s card.', { default: 'rose' }),
    {
      name: 'article', label: 'Related article', widget: 'relation', collection: 'articles',
      value_field: 'id', search_fields: ['en.title', 'id'], display_fields: ['en.title'],
      required: false,
      hint: 'Shows a "Read: …" button at the bottom of the symptom page. Leave empty for none.',
    },
    toggle('showSupplements', 'Show "See supplements" button', 'Turn on if the Supplements page has something useful for this symptom.', { default: false, required: false }),
    ...spanishOptional(bilingual(symptomText)),
  ],
};

// The Spanish half can wait: until it is filled in, the Spanish site shows the English text.
function spanishOptional([en, es]) {
  const optional = (f) => ({ ...f, required: false });
  return [en, { ...es, required: false, hint: 'You can save the symptom before the Spanish version is ready. Empty Spanish fields show the English text.', fields: es.fields.map(optional) }];
}

const page = fileEntry('symptoms', 'Symptoms', 'content/pages/symptoms.json', bilingual([
  text('eyebrow', 'Small label above the title', 'Short, in capital letters. This page lists the symptoms; the symptoms themselves are edited under Symptoms in the sidebar.'),
  text('title', 'Page title', RICH_HINT),
  longText('intro', 'Intro under the title', RICH_HINT),
  text('cardButton', 'Words at the bottom of each symptom card', 'For example "See what helps".'),
  text('urgentStrip', 'Urgent-care strip under the cards', 'Links to the "When to see a doctor" page.'),
  text('backLink', 'Back link on a symptom page', 'For example "All symptoms".'),
  text('detailEyebrow', 'Small label above a symptom’s name'),
  text('whyHeading', 'Heading: why it happens'),
  text('helpsHeading', 'Heading: what helps'),
  text('habitsHeading', 'Box title: day to day'),
  text('naturalHeading', 'Box title: natural options'),
  text('treatmentHeading', 'Box title: treatments'),
  text('doctorHeading', 'Heading: see a doctor if…'),
  text('urgentLink', 'Link to the urgent-care page', 'Shown under the "see a doctor" list.'),
  text('readPrefix', 'Words before the related article’s title', 'For example "Read:". The article title follows it.'),
  text('supplementsButton', 'Supplements button'),
  text('glossaryButton', 'Glossary button'),
  text('sourcesHeading', 'Heading above the sources'),
  longText('disclaimer', 'Medical disclaimer', 'Shown at the bottom of every symptom page. ' + RICH_HINT),
]));

export default { pages: [page], collections: [symptoms] };

// Dashboard: Pages → Supplements  (content/pages/supplements.json, screens/SupplementsHub.jsx)
import { bilingual, fileEntry, text, longText, select, list, stringList, group, RICH_HINT, URL_PATTERN } from './_helpers.mjs';

const TONE_OPTIONS = [{ label: 'Rose', value: 'rose' }, { label: 'Sage green', value: 'sage' }, { label: 'Plum', value: 'plum' }];

const supplements = fileEntry('supplements', 'Supplements', 'content/pages/supplements.json', [
  ...bilingual([
    text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
    text('title', 'Page title', RICH_HINT),
    longText('lede', 'Introduction', RICH_HINT),
    stringList('principles', 'Principles', 'The short points shown under the introduction, like "Food first". Drag to reorder.', { label_singular: 'principle' }),
    text('faqTitle', 'Questions section heading'),
    list('faqs', 'Common questions', [
      text('question', 'Question'),
      longText('answer', 'Answer', RICH_HINT),
    ], 'Drag to reorder.', { label_singular: 'question', summary: '{{fields.question}}' }),
    longText('disclaimer', 'Note at the bottom of the page'),
    group('labels', 'Labels inside a supplement pop-up', [
      text('why', 'Heading above the reasons'),
      text('food', 'Label: food first'),
      text('form', 'Label: what to look for'),
      text('dose', 'Label: how much'),
      text('caution', 'Label: be careful'),
      text('evidence', 'Label: the evidence'),
      text('close', 'Close button (read aloud by screen readers)'),
    ], 'The small headings inside the pop-up that opens when someone taps a supplement.', { collapsed: true }),
    longText('modalDisclaimer', 'Small print at the bottom of the pop-up'),
  ]),
  list('groups', 'Sections', [
    text('key', 'Short name', 'Lowercase, no spaces, never shown on the site. Supplements are placed in a section by this name, so do not change it once in use.', { pattern: ['^[a-z0-9-]+$', 'Only lowercase letters, numbers and dashes'] }),
    select('tone', 'Color', TONE_OPTIONS),
    ...bilingual([text('title', 'Section title')]),
  ], 'The sections the supplements are grouped into, in the order they appear. Drag to reorder.', { label_singular: 'section', summary: '{{fields.en.title}}', collapsed: true }),
  list('items', 'Supplements', [
    { name: 'group', label: 'Section', widget: 'relation', collection: 'pages', file: 'supplements',
      value_field: 'groups.*.key', search_fields: ['groups.*.key', 'groups.*.en.title'], display_fields: ['groups.*.en.title'],
      hint: 'Which section this supplement appears in.' },
    select('tone', 'Card color', TONE_OPTIONS),
    group('source', 'Source', [
      text('label', 'Source name', 'For example "NIH Office of Dietary Supplements".', { required: false }),
      text('link', 'Source web address', 'Starts with https://. Leave both empty if there is no source to link.', { required: false, pattern: URL_PATTERN }),
    ], undefined, { required: false, collapsed: true }),
    ...bilingual([
      text('name', 'Name'),
      text('tag', 'Tag', 'Short, in capital letters, for example "HEART · BRAIN".'),
      longText('desc', 'One-line summary on the card'),
      stringList('why', 'Why it matters now', 'One reason per item. Drag to reorder.', { label_singular: 'reason' }),
      longText('food', 'Get it from food first', RICH_HINT),
      longText('form', 'What to look for on the label', RICH_HINT),
      longText('dose', 'How much', RICH_HINT),
      longText('caution', 'Be careful if', RICH_HINT),
      longText('research', 'The evidence', RICH_HINT),
    ]),
  ], 'Add, remove or drag supplements. Each one shows as a card in its section; tapping it opens the details.', { label_singular: 'supplement', summary: '{{fields.en.name}}', collapsed: true }),
]);

export default { pages: [supplements] };

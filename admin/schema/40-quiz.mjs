// Dashboard: Pages → Personal check-in  (content/pages/quiz.json, screens/AwarenessQuiz.jsx)
//
// The five questions are fixed (the rules that pick result cards depend on
// them). Their wording is editable. Symptom and goal answers can be added,
// removed and reordered; each answer points at a result card.
import { bilingual, fileEntry, text, longText, select, toggle, hidden, list, group, ROUTES, RICH_HINT } from './_helpers.mjs';

// Pick a result card from the list further down this same page.
const cardPicker = (hint) => ({
  name: 'card', label: 'Result card it leads to', widget: 'relation',
  collection: 'pages', file: 'quiz',
  value_field: 'cards.*.key', search_fields: ['cards.*.key', 'cards.*.en.title'], display_fields: ['cards.*.en.title'],
  required: false,
  hint: hint || 'Which card to suggest when someone picks this answer. Leave empty to suggest nothing.',
});

const questionWords = (withHelp) => bilingual([
  text('text', 'Question'),
  ...(withHelp ? [text('help', 'Small note under the question', 'Optional. For example "Choose all that apply."', { required: false })] : []),
]);

// An answer whose meaning the rules depend on: wording editable, can't be added or removed.
const fixedAnswers = (hintText, { recap, card } = {}) => list('options', 'Answers', [
  hidden('key'),
  ...(card ? [cardPicker()] : []),
  ...bilingual([
    text('label', 'Answer'),
    ...(recap ? [text('recap', 'Short label on the results page', 'A few words that sum up this answer, shown as a small tag above the results.')] : []),
  ]),
], hintText, { allow_add: false, allow_remove: false, allow_duplicate: false, label_singular: 'answer', summary: '{{fields.en.label}}' });

// Answers she can add, remove and reorder.
const openAnswers = (hintText, { exclusive } = {}) => list('options', 'Answers', [
  hidden('key'),
  cardPicker(),
  ...(exclusive ? [toggle('exclusive', 'Clears the other answers', 'Turn on for an answer like "None of these": picking it unticks everything else.', { required: false, default: false })] : []),
  ...bilingual([text('label', 'Answer')]),
], hintText, { label_singular: 'answer', summary: '{{fields.en.label}}', allow_duplicate: false });

const LINK_OPTIONS = [{ label: 'An article (choose it below)', value: 'article' }, ...ROUTES];
const ICON_OPTIONS = [
  ['sparkle', 'Sparkle'], ['heart', 'Heart'], ['moon', 'Moon'], ['brain', 'Brain'], ['download', 'Download arrow'],
  ['dumbbell', 'Dumbbell'], ['leaf', 'Leaf'], ['droplet', 'Droplet'], ['arrow', 'Arrow'], ['users', 'People'],
  ['apple', 'Apple'], ['sun', 'Sun'], ['calendar', 'Calendar'], ['mail', 'Envelope'], ['bookmark', 'Bookmark'], ['check', 'Check mark'],
].map(([value, label]) => ({ value, label }));
const TONE_OPTIONS = [{ label: 'Rose', value: 'rose' }, { label: 'Sage green', value: 'sage' }, { label: 'Plum', value: 'plum' }];

const quiz = fileEntry('quiz', 'Personal check-in', 'content/pages/quiz.json', [
  ...bilingual([
    text('progress', 'Progress line', 'Keep {n} and {total} exactly as written: they become the question number and the number of questions.'),
    text('back', 'Back button'),
    text('next', 'Next button'),
    text('finish', 'Button on the last question'),
    text('resultsEyebrow', 'Small label above the results', 'Short, in capital letters.'),
    text('resultsTitle', 'Results headline', RICH_HINT),
    longText('introDismissed', 'Results message: felt dismissed by a doctor', 'Shown when she answered that a doctor did not listen.'),
    longText('introHardToIgnore', 'Results message: symptoms are hard to ignore', 'Shown when she said it affects her a lot.'),
    longText('introNoSymptoms', 'Results message: no symptoms picked'),
    longText('introDefault', 'Results message: everyone else'),
    text('symptomCountOne', 'Tag for one symptom', 'Keep {n}: it becomes the number. For example "{n} symptom".'),
    text('symptomCountMany', 'Tag for several symptoms', 'Keep {n}: it becomes the number. For example "{n} symptoms".'),
    longText('safetyNote', 'Safety note', 'Shown when someone past menopause says she has irregular or heavy periods (bleeding after menopause).'),
    text('retake', 'Start-over button'),
    text('browseAll', 'Link to all articles'),
    longText('disclaimer', 'Small print under the results'),
  ]),
  group('questions', 'Questions', [
    group('stage', '1. Stage', [
      ...questionWords(true),
      fixedAnswers('These five answers drive the suggestions, so they can be reworded but not added or removed.', { recap: true, card: true }),
    ], undefined, { collapsed: true }),
    group('symptoms', '2. Symptoms (she can pick several)', [
      ...questionWords(true),
      openAnswers('Add, remove or drag answers. Keep an answer that clears the others, like "None of these right now". The safety note relies on the "Irregular or heavy periods" answer.', { exclusive: true }),
    ], undefined, { collapsed: true }),
    group('impact', '3. Daily impact', [
      ...questionWords(true),
      fixedAnswers('These answers drive the results message, so they can be reworded but not added or removed.', { recap: true }),
    ], undefined, { collapsed: true }),
    group('goals', '4. What would help (she can pick several)', [
      ...questionWords(true),
      openAnswers('Add, remove or drag answers.'),
    ], undefined, { collapsed: true }),
    group('care', '5. Talking to a doctor', [
      ...questionWords(true),
      fixedAnswers('These answers decide whether the doctor and specialist cards come first, so they can be reworded but not added or removed.'),
    ], undefined, { collapsed: true }),
  ], 'The wording of each question and its answers. The order of the questions is fixed.'),
  list('cards', 'Result cards', [
    text('key', 'Short name', 'Lowercase, no spaces, never shown on the site. Answers point at a card by this name, so do not change it once in use. These names are used by the built-in rules and should stay: foundations, postLife, doctor, specialist, nutrition, supplements.', { pattern: ['^[a-zA-Z0-9-]+$', 'Only letters, numbers and dashes'] }),
    select('link', 'Where the card goes', LINK_OPTIONS),
    { name: 'article', label: 'Article', widget: 'relation', collection: 'articles', value_field: 'id', search_fields: ['id', 'en.title'], display_fields: ['en.title'], required: false,
      hint: 'Only used when "Where the card goes" is an article. If the article is later deleted, this card is quietly left out.' },
    select('icon', 'Icon', ICON_OPTIONS),
    select('tone', 'Color', TONE_OPTIONS),
    ...bilingual([
      text('title', 'Title'),
      longText('desc', 'Short description'),
      text('cta', 'Link text', 'For example "Read" or "See supplements".'),
    ]),
  ], 'The suggestions shown at the end. The page shows up to four, without repeating the same article or page.', { label_singular: 'card', summary: '{{fields.en.title}}', collapsed: true }),
]);

export default { pages: [quiz] };

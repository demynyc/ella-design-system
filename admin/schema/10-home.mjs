// Dashboard: Pages → Homepage  (content/pages/home.json, screens/Homepage.jsx, components/Blocks.jsx)
//
// The homepage is a list of sections. Jessica can drag them into a new order,
// hide or delete them, and add new ones from the "Add section" menu.
import { readFileSync } from 'node:fs';
import { bilingual, fileEntry, text, longText, optionalText, image, toggle, select, list, stringList, ROUTES, RICH_HINT, PARAS_HINT, URL_PATTERN } from './_helpers.mjs';

const categories = JSON.parse(readFileSync(new URL('../../content/settings/categories.json', import.meta.url), 'utf8')).categories || [];

// "Where does this button go?" — the same choices everywhere.
const TARGETS = [
  ...ROUTES.map((r) => ({ label: r.label + ' page', value: r.value })),
  ...categories.map((c) => ({ label: 'Articles about ' + c.en, value: 'category:' + c.key })),
  { label: 'The "Book a consultation" section on this page', value: 'book' },
  { label: 'Another website (type the address below)', value: 'link' },
];
const target = (name, label, hint, extra = {}) => select(name, label, TARGETS, hint || 'Where people go when they click it.', extra);
const link = (name) => optionalText(name, 'Other website address', 'Only used when "Another website" is picked above. Starts with https://', { pattern: URL_PATTERN });

const PHOTOS = [
  { label: 'Hands holding a flower', value: 'assets/photos/hands-flower.jpg' },
  { label: 'Portrait in the studio', value: 'assets/photos/portrait-studio.jpg' },
  { label: 'Portrait on a terrace', value: 'assets/photos/portrait-terrace.jpg' },
  { label: 'Calm, relaxed moment', value: 'assets/photos/calm-boho.jpg' },
  { label: 'Thoughtful moment', value: 'assets/photos/reflective.jpg' },
  { label: 'Cooking in the kitchen', value: 'assets/photos/nutrition-kitchen.jpg' },
  { label: 'Fresh greens', value: 'assets/photos/nutrition-greens.jpg' },
  { label: 'Exercising', value: 'assets/photos/exercise-situps.jpg' },
];
const photoPicker = (required = true) => select('photo', 'Photo from the site', PHOTOS, 'Pick one of the site\'s photos, or upload your own below.', { required });
const upload = () => image('image', 'Or upload your own photo', 'If you upload a photo here, it is used instead of the one picked above. Wide, bright photos work best.', { required: false });

const hide = () => toggle('hidden', 'Hide this section', 'Turn on to take the section off the page without deleting it.', { default: false, required: false });
const background = (withDefault = false) => select('background', 'Background', [
  ...(withDefault ? [{ label: 'As designed', value: 'default' }] : []),
  { label: 'Page background', value: 'page' },
  { label: 'Alternate (slightly different shade)', value: 'alternate' },
  { label: 'Card color', value: 'card' },
  { label: 'Dark band', value: 'dark' },
], 'The colors themselves are set in Settings → Colors & fonts.', { default: withDefault ? 'default' : 'page', required: false });

const ICONS = ['leaf', 'sparkle', 'dumbbell', 'apple', 'brain', 'droplet', 'heart', 'sun', 'moon', 'users', 'calendar', 'bookmark', 'mail', 'check']
  .map((v) => ({ label: v[0].toUpperCase() + v.slice(1), value: v }));
const TONES = [
  { label: 'Rose', value: 'rose' },
  { label: 'Sage', value: 'sage' },
  { label: 'Plum', value: 'plum' },
];
const ALIGN = [{ label: 'Left', value: 'left' }, { label: 'Centered', value: 'center' }];

// ---- Section types ----

const hero = {
  name: 'hero', label: 'Big photo header', widget: 'object', summary: '{{en.subtitle}}',
  hint: 'The first thing people see: a large photo, a headline and two buttons.',
  fields: [
    hide(),
    photoPicker(),
    upload(),
    target('primaryTarget', 'First button goes to'),
    link('primaryLink'),
    target('secondaryTarget', 'Second button goes to'),
    link('secondaryLink'),
    list('steps', 'Steps on the right', [
      target('target', 'Goes to'),
      link('link'),
      ...bilingual([text('label', 'Step text')]),
    ], 'The short path on the right side. Drag to reorder. 3 to 5 steps work best.', { label_singular: 'step', summary: '{{en.label}}' }),
    ...bilingual([
      stringList('headline', 'Headline', 'One line per item. Two short lines look best, for example "By women," and "for women." ' + RICH_HINT, { label_singular: 'line' }),
      longText('subtitle', 'Line under the headline', 'One sentence, about 10 to 15 words.'),
      text('primaryButton', 'First button text', '1 to 3 words. Leave empty to hide the button.', { required: false }),
      text('secondaryButton', 'Second button text', '1 to 3 words. Leave empty to hide the button.', { required: false }),
      text('stepsLabel', 'Name of the steps list (for screen readers)', 'Not shown on screen. Read aloud to people who use screen readers.'),
    ]),
  ],
};

const topics = {
  name: 'topics', label: 'Explore by topic', widget: 'object', summary: '{{en.eyebrow}}',
  hint: 'Topic cards that open the articles about each topic, plus a row of symptoms.',
  fields: [
    hide(),
    background(true),
    list('cards', 'Topic cards', [
      target('target', 'Opens', 'Pick "Articles about…" to show how many articles each topic has.'),
      link('link'),
      select('icon', 'Icon', ICONS),
      select('tone', 'Color', TONES),
      ...bilingual([text('label', 'Topic name')]),
    ], 'Drag to reorder.', { label_singular: 'topic card', summary: '{{en.label}}' }),
    toggle('showSymptoms', 'Show the "start with a symptom" row', 'Lists every symptom page as a button.', { default: true }),
    target('browseTarget', 'Bottom button goes to'),
    link('browseLink'),
    ...bilingual([
      text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
      text('title', 'Title', RICH_HINT),
      longText('intro', 'Text under the title'),
      text('symptomsHeading', 'Symptom row: heading'),
      text('symptomsText', 'Symptom row: text'),
      text('seeAll', 'Symptom row: "see all" button'),
      text('browseButton', 'Bottom button text', 'Leave empty to hide the button.', { required: false }),
      text('article', 'Word for one article', 'Used in "1 article".'),
      text('articles', 'Word for several articles', 'Used in "3 articles".'),
      text('supplements', 'Word for supplements', 'Used in "8 supplements".'),
      text('comingSoon', 'Text when a topic has no articles yet'),
    ]),
  ],
};

const checkin = {
  name: 'checkin', label: 'Check-in (quiz) banner', widget: 'object', summary: '{{en.title}}',
  hint: 'Invites people to take the 5-question check-in.',
  fields: [
    hide(),
    background(true),
    target('buttonTarget', 'Button goes to'),
    link('buttonLink'),
    ...bilingual([
      text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
      text('title', 'Title', RICH_HINT),
      longText('text', 'Text', '1 or 2 sentences.'),
      text('button', 'Button text', 'Leave empty to hide the button.', { required: false }),
      stringList('steps', 'Numbered steps', 'Short steps shown on the right. Numbers are added for you.', { label_singular: 'step' }),
      text('stepsLabel', 'Name of the steps list (for screen readers)', 'Not shown on screen.'),
    ]),
  ],
};

const consultation = {
  name: 'consultation', label: 'Book a consultation', widget: 'object', summary: '{{en.title}}',
  hint: 'The booking band. Its button opens the booking link from Settings → Contact & booking. Keep only one of these on the page.',
  fields: [
    hide(),
    ...bilingual([
      text('title', 'Title', RICH_HINT),
      longText('text', 'Text', 'One short line, for example "30 minutes, in English or Spanish."'),
      text('button', 'Button text'),
    ]),
  ],
};

const textBlock = {
  name: 'text', label: 'Text', widget: 'object', summary: '{{en.title}}',
  hint: 'A title and a few paragraphs. Good for a welcome note or an announcement.',
  fields: [
    hide(),
    background(),
    select('align', 'Text alignment', ALIGN, undefined, { default: 'left' }),
    target('buttonTarget', 'Button goes to', 'Only used if you write button text below.', { required: false }),
    link('buttonLink'),
    ...bilingual([
      optionalText('eyebrow', 'Small label above the title', 'Optional. Short, in capital letters.'),
      optionalText('title', 'Title', RICH_HINT),
      longText('body', 'Text', PARAS_HINT, { required: false }),
      optionalText('button', 'Button text', 'Optional. Leave empty for no button.'),
    ]),
  ],
};

const imageText = {
  name: 'imageText', label: 'Photo with text', widget: 'object', summary: '{{en.title}}',
  hint: 'A photo next to a title and text. Good for "About Jessica" or explaining a service.',
  fields: [
    hide(),
    background(),
    photoPicker(false),
    upload(),
    select('side', 'Photo side', [{ label: 'Photo on the left', value: 'left' }, { label: 'Photo on the right', value: 'right' }], 'On phones the photo is always on top.', { default: 'left' }),
    target('buttonTarget', 'Button goes to', 'Only used if you write button text below.', { required: false }),
    link('buttonLink'),
    ...bilingual([
      optionalText('imageAlt', 'Photo description', 'A few words describing the photo, read aloud to people who cannot see it.'),
      optionalText('eyebrow', 'Small label above the title', 'Optional. Short, in capital letters.'),
      optionalText('title', 'Title', RICH_HINT),
      longText('body', 'Text', PARAS_HINT, { required: false }),
      optionalText('button', 'Button text', 'Optional. Leave empty for no button.'),
    ]),
  ],
};

const quotes = {
  name: 'quotes', label: 'Quotes / testimonials', widget: 'object', summary: '{{en.title}}',
  hint: 'Kind words from women you have helped. Only use real quotes, with permission.',
  fields: [
    hide(),
    background(),
    ...bilingual([
      optionalText('eyebrow', 'Small label above the title', 'Optional. Short, in capital letters.'),
      optionalText('title', 'Title', RICH_HINT),
      list('quotes', 'Quotes', [
        longText('quote', 'Quote', '1 to 3 sentences.'),
        optionalText('name', 'Name', 'For example "María, 52". A first name is enough.'),
        optionalText('detail', 'Detail', 'Optional, for example a city.'),
      ], 'Drag to reorder.', { label_singular: 'quote', summary: '{{fields.name}}: {{fields.quote}}' }),
    ]),
  ],
};

const cta = {
  name: 'cta', label: 'Button banner', widget: 'object', summary: '{{en.title}}',
  hint: 'A colored band with a short message and one big button. Good for a newsletter, an event or a new article.',
  fields: [
    hide(),
    background(),
    target('buttonTarget', 'Button goes to'),
    link('buttonLink'),
    ...bilingual([
      optionalText('eyebrow', 'Small label above the title', 'Optional. Short, in capital letters.'),
      text('title', 'Title', RICH_HINT),
      longText('text', 'Text', 'Optional. One or two sentences. ' + RICH_HINT, { required: false }),
      text('button', 'Button text', '1 to 4 words.'),
    ]),
  ],
};

const faq = {
  name: 'faq', label: 'Questions & answers', widget: 'object', summary: '{{en.title}}',
  hint: 'Questions people can click to open the answer.',
  fields: [
    hide(),
    background(),
    ...bilingual([
      optionalText('eyebrow', 'Small label above the title', 'Optional. Short, in capital letters.'),
      optionalText('title', 'Title', RICH_HINT),
      longText('intro', 'Text under the title', 'Optional. ' + PARAS_HINT, { required: false }),
      list('items', 'Questions', [
        text('question', 'Question'),
        longText('answer', 'Answer', PARAS_HINT),
      ], 'Drag to reorder.', { label_singular: 'question', summary: '{{fields.question}}' }),
    ]),
  ],
};

const photo = {
  name: 'photo', label: 'Photo', widget: 'object', summary: '{{en.caption}}',
  hint: 'One large photo with an optional caption.',
  fields: [
    hide(),
    background(),
    photoPicker(false),
    upload(),
    select('size', 'Size', [{ label: 'Same width as the text', value: 'contained' }, { label: 'Edge to edge', value: 'full' }], undefined, { default: 'contained' }),
    ...bilingual([
      optionalText('alt', 'Photo description', 'A few words describing the photo, read aloud to people who cannot see it.'),
      optionalText('caption', 'Caption', 'Optional. Shown under the photo.'),
    ]),
  ],
};

export default {
  pages: [
    fileEntry('home', 'Homepage', 'content/pages/home.json', [
      {
        name: 'sections', label: 'Sections', label_singular: 'section', widget: 'list', typeKey: 'type',
        hint: 'Everything on the homepage, top to bottom. Drag sections to reorder them. Use "Add section" for a new one. Turn on "Hide this section" to take one off the page without losing it.',
        collapsed: true,
        types: [hero, topics, checkin, consultation, textBlock, imageText, quotes, cta, faq, photo],
      },
    ]),
  ],
};

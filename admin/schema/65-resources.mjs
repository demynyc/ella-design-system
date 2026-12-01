// Dashboard: Pages → Resources  (content/pages/resources.json, screens/Resources.jsx)
import { bilingual, fileEntry, text, longText, list, select, RICH_HINT } from './_helpers.mjs';

const TONES = [
  { label: 'Rose', value: 'rose' },
  { label: 'Sage green', value: 'sage' },
  { label: 'Plum', value: 'plum' },
];

export default {
  pages: [
    fileEntry('resources', 'Resources', 'content/pages/resources.json', bilingual([
      text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
      text('title', 'Page title', RICH_HINT),
      text('glossaryTitle', 'Glossary box: title', 'The box that links to the glossary.'),
      text('glossaryText', 'Glossary box: text'),
      list('groups', 'Groups of links', [
        text('title', 'Group title'),
        text('note', 'Short note under the title', RICH_HINT),
        select('tone', 'Color', TONES, 'The color of the line above the group.'),
        list('links', 'Links', [
          text('label', 'Name of the website'),
          text('desc', 'What she will find there', 'One short line.'),
          text('href', 'Web address', 'Starts with https://', { pattern: ['^https?://.+', 'Start with https://'] }),
        ], 'Drag to reorder.', { label_singular: 'link', summary: '{{fields.label}}' }),
      ], 'Drag to reorder groups. Each group is a topic with a few trusted links.', { label_singular: 'group', summary: '{{fields.title}}' }),
      longText('disclaimer', 'Note under the links', RICH_HINT),
      text('libraryButton', 'Button to the articles'),
    ])),
  ],
};

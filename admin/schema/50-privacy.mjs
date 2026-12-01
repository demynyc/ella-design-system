// Dashboard: Pages → Privacy  (content/pages/privacy.json, screens/Privacy.jsx)
import { bilingual, fileEntry, text, longText, list, RICH_HINT } from './_helpers.mjs';

export default {
  pages: [
    fileEntry('privacy', 'Privacy', 'content/pages/privacy.json', bilingual([
      text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
      text('title', 'Page title', RICH_HINT),
      list('sections', 'Sections', [
        text('heading', 'Heading'),
        longText('body', 'Text', RICH_HINT),
      ], 'Drag to reorder. Each section is a heading with a short paragraph.', { summary: '{{fields.heading}}', label_singular: 'section' }),
      text('contactLabel', 'Words before the email address', 'For example "Questions:". The email itself is set in Settings → Contact & booking.'),
      text('updated', 'Last updated note', 'For example "Updated October 2026". Leave empty to hide it.', { required: false }),
    ]), { description: 'The privacy note linked from the footer.' }),
  ],
};

// Dashboard: Pages → When to see a doctor (content/pages/urgent.json, screens/WhenToSeeDoctor.jsx)
// and Pages → Care on a budget (content/pages/budget.json, screens/CareOnBudget.jsx).
import { bilingual, fileEntry, text, longText, list, stringList, RICH_HINT, URL_PATTERN } from './_helpers.mjs';

const urgent = fileEntry('urgent', 'When to see a doctor', 'content/pages/urgent.json', bilingual([
  text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
  text('title', 'Page title', RICH_HINT),
  longText('intro', 'Intro under the title', RICH_HINT),
  text('emergencyHeading', 'Emergency box: heading', 'For example "Call 911 or go to the ER".'),
  stringList('emergencyItems', 'Emergency box: warning signs', 'One sign per item. Drag to reorder.', { label_singular: 'Warning sign' }),
  text('crisisHeading', 'Crisis box: heading'),
  longText('crisisText', 'Crisis box: text', RICH_HINT),
  text('crisisButton', 'Crisis box: button words', 'For example "Call 988".'),
  text('crisisPhone', 'Crisis box: phone number the button calls', 'Numbers only, for example 988.', { pattern: ['^[0-9+ ()-]+$', 'Numbers only, for example 988'] }),
  text('soonHeading', 'Appointment-soon box: heading'),
  stringList('soonItems', 'Appointment-soon box: warning signs', 'One sign per item. Drag to reorder.', { label_singular: 'Warning sign' }),
  text('footText', 'Bottom line: words before the link', 'For example "No insurance or doctor?". The link follows it.'),
  text('footLink', 'Bottom line: link to Care on a budget'),
]));

const budget = fileEntry('budget', 'Care on a budget', 'content/pages/budget.json', bilingual([
  text('eyebrow', 'Small label above the title', 'Short, in capital letters.'),
  text('title', 'Page title', RICH_HINT),
  longText('intro', 'Intro under the title', RICH_HINT),
  text('askLabel', 'Label above "ask your doctor" questions', 'Short, in capital letters.'),
  list('sections', 'Sections', [
    text('heading', 'Heading'),
    longText('body', 'Text', RICH_HINT),
    stringList('askItems', 'Questions to ask your doctor', 'Optional. One question per item.', { required: false, label_singular: 'Question' }),
    list('links', 'Links', [
      text('label', 'Link words', 'What the reader sees, for example "GoodRx (pharmacy coupons)".'),
      text('href', 'Web address', 'The full link, starting with https://', { pattern: URL_PATTERN }),
    ], 'Optional. Helpful websites for this section.', { required: false, label_singular: 'Link', summary: '{{fields.label}}' }),
  ], 'Drag to reorder. Each section is one way to save money on care.', { label_singular: 'Section', summary: '{{fields.heading}}' }),
  longText('footnote', 'Note at the bottom', RICH_HINT),
]));

export default { pages: [urgent, budget] };

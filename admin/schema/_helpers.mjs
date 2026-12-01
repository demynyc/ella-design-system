// Shared building blocks for the dashboard config (see scripts/admin.mjs).
//
// Content files keep both languages side by side: { "en": {...}, "es": {...} }.
// The dashboard shows them as two groups, "English" and "Español", with the
// same fields. We do not use the CMS's own translation mode on purpose: that
// mode adds machine-translation buttons, and every word on this site is
// written by a person.

// Both language halves of a bilingual file or block.
export function bilingual(fields, { hintEs } = {}) {
  return [
    { name: 'en', label: 'English', widget: 'object', collapsed: false, fields },
    { name: 'es', label: 'Español', widget: 'object', collapsed: false, fields, ...(hintEs ? { hint: hintEs } : {}) },
  ];
}

// Field shorthands. `hint` is shown under the field in the dashboard.
export const text = (name, label, hint, extra = {}) => ({ name, label, widget: 'string', ...(hint ? { hint } : {}), ...extra });
export const longText = (name, label, hint, extra = {}) => ({ name, label, widget: 'text', ...(hint ? { hint } : {}), ...extra });
export const optionalText = (name, label, hint, extra = {}) => text(name, label, hint, { required: false, ...extra });
// Web addresses must start with https:// (or mailto:/tel:): a bare "calendar.app.google/x"
// would point inside this site, and other schemes are unsafe.
export const URL_PATTERN = ['^(https?://|mailto:|tel:).+', 'Start with https:// (copy the address from your browser bar)'];
export const url = (name, label, hint, extra = {}) => ({ name, label, widget: 'string', pattern: URL_PATTERN, ...(hint ? { hint } : {}), ...extra });
export const image = (name, label, hint, extra = {}) => ({ name, label, widget: 'image', ...(hint ? { hint } : {}), ...extra });
export const toggle = (name, label, hint, extra = {}) => ({ name, label, widget: 'boolean', ...(hint ? { hint } : {}), ...extra });
export const number = (name, label, hint, extra = {}) => ({ name, label, widget: 'number', value_type: 'int', ...(hint ? { hint } : {}), ...extra });
export const select = (name, label, options, hint, extra = {}) => ({ name, label, widget: 'select', options, ...(hint ? { hint } : {}), ...extra });
export const color = (name, label, hint, extra = {}) => ({ name, label, widget: 'color', allowInput: true, ...(hint ? { hint } : {}), ...extra });
export const list = (name, label, fields, hint, extra = {}) => ({ name, label, widget: 'list', fields, ...(hint ? { hint } : {}), ...extra });
export const stringList = (name, label, hint, extra = {}) => ({ name, label, widget: 'list', field: { name: 'item', label: 'Item', widget: 'string' }, ...(hint ? { hint } : {}), ...extra });
export const group = (name, label, fields, hint, extra = {}) => ({ name, label, widget: 'object', fields, ...(hint ? { hint } : {}), ...extra });
// A field the dashboard keeps but does not show (ids that links depend on, etc.).
export const hidden = (name, extra = {}) => ({ name, widget: 'hidden', ...extra });

// Hint for any field that accepts the site's small text markup.
export const RICH_HINT = 'Put `*stars*` around words to make them italic, `**double stars**` for bold, and write `[link text](https://example.com)` for a link.';
export const PARAS_HINT = RICH_HINT + ' Leave a blank line between paragraphs.';

// The pages of the site, for "where does this button go?" menus.
export const ROUTES = [
  { label: 'Home', value: 'home' },
  { label: 'Articles', value: 'articles' },
  { label: 'Symptoms', value: 'symptoms' },
  { label: 'Supplements', value: 'supplements' },
  { label: 'Nutrition', value: 'nutrition' },
  { label: 'Resources', value: 'resources' },
  { label: 'Personal check-in (quiz)', value: 'quiz' },
  { label: 'Glossary', value: 'glossary' },
  { label: 'Care on a budget', value: 'budget' },
  { label: 'When to see a doctor', value: 'urgent' },
  { label: 'Privacy', value: 'privacy' },
];

// A JSON file shown under Pages or Settings. Sveltia rejects `description`
// on files, so `extra.description` is accepted for documentation and dropped.
export function fileEntry(name, label, file, fields, extra = {}) {
  const { description, ...rest } = extra;
  return { name, label, file, format: 'json', fields, ...rest };
}

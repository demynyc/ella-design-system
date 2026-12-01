// Symptom pages. One entry per symptom: why it happens, what helps, when to
// see a doctor.
// Words: content/symptoms/<id>.json, one file per symptom (dashboard: Symptoms).
// Each file holds both languages; getSymptoms(lang) returns one language's list
// in the shape the screens, header search and build have always used.

function ellaSymptomList() {
  const all = ellaContent('symptoms');
  return Array.isArray(all) ? all : [];
}

function ellaSymptomsFor(lang) {
  return ellaSymptomList().filter((x) => x && x.id).map((x) => {
    const t = x[lang] || x.en || {};
    const s = {
      id: x.id,
      name: t.name || '',
      tone: x.tone || 'rose',
      article: x.article || '',
    };
    if (x.showSupplements) s.supp = true;
    s.short = t.short || '';
    s.why = t.why || '';
    s.habits = Array.isArray(t.habits) ? t.habits : [];
    s.natural = Array.isArray(t.natural) ? t.natural : [];
    s.treatment = Array.isArray(t.treatment) ? t.treatment : [];
    s.doctor = Array.isArray(t.doctor) ? t.doctor : [];
    s.sources = Array.isArray(t.sources) ? t.sources : [];
    return s;
  });
}

const ELLA_SYMPTOMS = { en: ellaSymptomsFor('en'), es: ellaSymptomsFor('es') };

function getSymptoms(lang) { return ELLA_SYMPTOMS[lang] || ELLA_SYMPTOMS.en; }
window.ELLA_SYMPTOMS = ELLA_SYMPTOMS;
window.getSymptoms = getSymptoms;

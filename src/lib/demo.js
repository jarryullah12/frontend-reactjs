// Demo mode: Supabase .env mein set nahi ho to data browser ke localStorage mein rehta hai.
const K = {
  users: 'ishaat_demo_users',
  session: 'ishaat_demo_session',
  amads: 'ishaat_demo_daak_amads',
  rawangis: 'ishaat_demo_daak_rawangis',
  files: 'ishaat_demo_daftr_files',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function demoSeed() {
  if (!localStorage.getItem(K.users)) {
    write(K.users, [{ id: 'demo-user', name: 'ڈیمو صارف', email: 'demo@ishaat.local', password: 'demo123' }]);
  }
  if (!localStorage.getItem(K.amads)) {
    write(K.amads, [
      { id: 1, date: '2025-11-15', maqam: 'ربوہ', name: 'حافظ محمد احمد — ربوہ', detail: 'ماہنامہ اشاعت کے لیے مضمون موصول ہوا', file: null },
      { id: 2, date: '2025-11-18', maqam: 'لاہور', name: 'عبدالرحمٰن — لاہور', detail: 'کتاب کی اشاعت کی درخواست', file: null },
    ]);
  }
  if (!localStorage.getItem(K.rawangis)) {
    write(K.rawangis, [
      { id: 1, rawangi_no: '101', date: '2025-11-16', name: 'اشاعت آفس — ربوہ', file: null },
      { id: 2, rawangi_no: '102', date: '2025-11-19', name: 'بشیر احمد — کراچی', file: null },
    ]);
  }
  if (!localStorage.getItem(K.files)) {
    write(K.files, [
      { id: 1, date: '2025-11-18', file_name: 'اشاعت رجسٹر 2025', file: null },
    ]);
  }
}

export const demo = {
  K,
  read,
  write,
  nextId(rows) {
    return rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
  },
};

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('فائل پڑھی نہیں جا سکی'));
    reader.readAsDataURL(file);
  });
}

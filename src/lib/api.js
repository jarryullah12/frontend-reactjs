import { supabase, isSupabaseConfigured, BUCKET } from './supabase';
import { demo, demoSeed, fileToDataUrl } from './demo';
import { urduError } from './urdu';

const TABLES = {
  amad: 'daak_amads',
  rawangi: 'daak_rawangis',
  file: 'daftr_files',
};

const DEMO_KEYS = {
  amad: demo.K.amads,
  rawangi: demo.K.rawangis,
  file: demo.K.files,
};

function fail(error, fallback = 'کچھ غلط ہو گیا، دوبارہ کوشش کریں') {
  throw new Error(urduError(error?.message) || fallback);
}

/* ------------------------------- Auth ------------------------------- */

export async function getCurrentUser() {
  if (!isSupabaseConfigured) {
    demoSeed();
    return demo.read(demo.K.session, null);
  }
  const { data } = await supabase.auth.getSession();
  const u = data.session?.user;
  if (!u) return null;

  let name = u.user_metadata?.name || '';
  const { data: profile } = await supabase.from('profiles').select('name, email').eq('id', u.id).maybeSingle();
  if (profile?.name) name = profile.name;

  return { id: u.id, email: u.email, name };
}

export async function signIn(email, password) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) fail(error, 'ای میل یا پاس ورڈ غلط ہے');
    return getCurrentUser();
  }
  demoSeed();
  const users = demo.read(demo.K.users, []);
  const user = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
  );
  if (!user) throw new Error('ای میل یا پاس ورڈ غلط ہے');
  demo.write(demo.K.session, { id: user.id, name: user.name, email: user.email });
  return { id: user.id, name: user.name, email: user.email };
}

export async function signUp({ name, email, password }) {
  if (isSupabaseConfigured) {
    const cleanEmail = email.trim();

    // Account seedha SQL se banta hai — koi confirmation email nahi jata,
    // is liye Supabase ki email rate limit bhi nahi lagti.
    const { error: rpcError } = await supabase.rpc('create_account', {
      p_email: cleanEmail,
      p_password: password,
      p_name: name || '',
    });

    if (rpcError) {
      const missing = /could not find the function|schema cache|does not exist/i.test(rpcError.message || '');
      if (missing) {
        throw new Error(
          'اکاؤنٹ نہیں بن سکا — Supabase کے SQL Editor میں supabase/signup-without-email.sql چلائیں (create_account فنکشن نہیں ملا)',
        );
      }
      fail(rpcError, 'اکاؤنٹ نہیں بن سکا');
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (signInError) fail(signInError, 'اکاؤنٹ بن گیا مگر لاگ ان نہیں ہو سکا');

    // Profile ka record (password ke sath) khud save kar dete hain
    try {
      const { data: authData } = await supabase.auth.getUser();
      const u = authData?.user;
      if (u) {
        await supabase.from('profiles').upsert({
          id: u.id,
          name: name || '',
          email: cleanEmail,
          password,
        });
      }
    } catch {
      // profile baad mein bhi ban sakta hai — signup ko na rokein
    }
    return;
  }
  demoSeed();
  const users = demo.read(demo.K.users, []);
  if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new Error('یہ ای میل پہلے سے رجسٹرڈ ہے');
  }
  const user = { id: 'u-' + Date.now(), name, email: email.trim(), password };
  demo.write(demo.K.users, [...users, user]);
  demo.write(demo.K.session, { id: user.id, name: user.name, email: user.email });
}

export async function signOut() {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
  } else {
    localStorage.removeItem(demo.K.session);
  }
}

// Email link ke baghair: email + naya password -> seedha password badal jata hai
// (Supabase mein iske liye public.reset_password() function hona chahiye — supabase/auth-fixes.sql)
export async function resetPassword(email, newPassword) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('reset_password', {
      p_email: email.trim(),
      p_new_password: newPassword,
    });
    if (error) fail(error, 'پاس ورڈ تبدیل نہیں ہو سکا');
    if (data === false) throw new Error('یہ ای میل رجسٹرڈ نہیں ہے');
    return;
  }
  demoSeed();
  const users = demo.read(demo.K.users, []);
  const i = users.findIndex((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (i === -1) throw new Error('یہ ای میل رجسٹرڈ نہیں ہے');
  users[i] = { ...users[i], password: newPassword };
  demo.write(demo.K.users, users);
}

// Forgot password: email do -> database se password nikal kar dikhao
export async function getPassword(email) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('get_password', { p_email: email.trim() });
    if (error) fail(error, 'پاس ورڈ نہیں مل سکا');
    if (!data) throw new Error('یہ ای میل رجسٹرڈ نہیں ہے');
    return data;
  }
  demoSeed();
  const users = demo.read(demo.K.users, []);
  const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u) throw new Error('یہ ای میل رجسٹرڈ نہیں ہے');
  return u.password;
}

export async function updatePassword(password) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) fail(error);
    return;
  }
  demoSeed();
  const session = demo.read(demo.K.session, null);
  if (!session) throw new Error('لاگ ان نہیں ہیں');
  const users = demo.read(demo.K.users, []).map((u) =>
    u.id === session.id ? { ...u, password } : u,
  );
  demo.write(demo.K.users, users);
}

export async function updateProfile({ id, name, email, password }) {
  if (isSupabaseConfigured) {
    const profilePatch = {};
    if (name) profilePatch.name = name;
    if (password) profilePatch.password = password;
    if (Object.keys(profilePatch).length) {
      const { error } = await supabase.from('profiles').update(profilePatch).eq('id', id);
      if (error) fail(error);
    }
    const patch = {};
    if (email) patch.email = email;
    if (password) patch.password = password;
    if (Object.keys(patch).length) {
      const { error } = await supabase.auth.updateUser(patch);
      if (error) fail(error);
    }
    return getCurrentUser();
  }
  demoSeed();
  const session = demo.read(demo.K.session, null);
  const users = demo.read(demo.K.users, []).map((u) =>
    u.id === session?.id ? { ...u, ...(name ? { name } : {}), ...(email ? { email } : {}), ...(password ? { password } : {}) } : u,
  );
  demo.write(demo.K.users, users);
  const me = users.find((u) => u.id === session?.id);
  if (me) demo.write(demo.K.session, { id: me.id, name: me.name, email: me.email });
  return me ? { id: me.id, name: me.name, email: me.email } : null;
}

/* ------------------------------ Files ------------------------------ */

async function uploadFile(kind, file) {
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
  const path = `${kind}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file);
  if (error) fail(error, 'فائل اپلوڈ نہیں ہو سکی');
  return path;
}

export function fileUrl(file) {
  if (!file) return null;
  if (file.startsWith('data:') || file.startsWith('http')) return file;
  if (!supabase) return file;
  return supabase.storage.from(BUCKET).getPublicUrl(file).data.publicUrl;
}

/* ------------------------------- CRUD ------------------------------ */

export async function listRows(kind) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from(TABLES[kind]).select('*').order('id', { ascending: true });
    if (error) fail(error, 'ڈیٹا لوڈ نہیں ہو سکا');
    return data || [];
  }
  demoSeed();
  return demo.read(DEMO_KEYS[kind], []);
}

export async function getRow(kind, id) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from(TABLES[kind]).select('*').eq('id', id).maybeSingle();
    if (error) fail(error);
    return data;
  }
  demoSeed();
  return demo.read(DEMO_KEYS[kind], []).find((r) => String(r.id) === String(id)) || null;
}

// Khali chhore hue khanon ko '' bana kar bhejte hain (Supabase ke not-null columns ke liye)
const BLANK_FIELDS = {
  amad: ['date', 'maqam', 'name', 'detail'],
  rawangi: ['date', 'rawangi_no', 'name'],
  file: ['date', 'file_name'],
};

function normalize(kind, payload) {
  const out = { ...payload };
  (BLANK_FIELDS[kind] || []).forEach((k) => {
    out[k] = out[k] == null ? '' : String(out[k]);
  });
  return out;
}

export async function createRow(kind, payload, file) {
  if (isSupabaseConfigured) {
    const row = normalize(kind, payload);
    if (file) row.file = await uploadFile(kind, file);
    const { error } = await supabase.from(TABLES[kind]).insert(row);
    if (error) fail(error, 'محفوظ نہیں ہو سکا');
    return;
  }
  demoSeed();
  const rows = demo.read(DEMO_KEYS[kind], []);
  const row = { ...normalize(kind, payload), id: demo.nextId(rows), file: null };
  if (file) row.file = await fileToDataUrl(file);
  demo.write(DEMO_KEYS[kind], [...rows, row]);
  return row;
}

export async function updateRow(kind, id, payload) {
  const data = normalize(kind, payload);
  if (isSupabaseConfigured) {
    const { error } = await supabase.from(TABLES[kind]).update(data).eq('id', id);
    if (error) fail(error, 'اپڈیٹ نہیں ہو سکا');
    return;
  }
  demoSeed();
  const rows = demo.read(DEMO_KEYS[kind], []).map((r) =>
    String(r.id) === String(id) ? { ...r, ...data } : r,
  );
  demo.write(DEMO_KEYS[kind], rows);
}

export async function deleteRow(kind, id) {
  if (isSupabaseConfigured) {
    const { data: row } = await supabase.from(TABLES[kind]).select('file').eq('id', id).maybeSingle();
    const { error } = await supabase.from(TABLES[kind]).delete().eq('id', id);
    if (error) fail(error, 'ڈیلیٹ نہیں ہو سکا');
    if (row?.file && !row.file.startsWith('http')) {
      await supabase.storage.from(BUCKET).remove([row.file]);
    }
    return;
  }
  demoSeed();
  const rows = demo.read(DEMO_KEYS[kind], []).filter((r) => String(r.id) !== String(id));
  demo.write(DEMO_KEYS[kind], rows);
}

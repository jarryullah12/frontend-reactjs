// Supabase / network ki English error messages ko Urdu mein badal dete hain.
const MAP = [
  [/invalid login credentials/i, 'ای میل یا پاس ورڈ غلط ہے'],
  [/email not confirmed/i, 'ای میل کی تصدیق نہیں ہوئی — Supabase میں ای میل کی تصدیق بند کریں'],
  [/user already registered|already been registered/i, 'یہ ای میل پہلے سے رجسٹرڈ ہے'],
  [/password should be at least (\d+)/i, 'پاس ورڈ کم از کم $1 حروف کا ہونا چاہیے'],
  [/weak password/i, 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے'],
  [/unable to validate email address/i, 'ای میل درست نہیں ہے'],
  [/email rate limit exceeded|over_email_send_rate_limit/i, 'بہت زیادہ کوششیں ہو گئیں — تھوڑی دیر بعد کوشش کریں'],
  [/user not found/i, 'یہ صارف موجود نہیں'],
  [/permission denied for table/i, 'ٹیبل تک اجازت نہیں — Supabase میں fix-permissions.sql چلائیں'],
  [/row-level security policy/i, 'رسائی کی پالیسی (RLS) اجازت نہیں دیتی'],
  [/duplicate key/i, 'یہ اندراج پہلے سے موجود ہے'],
  [/jwt expired|invalid jwt|refresh token/i, 'سیشن ختم ہو گیا — دوبارہ لاگ ان کریں'],
  [/invalid api key|no api key/i, 'Supabase کی چابی غلط یا غائب ہے'],
  [/failed to fetch|networkerror|load failed|network request failed/i, 'انٹرنیٹ یا سرور سے رابطہ نہیں ہو سکا'],
  [/violates not-null/i, 'کوئی ضروری خانہ خالی ہے'],
  [/bucket not found/i, 'فائل اسٹور کا بکس نہیں ملا — schema.sql دوبارہ چلائیں'],
  [/database error saving new user/i, 'اکاؤنٹ نہیں بن سکا — Supabase میں fix-signup.sql چلائیں'],
  [/signups not allowed/i, 'Supabase میں نئے اکاؤنٹس بند ہیں — Authentication میں Allow new users on کریں'],
  [/email address is invalid|invalid email/i, 'ای میل درست نہیں ہے'],
  [/anonymous sign-ins are disabled/i, 'Supabase میں anonymous sign-in بند ہے'],
  [/user already exists/i, 'یہ ای میل پہلے سے رجسٹرڈ ہے'],
  [/provider is not enabled/i, 'Supabase میں یہ لاگ ان طریقہ بند ہے'],
];

export function urduError(message) {
  if (!message) return '';
  for (const [re, ur] of MAP) {
    if (re.test(message)) return message.match(re) && ur.includes('$1') ? ur.replace('$1', message.match(re)[1]) : ur;
  }
  // Pehchan na ban sake to aam Urdu paighaam (English message UI mein na dikhe)
  return 'کچھ غلط ہو گیا — دوبارہ کوشش کریں';
}

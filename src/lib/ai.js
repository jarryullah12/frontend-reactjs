// AI search — Gemini API se rows mein se matching id nikalta hai.
// Jis row ki tasveer (file) hai, wo tasveer bhi Gemini ko bheji jati hai taake
// tasveer ke andar likha hua matn bhi talash mein aa sake.
import { fileUrl } from './api';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash';

export const isAiConfigured = Boolean(API_KEY);

const MAX_ROWS = 200;
const MAX_FIELD = 220;
const MAX_IMAGES = 8;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_RE = /\.(png|jpe?g|gif|webp|bmp)$/i;

const imageCache = new Map();

function isImageFile(file) {
  if (!file) return false;
  return IMAGE_RE.test(file) || file.startsWith('data:image');
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      resolve(url.slice(url.indexOf(',') + 1));
    };
    reader.onerror = () => reject(new Error('image read failed'));
    reader.readAsDataURL(blob);
  });
}

async function loadImagePart(file) {
  const url = fileUrl(file);
  if (!url) return null;
  if (imageCache.has(url)) return imageCache.get(url);

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith('image/') || blob.size > MAX_IMAGE_BYTES) return null;
    const part = { inline_data: { mime_type: blob.type, data: await blobToBase64(blob) } };
    imageCache.set(url, part);
    return part;
  } catch {
    return null;
  }
}

function buildPrompt(rows, columns, query, imageCount) {
  const data = rows.slice(0, MAX_ROWS).map((r) => {
    const o = { id: String(r.id) };
    columns.forEach((c) => {
      const v = r[c.key];
      o[c.label] = typeof v === 'string' ? v.slice(0, MAX_FIELD) : '';
    });
    return o;
  });

  const lines = [
    'آپ ایک اردو ڈیٹا بیس کے اندراجات تلاش کر رہے ہیں۔',
    `صارف کی تلاش: "${query}"`,
    'اندراجات (JSON):',
    JSON.stringify(data),
  ];

  if (imageCount > 0) {
    lines.push(
      `نیچے ${imageCount} تصاویر دی گئی ہیں۔ ہر تصویر سے پہلے اس کا id لکھا ہے۔`,
      'تصویر کے اندر لکھا ہوا متن بھی پڑھیں (خط، درخواست، دستاویز) اور اگر اس کا مضمون یا کوئی لفظ صارف کی تلاش سے میل کھاتا ہو تو اس کا id بھی شامل کریں۔',
    );
  }

  lines.push('جواب صرف JSON کی صورت میں دیں: {"ids": ["1", "2"]} — کوئی اور لفظ نہ لکھیں۔');
  return lines.join('\n');
}

export async function aiSearch(rows, columns, query) {
  if (!isAiConfigured) {
    throw new Error('اے آئی تلاش بند ہے — سیٹنگ فائل (.env) میں جیمنی کی چابی درج کریں');
  }
  if (!rows.length) return [];

  // Jin rows ki tasveer hai, unki tasveer bhi sath bhejte hain
  const imageRows = rows.filter((r) => isImageFile(r.file)).slice(0, MAX_IMAGES);
  const parts = [];
  const images = [];
  for (const r of imageRows) {
    const part = await loadImagePart(r.file);
    if (part) images.push({ id: String(r.id), part });
  }

  parts.push({ text: buildPrompt(rows, columns, query, images.length) });
  images.forEach(({ id, part }) => {
    parts.push({ text: `id: ${id}` });
    parts.push(part);
  });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'object',
            properties: { ids: { type: 'array', items: { type: 'string' } } },
            required: ['ids'],
          },
        },
      }),
    },
  );

  if (!res.ok) {
    throw new Error(`اے آئی سروس نے جواب نہیں دیا (${res.status})`);
  }

  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  let ids = [];
  try {
    const parsed = JSON.parse(text);
    ids = Array.isArray(parsed?.ids) ? parsed.ids.map(String) : [];
  } catch {
    throw new Error('اے آئی کا جواب سمجھ نہیں آیا، دوبارہ کوشش کریں');
  }

  const valid = new Set(rows.map((r) => String(r.id)));
  return ids.filter((id) => valid.has(id));
}

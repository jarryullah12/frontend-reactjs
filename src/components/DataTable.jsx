import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ImageModal from './ImageModal';
import { fileUrl } from '../lib/api';
import { aiSearch, isAiConfigured } from '../lib/ai';
import { PencilIcon, PlusIcon, SearchIcon, SparkleIcon, TrashIcon } from './Icons';

const IMAGE_RE = /\.(png|jpe?g|gif|webp|bmp|svg)$/i;

export function FileCell({ file }) {
  const [zoom, setZoom] = useState(false);
  const url = fileUrl(file);
  if (!url) return <span className="text-gray-400">—</span>;

  if (IMAGE_RE.test(file) || file.startsWith('data:image')) {
    return (
      <>
        <img
          src={url}
          alt="درخواست"
          className="h-16 w-16 cursor-pointer rounded border object-cover"
          onClick={() => setZoom(true)}
        />
        {zoom && <ImageModal src={url} onClose={() => setZoom(false)} />}
      </>
    );
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" className="text-[#667eea] underline">
      فائل دیکھیں
    </a>
  );
}

export default function DataTable({ columns, rows, searchKeys, editBase, onDelete, addTo, addLabel }) {
  const [q, setQ] = useState('');
  const [aiIds, setAiIds] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');

  const filtered = useMemo(() => {
    if (aiIds) return rows.filter((r) => aiIds.includes(String(r.id)));
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(term)),
    );
  }, [q, rows, searchKeys, aiIds]);

  function onQueryChange(e) {
    setQ(e.target.value);
    setAiIds(null);
    setAiError('');
  }

  async function onAiSearch(e) {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    setAiError('');
    setAiBusy(true);
    try {
      const ids = await aiSearch(rows, columns, query);
      setAiIds(ids);
    } catch (err) {
      setAiError(err.message || 'اے آئی تلاش ناکام ہو گئی');
      setAiIds(null);
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <div className="card p-4 md:p-6">
      {/* Opar wali patti: ginti, talash, nayi entry */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm font-bold text-gray-700">
          ٹوٹل انٹریز: <span className="text-[#667eea]">{filtered.length}</span>
          {aiIds && <span className="mr-2 rounded bg-[#667eea]/10 px-2 py-0.5 text-xs text-[#667eea]">اے آئی نتائج</span>}
        </p>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form onSubmit={onAiSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={q}
                onChange={onQueryChange}
                placeholder="تلاش کریں یا سوال لکھیں…"
                className="w-full rounded-lg border border-gray-300 py-1.5 pr-9 pl-3 text-sm outline-none focus:border-[#667eea] sm:w-64"
              />
            </div>
            <button
              type="submit"
              disabled={aiBusy}
              title={isAiConfigured ? 'اے آئی سے تلاش (تصویر کا متن بھی)' : 'سیٹنگ فائل (.env) میں جیمنی کی چابی درج کریں'}
              className="inline-flex items-center gap-1 rounded-lg bg-[#764ba2] px-3 py-1.5 text-sm font-bold text-white hover:bg-[#5f3d85] disabled:opacity-60"
            >
              <SparkleIcon className="h-4 w-4" />
              {aiBusy ? 'تلاش…' : 'اے آئی تلاش'}
            </button>
          </form>

          {addTo && (
            <Link
              to={addTo}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#667eea] px-3 py-1.5 text-sm font-bold text-white hover:bg-[#5a6fd8]"
            >
              <PlusIcon className="h-4 w-4" />
              {addLabel || 'نئی انٹری'}
            </Link>
          )}
        </div>
      </div>

      {aiError && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{aiError}</p>}

      {filtered.length === 0 ? (
        <div className="py-12 text-center text-gray-500">
          <p className="text-lg font-bold">کوئی ڈیٹا دستیاب نہیں</p>
          <p className="mt-1 text-sm">نئی انٹری شامل کرنے کے لیے «نئی انٹری» پر کلک کریں</p>
        </div>
      ) : (
        <>
          {/* Desktop: table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="brand-gradient text-white">
                  <th className="border border-gray-200 px-3 py-2 text-right font-bold">سیریل نمبر</th>
                  {columns.map((c) => (
                    <th key={c.key} className="border border-gray-200 px-3 py-2 text-right font-bold">
                      {c.label}
                    </th>
                  ))}
                  <th className="border border-gray-200 px-3 py-2 text-right font-bold">ایڈٹ</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => (
                  <tr key={row.id} className="odd:bg-white even:bg-gray-50 hover:bg-[#667eea]/10">
                    <td className="border border-gray-200 px-3 py-2 text-center">{i + 1}</td>
                    {columns.map((c) => (
                      <td key={c.key} className="border border-gray-200 px-3 py-2">
                        {c.render ? c.render(row) : row[c.key] || '—'}
                      </td>
                    ))}
                    <td className="border border-gray-200 px-3 py-2 whitespace-nowrap">
                      <Link
                        to={`${editBase}/${row.id}`}
                        className="ml-1 inline-flex items-center gap-1 rounded bg-emerald-500 px-2 py-1 text-xs text-white hover:bg-emerald-600"
                      >
                        <PencilIcon className="h-3.5 w-3.5" />
                        ایڈٹ
                      </Link>
                      <button
                        type="button"
                        onClick={() => onDelete(row)}
                        className="inline-flex items-center gap-1 rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-600"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                        ڈیلیٹ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: cards */}
          <ul className="space-y-3 md:hidden">
            {filtered.map((row, i) => (
              <li key={row.id} className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                <div className="mb-1 flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                  <span className="text-xs text-gray-400">#{i + 1}</span>
                  <span className="flex gap-2">
                    <Link
                      to={`${editBase}/${row.id}`}
                      className="inline-flex items-center gap-1 rounded bg-emerald-500 px-2 py-1 text-xs text-white"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      ایڈٹ
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      className="inline-flex items-center gap-1 rounded bg-red-500 px-2 py-1 text-xs text-white"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      ڈیلیٹ
                    </button>
                  </span>
                </div>
                <dl className="space-y-1">
                  {columns.map((c) => (
                    <div key={c.key} className="flex items-start justify-between gap-3 text-sm">
                      <dt className="shrink-0 text-gray-500">{c.label}</dt>
                      <dd className="text-left text-gray-800">
                        {c.render ? c.render(row) : row[c.key] || '—'}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

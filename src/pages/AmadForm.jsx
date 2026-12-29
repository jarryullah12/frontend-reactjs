import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Field, { inputClass } from '../components/Field';
import FilePicker from '../components/FilePicker';
import { createRow, getRow, updateRow } from '../lib/api';

const empty = { date: '', maqam: '', name: '', detail: '' };

export default function AmadForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    getRow('amad', id)
      .then((row) => {
        if (row) setForm({ date: row.date || '', maqam: row.maqam || '', name: row.name || '', detail: row.detail || '' });
      })
      .catch((e) => setError(e.message));
  }, [id, isEdit]);

  function set(k) {
    return (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isEdit) {
        await updateRow('amad', id, form);
      } else {
        await createRow('amad', form, file);
      }
      navigate('/amad/list');
    } catch (err) {
      setError(err.message || 'محفوظ نہیں ہو سکا');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title={isEdit ? 'ڈاک آمد ایڈٹ' : 'ڈاک آمد اندراج'} />
      <form onSubmit={onSubmit} className="card mx-auto max-w-3xl space-y-4 p-6">
        <h4 className="border-b pb-2 text-lg font-bold text-gray-700">معلومات</h4>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="تاریخ">
            <input type="date" value={form.date} onChange={set('date')} className={inputClass} />
          </Field>
          <Field label="مقام">
            <input type="text" value={form.maqam} onChange={set('maqam')} className={inputClass} placeholder="مقام درج کریں" />
          </Field>
        </div>

        <Field label="نام و پتہ مکتوب الیہ">
          <textarea value={form.name} onChange={set('name')} rows={3} className={inputClass} placeholder="مکتوب الیہ کا نام اور مکمل پتہ درج کریں" />
        </Field>

        <Field label="خلاصہ مضمون">
          <textarea value={form.detail} onChange={set('detail')} rows={5} className={inputClass} placeholder="مکتوب کے مضمون کا خلاصہ درج کریں" />
        </Field>

        {!isEdit && (
          <Field label="درخواست (تصویر)">
            <FilePicker file={file} onChange={setFile} accept="image/*" hint="گھر سے تصویر منتخب کریں یا سیدھا کیمرے سے کھینچیں — دونوں اختیار ہیں" />
          </Field>
        )}

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button type="submit" disabled={busy} className="rounded-lg bg-[#667eea] px-6 py-2.5 font-bold text-white hover:bg-[#5a6fd8] disabled:opacity-60">
            {busy ? 'محفوظ ہو رہا ہے…' : 'ڈیٹا محفوظ کریں'}
          </button>
          <button type="reset" onClick={() => { if (!isEdit) setForm(empty); setFile(null); }} className="rounded-lg bg-gray-500 px-6 py-2.5 font-bold text-white hover:bg-gray-600">
            صاف کریں
          </button>
        </div>
      </form>
    </div>
  );
}

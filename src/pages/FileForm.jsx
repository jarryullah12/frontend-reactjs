import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Field, { inputClass } from '../components/Field';
import FilePicker from '../components/FilePicker';
import { createRow, getRow, updateRow } from '../lib/api';

const empty = { date: '', file_name: '' };

export default function FileForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    getRow('file', id)
      .then((row) => {
        if (row) setForm({ date: row.date || '', file_name: row.file_name || '' });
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
        await updateRow('file', id, form);
      } else {
        await createRow('file', form, file);
      }
      navigate('/file/list');
    } catch (err) {
      setError(err.message || 'محفوظ نہیں ہو سکا');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title={isEdit ? 'دفتر فائل ایڈٹ' : 'دفتر فائل اندراج'} />
      <form onSubmit={onSubmit} className="card mx-auto max-w-3xl space-y-4 p-6">
        <h4 className="border-b pb-2 text-lg font-bold text-gray-700">معلومات</h4>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="تاریخ">
            <input type="date" value={form.date} onChange={set('date')} className={inputClass} />
          </Field>
          <Field label="فائل کا نام">
            <input type="text" value={form.file_name} onChange={set('file_name')} className={inputClass} placeholder="فائل کا نام درج کریں" />
          </Field>
        </div>

        {!isEdit && (
          <Field label="فائل (پی ڈی ایف، ورڈ یا تصویر)">
            <FilePicker
              file={file}
              onChange={setFile}
              accept=".pdf,.doc,.docx,image/*"
              hint="پی ڈی ایف/ورڈ منتخب کریں یا کیمرے سے کاغذ کی تصویر لے لیں — خالی بھی چھوڑ سکتے ہیں"
            />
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

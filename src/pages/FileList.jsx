import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import DataTable, { FileCell } from '../components/DataTable';
import { deleteRow, listRows } from '../lib/api';

const columns = [
  { key: 'date', label: 'تاریخ' },
  { key: 'file_name', label: 'فائل کا نام / خلاصہ مضمون' },
  { key: 'file', label: 'فائل (ورڈ / پی ڈی ایف)', render: (r) => <FileCell file={r.file} /> },
];

export default function FileList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      setRows(await listRows('file'));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(row) {
    if (!window.confirm('کیا آپ واقعی یہ اندراج ڈیلیٹ کرنا چاہتے ہیں؟')) return;
    try {
      await deleteRow('file', row.id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <PageHeader title="دفتر فائل فہرست" />
      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      {loading ? (
        <p className="text-center text-gray-500">لوڈ ہو رہا ہے…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          searchKeys={['date', 'file_name']}
          editBase="/file/edit"
          onDelete={handleDelete}
          addTo="/file/add"
          addLabel="نئی انٹری"
        />
      )}
    </div>
  );
}

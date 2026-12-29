import { useEffect, useRef, useState } from 'react';
import { CameraIcon, UploadIcon } from './Icons';

// File choose karne ke do tareeqe: gallery/file se, ya seedha mobile camera se.
export default function FilePicker({ file, onChange, accept = 'image/*', cameraAccept = 'image/*', hint }) {
  const pickRef = useRef(null);
  const camRef = useRef(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file || !file.type?.startsWith('image/')) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function picked(e) {
    const f = e.target.files?.[0] || null;
    onChange(f);
    e.target.value = '';
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => pickRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#667eea] px-4 py-2 text-sm font-bold text-white hover:bg-[#5a6fd8]"
        >
          <UploadIcon className="h-4 w-4" />
          فائل منتخب کریں
        </button>

        <button
          type="button"
          onClick={() => camRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#764ba2] px-4 py-2 text-sm font-bold text-white hover:bg-[#5f3d85]"
        >
          <CameraIcon className="h-4 w-4" />
          کیمرے سے تصویر لیں
        </button>

        <input ref={pickRef} type="file" accept={accept} onChange={picked} className="hidden" />
        <input
          ref={camRef}
          type="file"
          accept={cameraAccept}
          capture="environment"
          onChange={picked}
          className="hidden"
        />
      </div>

      {file ? (
        <div className="mt-3 flex items-center gap-3">
          {preview && <img src={preview} alt="منتخب تصویر" className="h-16 w-16 rounded border object-cover" />}
          <span className="text-sm text-gray-600">{file.name}</span>
          <button type="button" onClick={() => onChange(null)} className="text-sm text-red-600 underline">
            ہٹائیں
          </button>
        </div>
      ) : (
        <p className="mt-2 text-xs text-gray-500">{hint || 'کوئی فائل منتخب نہیں — خالی بھی چھوڑ سکتے ہیں'}</p>
      )}
    </div>
  );
}

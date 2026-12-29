import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from './Icons';

// Password field jiske sath eye button (dikhana / chhupana)
export default function PasswordInput({ id, value, onChange, placeholder, autoComplete, className, required = true }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className={`${className || ''} pl-11`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'پاس ورڈ چھپائیں' : 'پاس ورڈ دکھائیں'}
        title={show ? 'پاس ورڈ چھپائیں' : 'پاس ورڈ دکھائیں'}
        className="absolute left-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-gray-500 hover:text-[#667eea]"
      >
        {show ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
      </button>
    </div>
  );
}

import { useRef } from 'react';

export const OtpInput = ({ value, onChange, length = 6, disabled = false }) => {
  const inputsRef = useRef([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  const updateDigit = (idx, char) => {
    const next = [...digits];
    next[idx] = char;
    onChange(next.join(''));
  };

  const handleChange = (idx, e) => {
    const val = e.target.value.replace(/\D/g, '');
    if (!val) {
      updateDigit(idx, '');
      return;
    }
    if (val.length > 1) {
      const sliced = val.slice(0, length).split('');
      const merged = Array.from({ length }, (_, i) => sliced[i] || digits[i] || '');
      onChange(merged.join(''));
      const focusIdx = Math.min(sliced.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }
    updateDigit(idx, val);
    if (idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => (inputsRef.current[idx] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`OTP digit ${idx + 1}`}
          className="h-12 w-11 rounded-2xl border-2 border-slate-200 bg-white text-center font-display text-xl font-bold text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 sm:h-14 sm:w-12 dark:border-emerald-800/60 dark:bg-[#0b1510] dark:text-white dark:focus:border-emerald-400"
        />
      ))}
    </div>
  );
};

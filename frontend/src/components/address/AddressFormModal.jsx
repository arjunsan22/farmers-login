import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { Modal } from '../ui/Modal';

const EMPTY_FORM = {
  name: '',
  Houseno: '',
  StreetMark: '',
  city: '',
  state: '',
  pincode: '',
  Phone: '',
  SecondPhone: '',
};

export const AddressFormModal = ({ isOpen, onClose, initialAddress = null, onSaved }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialAddress) {
      setForm({
        name: initialAddress.name || '',
        Houseno: initialAddress.Houseno || '',
        StreetMark: initialAddress.StreetMark || '',
        city: initialAddress.city || '',
        state: initialAddress.state || '',
        pincode: String(initialAddress.pincode || ''),
        Phone: initialAddress.Phone || '',
        SecondPhone: initialAddress.SecondPhone || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [initialAddress, isOpen]);

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Full name is required';
    if (!form.Houseno.trim()) next.Houseno = 'House/Building number is required';
    if (form.city.trim().length < 2) next.city = 'City is required';
    if (form.state.trim().length < 2) next.state = 'State is required';
    if (!/^\d{6}$/.test(form.pincode.trim())) next.pincode = 'Pincode must be 6 digits';
    if (!/^\d{10}$/.test(form.Phone.trim())) next.Phone = 'Phone must be 10 digits';
    if (!/^\d{10}$/.test(form.SecondPhone.trim())) next.SecondPhone = 'Alternate phone must be 10 digits';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        Houseno: form.Houseno.trim(),
        StreetMark: form.StreetMark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: Number(form.pincode.trim()),
        Phone: form.Phone.trim(),
        SecondPhone: form.SecondPhone.trim(),
      };

      const res = initialAddress
        ? await api.put(`/user/addresses/${initialAddress._id}`, payload)
        : await api.post('/user/addresses', payload);

      toast.success(initialAddress ? 'Address updated!' : 'Address added!');
      onSaved?.(res.data.address);
      onClose?.();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save address'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialAddress ? 'Edit Delivery Address' : 'Add Delivery Address'}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Recipient Name"
            value={form.name}
            onChange={(v) => setForm((f) => ({ ...f, name: v }))}
            error={errors.name}
          />
          <Input
            label="House / Building No."
            value={form.Houseno}
            onChange={(v) => setForm((f) => ({ ...f, Houseno: v }))}
            error={errors.Houseno}
          />
        </div>
        <Input
          label="Street / Landmark (Optional)"
          value={form.StreetMark}
          onChange={(v) => setForm((f) => ({ ...f, StreetMark: v }))}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="City"
            value={form.city}
            onChange={(v) => setForm((f) => ({ ...f, city: v }))}
            error={errors.city}
          />
          <Input
            label="State"
            value={form.state}
            onChange={(v) => setForm((f) => ({ ...f, state: v }))}
            error={errors.state}
          />
          <Input
            label="Pincode"
            value={form.pincode}
            onChange={(v) => setForm((f) => ({ ...f, pincode: v.replace(/\D/g, '').slice(0, 6) }))}
            error={errors.pincode}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Phone Number"
            value={form.Phone}
            onChange={(v) => setForm((f) => ({ ...f, Phone: v.replace(/\D/g, '').slice(0, 10) }))}
            error={errors.Phone}
          />
          <Input
            label="Alternate Phone"
            value={form.SecondPhone}
            onChange={(v) => setForm((f) => ({ ...f, SecondPhone: v.replace(/\D/g, '').slice(0, 10) }))}
            error={errors.SecondPhone}
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : initialAddress ? 'Update Address' : 'Save Address'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold dark:border-emerald-800"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
};

const Input = ({ label, value, onChange, error }) => (
  <div>
    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
      {label}
    </label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
    />
    {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
  </div>
);

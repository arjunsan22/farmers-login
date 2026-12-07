import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  KeyRound,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  Shield,
  Sprout,
  Trash2,
  User as UserIcon,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProfileImage } from '../lib/media';
import { EMAIL_REGEX, NAME_REGEX, PASSWORD_REGEX, PHONE_REGEX } from '../lib/validation';
import { useAuth } from '../context/AuthContext';
import { AddressFormModal } from '../components/address/AddressFormModal';
import { Modal } from '../components/ui/Modal';
import { OtpInput } from '../components/ui/OtpInput';

export const ProfilePage = () => {
  const { setUser } = useAuth();
  const [tab, setTab] = useState('profile'); // profile | addresses | security | farmer
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [editForm, setEditForm] = useState({ firstname: '', lastname: '', phone: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Address modal state
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [deleteAddressTarget, setDeleteAddressTarget] = useState(null);

  // Security OTP state (email | password)
  const [securityMode, setSecurityMode] = useState(null);
  const [secStep, setSecStep] = useState(1); // 1: send, 2: otp, 3: new value
  const [secOtp, setSecOtp] = useState('');
  const [changeToken, setChangeToken] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secBusy, setSecBusy] = useState(false);

  // Farmer application state
  const [farmerForm, setFarmerForm] = useState({
    farmName: '',
    district: '',
    location: '',
    yearsOfExperience: '',
  });
  const [certFile, setCertFile] = useState(null);
  const [applyingFarmer, setApplyingFarmer] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/user/profile');
      setProfile(data.user);
      setAddresses(data.addresses || []);
      setEditForm({
        firstname: data.user.firstname || '',
        lastname: data.user.lastname || '',
        phone: data.user.phone ? String(data.user.phone) : '',
      });
      setFarmerForm({
        farmName: data.user.farmName || '',
        district: data.user.district || '',
        location: data.user.location || '',
        yearsOfExperience: data.user.yearsOfExperience != null ? String(data.user.yearsOfExperience) : '',
      });
      setUser(data.user);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load profile'));
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!NAME_REGEX.test(editForm.firstname.trim()) || !NAME_REGEX.test(editForm.lastname.trim())) {
      toast.error('First and last names must contain only letters');
      return;
    }
    if (editForm.phone.trim() && !PHONE_REGEX.test(editForm.phone.trim())) {
      toast.error('Phone number must be 10 digits');
      return;
    }

    setSavingProfile(true);
    try {
      const fd = new FormData();
      fd.append('firstname', editForm.firstname.trim());
      fd.append('lastname', editForm.lastname.trim());
      if (editForm.phone.trim()) fd.append('phone', editForm.phone.trim());
      if (avatarFile) fd.append('userImage', avatarFile);

      const { data } = await api.patch('/user/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data.user);
      setUser(data.user);
      setAvatarFile(null);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteAddressTarget) return;
    try {
      await api.delete(`/user/addresses/${deleteAddressTarget._id}`);
      setAddresses((prev) => prev.filter((a) => a._id !== deleteAddressTarget._id));
      toast.success('Address removed');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to remove address'));
    } finally {
      setDeleteAddressTarget(null);
    }
  };

  const startSecurityFlow = async (mode) => {
    setSecurityMode(mode);
    setSecStep(1);
    setSecOtp('');
    setChangeToken('');
    setNewEmail('');
    setNewPassword('');
    setConfirmPassword('');
    setSecBusy(true);
    try {
      const endpoint =
        mode === 'email' ? '/user/security/email/send-otp' : '/user/security/password/send-otp';
      const { data } = await api.post(endpoint);
      toast.success(data.message);
      setSecStep(2);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send OTP'));
      setSecurityMode(null);
    } finally {
      setSecBusy(false);
    }
  };

  const handleVerifySecurityOtp = async (e) => {
    e.preventDefault();
    if (secOtp.length !== 6) {
      toast.error('Enter the 6-digit OTP');
      return;
    }
    setSecBusy(true);
    try {
      const endpoint =
        securityMode === 'email'
          ? '/user/security/email/verify-otp'
          : '/user/security/password/verify-otp';
      const { data } = await api.post(endpoint, { otp: secOtp });
      setChangeToken(data.changeToken);
      setSecStep(3);
      toast.success('OTP verified!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid OTP'));
    } finally {
      setSecBusy(false);
    }
  };

  const handleConfirmSecurityUpdate = async (e) => {
    e.preventDefault();
    setSecBusy(true);
    try {
      if (securityMode === 'email') {
        if (!EMAIL_REGEX.test(newEmail.trim())) {
          toast.error('Enter a valid email address');
          setSecBusy(false);
          return;
        }
        const { data } = await api.post('/user/security/email/confirm', {
          newEmail: newEmail.trim().toLowerCase(),
          changeToken,
        });
        setProfile(data.user);
        setUser(data.user);
        toast.success('Email updated successfully!');
      } else {
        if (!PASSWORD_REGEX.test(newPassword)) {
          toast.error('Password must be 8+ chars with letters, numbers & a symbol');
          setSecBusy(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          toast.error('Passwords do not match');
          setSecBusy(false);
          return;
        }
        await api.post('/user/security/password/confirm', {
          changeToken,
          newPassword,
          confirmPassword,
        });
        toast.success('Password updated successfully!');
      }
      setSecurityMode(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Update failed'));
    } finally {
      setSecBusy(false);
    }
  };

  const handleFarmerSubmit = async (e) => {
    e.preventDefault();
    if (!farmerForm.farmName.trim() || !farmerForm.district.trim() || !farmerForm.location.trim()) {
      toast.error('Please fill all farm details');
      return;
    }
    if (!certFile && !profile?.certificate) {
      toast.error('Please upload your farming certificate');
      return;
    }

    setApplyingFarmer(true);
    try {
      const fd = new FormData();
      fd.append('farmName', farmerForm.farmName.trim());
      fd.append('district', farmerForm.district.trim());
      fd.append('location', farmerForm.location.trim());
      fd.append('yearsOfExperience', farmerForm.yearsOfExperience || '0');
      if (certFile) fd.append('certificate', certFile);

      const { data } = await api.post('/farmer/register', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      await loadProfile();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit farmer application'));
    } finally {
      setApplyingFarmer(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header Banner */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-6 rounded-[2rem] border border-emerald-200/70 bg-gradient-to-r from-emerald-700 to-teal-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-center gap-4">
          <img
            src={avatarPreview || resolveProfileImage(profile.userImage)}
            alt={profile.firstname}
            className="h-20 w-20 rounded-2xl border-2 border-white/40 object-cover shadow"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                {profile.firstname} {profile.lastname}
              </h1>
              {profile.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold backdrop-blur">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified Farmer
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-emerald-100/90">{profile.email}</p>
            {profile.referralCode && (
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(profile.referralCode);
                  toast.success(`Referral code copied: ${profile.referralCode}`);
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-bold hover:bg-white/25"
              >
                Referral: {profile.referralCode} <Copy className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold backdrop-blur hover:bg-white/25"
          >
            <Package className="h-4 w-4" /> Orders
          </Link>
          <Link
            to="/wallet"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold backdrop-blur hover:bg-white/25"
          >
            <Wallet className="h-4 w-4" /> Wallet (₹{profile.wallet || 0})
          </Link>
          <Link
            to="/chats"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold backdrop-blur hover:bg-white/25"
          >
            <MessageCircle className="h-4 w-4" /> Chats
          </Link>
          {profile.isVerified && (
            <Link
              to="/farmer"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              <Sprout className="h-4 w-4" /> Farmer Portal
            </Link>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'profile', label: 'Edit Profile', icon: UserIcon },
          { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
          { id: 'security', label: 'Email & Password', icon: Shield },
          { id: 'farmer', label: 'Farmer Account', icon: Sprout },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-emerald-800/60 dark:bg-[#0f1b14] dark:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl space-y-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-emerald-800/40 dark:bg-[#0f1b14]"
        >
          <h2 className="font-display text-xl font-bold">Personal Information</h2>

          <div className="flex items-center gap-4">
            <img
              src={avatarPreview || resolveProfileImage(profile.userImage)}
              alt="Preview"
              className="h-16 w-16 rounded-2xl object-cover"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300">
              <Camera className="h-4 w-4" /> Change Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAvatarFile(file);
                    setAvatarPreview(URL.createObjectURL(file));
                  }
                }}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">First Name</label>
              <input
                type="text"
                value={editForm.firstname}
                onChange={(e) => setEditForm((f) => ({ ...f, firstname: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Last Name</label>
              <input
                type="text"
                value={editForm.lastname}
                onChange={(e) => setEditForm((f) => ({ ...f, lastname: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Phone Number</label>
            <input
              type="tel"
              value={editForm.phone}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-2xl bg-emerald-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-700 disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {tab === 'addresses' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-emerald-800/40 dark:bg-[#0f1b14]">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Saved Addresses</h2>
            <button
              type="button"
              onClick={() => {
                setEditingAddress(null);
                setAddressModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" /> Add Address
            </button>
          </div>

          {addresses.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No saved addresses yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-emerald-900/50"
                >
                  <div className="flex items-start justify-between">
                    <h3 className="font-display font-bold">{addr.name}</h3>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddress(addr);
                          setAddressModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-emerald-950"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteAddressTarget(addr)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {addr.Houseno}
                    {addr.StreetMark ? `, ${addr.StreetMark}` : ''}, {addr.city}, {addr.state} -{' '}
                    {addr.pincode}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Phone: {addr.Phone} | Alt: {addr.SecondPhone}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'security' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <Mail className="mb-3 h-7 w-7 text-emerald-600" />
            <h3 className="font-display text-lg font-bold">Change Email Address</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Current email: <strong>{profile.email}</strong>
            </p>
            <button
              type="button"
              onClick={() => startSecurityFlow('email')}
              className="mt-5 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Verify &amp; Change Email
            </button>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <KeyRound className="mb-3 h-7 w-7 text-emerald-600" />
            <h3 className="font-display text-lg font-bold">Change Password</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Verify via OTP sent to your registered email before setting a new password.
            </p>
            <button
              type="button"
              onClick={() => startSecurityFlow('password')}
              className="mt-5 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Verify &amp; Change Password
            </button>
          </div>
        </div>
      )}

      {tab === 'farmer' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-emerald-800/40 dark:bg-[#0f1b14]">
          {profile.isVerified ? (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Your Farmer Account is Verified!
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Farm: <strong>{profile.farmName}</strong> &bull; {profile.location}, {profile.district}
              </p>
              <Link
                to="/farmer"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <Sprout className="h-4 w-4" /> Open Farmer Portal (Products &amp; Orders)
              </Link>
            </div>
          ) : (
            <form onSubmit={handleFarmerSubmit} className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold">Apply as a Verified Farmer</h2>
                {profile.isFarmerApplyed && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    <Clock className="h-3.5 w-3.5" /> Application Pending Review
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Submit your farm details and agricultural certificate for admin approval to sell produce directly.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Farm Name"
                  value={farmerForm.farmName}
                  onChange={(e) => setFarmerForm((f) => ({ ...f, farmName: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
                />
                <input
                  type="text"
                  placeholder="District"
                  value={farmerForm.district}
                  onChange={(e) => setFarmerForm((f) => ({ ...f, district: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Location / Village"
                  value={farmerForm.location}
                  onChange={(e) => setFarmerForm((f) => ({ ...f, location: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Years of Experience"
                  value={farmerForm.yearsOfExperience}
                  onChange={(e) =>
                    setFarmerForm((f) => ({ ...f, yearsOfExperience: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                  Farming Certificate (Image or PDF)
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setCertFile(e.target.files?.[0] || null)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-sm dark:border-emerald-800/60 dark:bg-[#09120d]"
                />
              </div>
              <button
                type="submit"
                disabled={applyingFarmer}
                className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {applyingFarmer
                  ? 'Submitting...'
                  : profile.isFarmerApplyed
                    ? 'Update Application'
                    : 'Submit Farmer Application'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Address Modal */}
      <AddressFormModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        initialAddress={editingAddress}
        onSaved={loadProfile}
      />

      {/* Delete Address Confirmation */}
      <Modal
        isOpen={Boolean(deleteAddressTarget)}
        onClose={() => setDeleteAddressTarget(null)}
        title="Delete Address?"
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Delete address for <strong>{deleteAddressTarget?.name}</strong>?
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleDeleteAddress}
            className="flex-1 rounded-full bg-rose-600 py-2.5 text-sm font-bold text-white"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => setDeleteAddressTarget(null)}
            className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-semibold dark:border-emerald-800"
          >
            Cancel
          </button>
        </div>
      </Modal>

      {/* Security OTP Modal */}
      <Modal
        isOpen={Boolean(securityMode)}
        onClose={() => setSecurityMode(null)}
        title={securityMode === 'email' ? 'Change Email Address' : 'Change Password'}
        maxWidth="max-w-md"
      >
        {secStep === 2 && (
          <form onSubmit={handleVerifySecurityOtp} className="space-y-5 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Enter the 6-digit OTP sent to <strong>{profile.email}</strong>
            </p>
            <OtpInput value={secOtp} onChange={setSecOtp} />
            <button
              type="submit"
              disabled={secBusy || secOtp.length !== 6}
              className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {secBusy ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        )}

        {secStep === 3 && (
          <form onSubmit={handleConfirmSecurityUpdate} className="space-y-4">
            {securityMode === 'email' ? (
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Enter new email address"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
              />
            ) : (
              <>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New strong password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
                />
              </>
            )}
            <button
              type="submit"
              disabled={secBusy}
              className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {secBusy ? 'Updating...' : 'Save Changes'}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

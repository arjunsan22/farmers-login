import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  PlusCircle,
  Wallet as WalletIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { loadRazorpayScript } from '../lib/razorpay';
import { useAuth } from '../context/AuthContext';

export const WalletPage = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState({
    balance: 0,
    transactions: [],
    currentPage: 1,
    totalPages: 1,
    referralCode: '',
    razorpayKeyId: '',
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Wallet top-up');
  const [adding, setAdding] = useState(false);

  const fetchWallet = useCallback(async (pageNum = page) => {
    setLoading(true);
    try {
      const { data } = await api.get('/wallet', { params: { page: pageNum, limit: 6 } });
      setWallet(data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load wallet'));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchWallet(page);
  }, [page, fetchWallet]);

  const handleAddMoney = async (e) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric < 1 || numeric > 100000) {
      toast.error('Please enter an amount between ₹1 and ₹1,00,000');
      return;
    }

    setAdding(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error('Could not load Razorpay checkout');
        setAdding(false);
        return;
      }

      const { data } = await api.post('/wallet/razorpay-order', { amount: numeric });
      const rzp = new window.Razorpay({
        key: wallet.razorpayKeyId,
        amount: data.order.amount,
        currency: 'INR',
        name: 'Farmers Login Wallet',
        description: description.trim() || 'Wallet Top-Up',
        order_id: data.order.id,
        prefill: {
          name: `${user?.firstname || ''} ${user?.lastname || ''}`.trim(),
          email: user?.email || '',
        },
        theme: { color: '#059669' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/wallet/razorpay-verify', {
              ...response,
              description: description.trim() || 'Wallet top-up',
            });
            toast.success(verifyRes.data.message);
            setAmount('');
            fetchWallet(1);
            setPage(1);
          } catch (err) {
            toast.error(getErrorMessage(err, 'Failed to verify payment'));
          } finally {
            setAdding(false);
          }
        },
        modal: {
          ondismiss: () => setAdding(false),
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not initiate wallet top-up'));
      setAdding(false);
    }
  };

  const handleCopyReferral = async () => {
    if (!wallet.referralCode) return;
    await navigator.clipboard.writeText(wallet.referralCode);
    toast.success(`Referral code copied: ${wallet.referralCode}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-8 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
        My Wallet &amp; Rewards
      </h1>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Balance + Add Money + Referral */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[2rem] bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-7 text-white shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                Available Balance
              </span>
              <WalletIcon className="h-6 w-6 text-emerald-300" />
            </div>
            <p className="mt-3 font-display text-4xl font-extrabold">
              ₹{Number(wallet.balance || 0).toLocaleString()}
            </p>
            <p className="mt-2 text-xs text-emerald-100/80">
              Use wallet balance for instant checkout or receive order refunds &amp; farmer sales.
            </p>
          </div>

          {/* Add Money Form */}
          <form
            onSubmit={handleAddMoney}
            className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]"
          >
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <PlusCircle className="h-5 w-5 text-emerald-600" /> Add Money via Razorpay
            </h2>

            <div className="flex gap-2">
              {[100, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className="flex-1 rounded-xl border border-emerald-500/30 bg-emerald-50/70 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  +₹{preset}
                </button>
              ))}
            </div>

            <input
              type="number"
              min="1"
              max="100000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount (₹)"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Note (optional)"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
            <button
              type="submit"
              disabled={adding}
              className="w-full rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-700 disabled:opacity-60"
            >
              {adding ? 'Opening Razorpay...' : 'Add Funds'}
            </button>
          </form>

          {wallet.referralCode && (
            <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6 dark:border-amber-900/40 dark:bg-amber-950/20">
              <div className="flex items-center gap-2 font-display text-base font-bold text-amber-900 dark:text-amber-300">
                <Gift className="h-5 w-5" /> Invite &amp; Earn ₹200
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Share your referral code with friends. Both of you receive ₹200 wallet bonus!
              </p>
              <button
                type="button"
                onClick={handleCopyReferral}
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-400 bg-white px-4 py-2 font-mono text-sm font-bold text-amber-800 hover:bg-amber-100 dark:bg-[#09120d] dark:text-amber-300"
              >
                {wallet.referralCode} <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Transactions */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <h2 className="mb-5 font-display text-xl font-bold text-slate-900 dark:text-white">
              Transaction History
            </h2>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100 dark:bg-emerald-950/40" />
                ))}
              </div>
            ) : wallet.transactions?.length === 0 ? (
              <p className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                No wallet transactions yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-emerald-900/50">
                {wallet.transactions.map((tx, idx) => {
                  const isCredit = tx.type === 'credit';
                  return (
                    <div key={tx._id || idx} className="flex items-center justify-between gap-4 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                            isCredit
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="h-5 w-5" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {tx.description || (isCredit ? 'Wallet Credit' : 'Wallet Debit')}
                          </p>
                          <p className="text-xs text-slate-400">
                            {new Date(tx.date).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-display text-base font-extrabold ${
                          isCredit
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isCredit ? '+' : '-'}₹{Number(tx.amount || 0).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {wallet.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex h-9 items-center gap-1 rounded-full border border-slate-200 px-3.5 text-xs font-semibold disabled:opacity-40 dark:border-emerald-800"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </button>
                <span className="text-xs font-bold">
                  Page {page} / {wallet.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= wallet.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex h-9 items-center gap-1 rounded-full border border-slate-200 px-3.5 text-xs font-semibold disabled:opacity-40 dark:border-emerald-800"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

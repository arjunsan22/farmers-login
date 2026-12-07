import { useCallback, useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';

export const AdminWalletPage = () => {
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadWallet = useCallback(async (pageNum = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/wallet?page=${pageNum}&limit=10`);
      setWallet(data.wallet || { balance: 0, transactions: [] });
      setTotalPages(data.totalPages || 1);
      setPage(data.currentPage || pageNum);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet(1);
  }, [loadWallet]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
          Platform Treasury
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold">Admin Commission Wallet</h1>
      </div>

      <div className="rounded-[2rem] border border-emerald-500/30 bg-gradient-to-br from-emerald-600 to-teal-700 p-7 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
              Available Balance
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold">
              ₹{(wallet.balance || 0).toLocaleString()}
            </p>
          </div>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <Wallet className="h-7 w-7" />
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
        <h2 className="mb-4 font-display text-lg font-extrabold">Transaction Ledger</h2>
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/5" />
            ))}
          </div>
        ) : wallet.transactions?.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No wallet transactions recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {wallet.transactions.map((tx, idx) => {
              const isCredit = tx.type === 'credit';
              return (
                <div
                  key={tx._id || idx}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/5 dark:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        isCredit
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{tx.description || 'Commission entry'}</p>
                      <p className="text-xs text-slate-400">
                        {tx.date ? new Date(tx.date).toLocaleString() : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-display text-base font-extrabold ${
                      isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                    }`}
                  >
                    {isCredit ? '+' : '-'}₹{(tx.amount || 0).toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => loadWallet(page - 1)}
              className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-emerald-500/20"
            >
              Prev
            </button>
            <span className="text-xs font-bold text-slate-500">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => loadWallet(page + 1)}
              className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-emerald-500/20"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

import { useCallback, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Search, ShieldCheck, Tractor, Users } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { Modal } from '../../components/ui/Modal';

export const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [confirmUser, setConfirmUser] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadCustomers = useCallback(async (pageNum = 1, q = search, f = filter) => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/admin/customers?page=${pageNum}&limit=10&search=${encodeURIComponent(q)}&filter=${f}`
      );
      setCustomers(data.customers || []);
      setPage(data.currentPage || 1);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    loadCustomers(1, search, filter);
  }, [filter]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadCustomers(1, search, filter);
  };

  const handleToggleBlock = async () => {
    if (!confirmUser) return;
    setBusyId(confirmUser._id);
    try {
      const { data } = await api.patch(`/admin/customers/${confirmUser._id}/toggle-block`);
      toast.success(data.message);
      setConfirmUser(null);
      loadCustomers(page, search, filter);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Account Directory
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">Customers & Users</h1>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, farm..."
              className="rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-emerald-500 dark:border-emerald-500/25 dark:bg-[#0a1810]"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All Accounts' },
          { key: 'active', label: 'Active Only' },
          { key: 'farmers', label: 'Verified Farmers' },
          { key: 'blocked', label: 'Blocked' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              filter === tab.key
                ? 'bg-emerald-500 text-slate-950'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-emerald-500/20 dark:bg-white/5 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-emerald-500/15">
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                    <Users className="mx-auto mb-2 h-6 w-6 opacity-50" />
                    No matching accounts found.
                  </td>
                </tr>
              ) : (
                customers.map((u) => (
                  <tr
                    key={u._id}
                    className="border-b border-slate-100 last:border-0 dark:border-white/5"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-bold">
                        {u.firstname} {u.lastname}
                      </p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">{u.phone || '—'}</td>
                    <td className="px-5 py-3.5">
                      {u.isVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <Tractor className="h-3 w-3" /> Farmer {u.farmName ? `(${u.farmName})` : ''}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
                          Customer
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {u.isBlocked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                          <Ban className="h-3 w-3" /> Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setConfirmUser(u)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          u.isBlocked
                            ? 'bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500 hover:text-slate-950 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-600 hover:bg-rose-500 hover:text-white dark:text-rose-400'
                        }`}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => loadCustomers(page - 1)}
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
            onClick={() => loadCustomers(page + 1)}
            className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-emerald-500/20"
          >
            Next
          </button>
        </div>
      )}

      <Modal
        isOpen={Boolean(confirmUser)}
        onClose={() => setConfirmUser(null)}
        title={confirmUser?.isBlocked ? 'Unblock Customer' : 'Block Customer'}
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to {confirmUser?.isBlocked ? 'restore access for' : 'block'}{' '}
          <strong>
            {confirmUser?.firstname} {confirmUser?.lastname}
          </strong>{' '}
          ({confirmUser?.email})?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmUser(null)}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold dark:border-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busyId === confirmUser?._id}
            onClick={handleToggleBlock}
            className={`rounded-full px-5 py-2 text-xs font-extrabold ${
              confirmUser?.isBlocked
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-rose-600 text-white'
            }`}
          >
            {busyId ? 'Updating...' : confirmUser?.isBlocked ? 'Confirm Unblock' : 'Confirm Block'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

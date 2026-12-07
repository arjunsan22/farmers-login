import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  CheckSquare,
  Download,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  Package,
  ShoppingCart,
  Tag,
  Tractor,
  TrendingUp,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeFrame, setTimeFrame] = useState('monthly');

  const [reportType, setReportType] = useState('weekly');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [downloadingFormat, setDownloadingFormat] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        setStats(data.stats);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleDownloadReport = async (format) => {
    if (reportType === 'custom' && (!startDate || !endDate)) {
      toast.error('Please select both Start Date and End Date for custom range');
      return;
    }

    setDownloadingFormat(format);
    try {
      const response = await api.post(
        '/admin/reports/sales',
        { reportType, startDate, endDate, format },
        { responseType: 'blob' }
      );
      const ext = format === 'pdf' ? 'pdf' : 'xlsx';
      const blob = new Blob([response.data], {
        type:
          format === 'pdf'
            ? 'application/pdf'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-report-${reportType}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Sales report (${ext.toUpperCase()}) downloaded!`);
    } catch (err) {
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const parsed = JSON.parse(text);
          toast.error(parsed.message || 'Could not generate sales report');
        } catch {
          toast.error('No orders found or report generation failed');
        }
      } else {
        toast.error(getErrorMessage(err));
      }
    } finally {
      setDownloadingFormat(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const activeSeries =
    timeFrame === 'yearly'
      ? stats.yearlySales
      : timeFrame === 'monthly'
      ? stats.monthlySales
      : stats.weeklySales;

  const maxMonthly = Math.max(...(stats.monthlyStats || [0]), 1);
  const maxSeries = Math.max(...activeSeries.map((s) => s.totalSales || 0), 1);

  const kpis = [
    {
      label: 'Total Revenue',
      value: `₹${Math.round(stats.totalRevenue || 0).toLocaleString()}`,
      sub: `MoM ${stats.monthOverMonthGrowth >= 0 ? '+' : ''}${(stats.monthOverMonthGrowth || 0).toFixed(1)}%`,
      icon: IndianRupee,
      tint: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders || 0,
      sub: `AOV ₹${Math.round(stats.aov || 0).toLocaleString()}`,
      icon: ShoppingCart,
      tint: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    },
    {
      label: 'Products Sold',
      value: stats.totalProductsSold || 0,
      sub: `${stats.totalProducts || 0} active catalog items`,
      icon: Package,
      tint: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    },
    {
      label: 'Active Customers',
      value: stats.totalUsers || 0,
      sub: 'Non-blocked accounts',
      icon: Users,
      tint: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    },
    {
      label: 'Active Coupons',
      value: stats.activeCoupons || 0,
      sub: `₹${Math.round(stats.discountStats?.totalDiscount || 0).toLocaleString()} total discounts`,
      icon: Tag,
      tint: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    },
    {
      label: 'Pending Approvals',
      value: (stats.pendingFarmersCount || 0) + (stats.pendingProductsCount || 0),
      sub: `${stats.pendingFarmersCount || 0} farmers • ${stats.pendingProductsCount || 0} products`,
      icon: CheckSquare,
      tint: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Analytics Overview
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Admin Dashboard
          </h1>
        </div>
        {(stats.pendingFarmersCount > 0 || stats.pendingProductsCount > 0) && (
          <div className="flex flex-wrap gap-2">
            {stats.pendingFarmersCount > 0 && (
              <Link
                to="/admin/farmers"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/15 px-3.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300"
              >
                <Tractor className="h-3.5 w-3.5" /> {stats.pendingFarmersCount} Farmer Applications
              </Link>
            )}
            {stats.pendingProductsCount > 0 && (
              <Link
                to="/admin/product-approvals"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-400/15 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300"
              >
                <AlertCircle className="h-3.5 w-3.5" /> {stats.pendingProductsCount} Pending Products
              </Link>
            )}
          </div>
        )}
      </div>

      {/* 6 KPI Bento Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-md dark:border-emerald-500/15 dark:bg-[#0a1810]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {item.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.sub}
                  </p>
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tint}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sales Report Generator */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Download className="h-5 w-5 text-emerald-500" /> Generate Sales Report
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Export verified order analytics and revenue summaries in PDF or Excel format.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold outline-none focus:border-emerald-500 dark:border-emerald-500/25 dark:bg-[#07120c]"
            >
              <option value="daily">Today (Daily)</option>
              <option value="weekly">Last 7 Days (Weekly)</option>
              <option value="monthly">This Month</option>
              <option value="yearly">Last 12 Months (Yearly)</option>
              <option value="custom">Custom Range</option>
            </select>

            {reportType === 'custom' && (
              <>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-emerald-500/25 dark:bg-[#07120c]"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-emerald-500/25 dark:bg-[#07120c]"
                />
              </>
            )}

            <button
              type="button"
              onClick={() => handleDownloadReport('pdf')}
              disabled={downloadingFormat !== null}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              <FileText className="h-4 w-4" />
              {downloadingFormat === 'pdf' ? 'Generating...' : 'PDF Report'}
            </button>

            <button
              type="button"
              onClick={() => handleDownloadReport('excel')}
              disabled={downloadingFormat !== null}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              <FileSpreadsheet className="h-4 w-4" />
              {downloadingFormat === 'excel' ? 'Generating...' : 'Excel Report'}
            </button>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monthly Revenue Bar Chart */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm lg:col-span-7 dark:border-emerald-500/15 dark:bg-[#0a1810]">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
              <BarChart3 className="h-5 w-5 text-emerald-500" /> Annual Monthly Revenue
            </h2>
            <span className="text-xs font-bold text-slate-400">{new Date().getFullYear()}</span>
          </div>
          <div className="grid h-56 grid-cols-12 items-end gap-2 pt-4">
            {MONTHS.map((m, idx) => {
              const val = stats.monthlyStats?.[idx] || 0;
              const pct = Math.max(Math.round((val / maxMonthly) * 100), val > 0 ? 8 : 3);
              return (
                <div key={m} className="group flex h-full flex-col items-center justify-end gap-1.5">
                  <div className="relative flex h-full w-full items-end justify-center">
                    <div
                      title={`${m}: ₹${Math.round(val).toLocaleString()}`}
                      style={{ height: `${pct}%` }}
                      className="w-full max-w-[26px] rounded-t-xl bg-gradient-to-t from-emerald-600 to-teal-400 transition-all group-hover:from-emerald-500 group-hover:to-lime-300"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{m}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Period Trend + Order Status Breakdown */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
                <TrendingUp className="h-5 w-5 text-emerald-500" /> Sales Trend
              </h2>
              <div className="flex rounded-full bg-slate-100 p-1 text-[11px] font-bold dark:bg-white/5">
                {['weekly', 'monthly', 'yearly'].map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeFrame(tf)}
                    className={`rounded-full px-3 py-1 capitalize transition ${
                      timeFrame === tf
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {activeSeries.length > 0 ? (
              <div className="space-y-2.5">
                {activeSeries.slice(-6).map((row) => {
                  const pct = Math.max(Math.round(((row.totalSales || 0) / maxSeries) * 100), 6);
                  return (
                    <div key={row._id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-600 dark:text-slate-300">{row._id}</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          ₹{Math.round(row.totalSales).toLocaleString()} ({row.orderCount})
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-emerald-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">No sales in this timeframe yet.</p>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
            <h3 className="mb-3 font-display text-base font-extrabold">Order Status Breakdown</h3>
            <div className="flex flex-wrap gap-2">
              {stats.orderStatusData?.map((s) => (
                <span
                  key={s._id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-bold capitalize dark:border-emerald-500/20"
                >
                  <span>{s._id}</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-600 dark:text-emerald-300">
                    {s.count}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Best Selling Products & Categories */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
          <h2 className="mb-4 font-display text-lg font-extrabold">Top Selling Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-emerald-500/15">
                  <th className="py-2">#</th>
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.bestSellingProducts?.map((p, i) => (
                  <tr
                    key={p._id || i}
                    className="border-b border-slate-100 last:border-0 dark:border-white/5"
                  >
                    <td className="py-2.5 font-mono text-xs text-slate-400">{i + 1}</td>
                    <td className="py-2.5 font-semibold">{p.productName}</td>
                    <td className="py-2.5 text-right">{p.totalQuantity}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{Math.round(p.totalRevenue).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
          <h2 className="mb-4 font-display text-lg font-extrabold">Top Selling Categories</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-emerald-500/15">
                  <th className="py-2">#</th>
                  <th className="py-2">Category</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.bestSellingCategories?.map((c, i) => (
                  <tr
                    key={c._id || i}
                    className="border-b border-slate-100 last:border-0 dark:border-white/5"
                  >
                    <td className="py-2.5 font-mono text-xs text-slate-400">{i + 1}</td>
                    <td className="py-2.5 font-semibold">{c.categoryName}</td>
                    <td className="py-2.5 text-right">{c.totalQuantity}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{Math.round(c.totalRevenue).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

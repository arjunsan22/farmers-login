import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  CreditCard,
  Edit3,
  MapPin,
  Plus,
  ShieldCheck,
  Tag,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { loadRazorpayScript } from '../lib/razorpay';
import { useAuth } from '../context/AuthContext';
import { AddressFormModal } from '../components/address/AddressFormModal';

export const CheckoutPage = () => {
  const { user, refreshCounts } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const loadSummary = useCallback(async () => {
    try {
      const { data } = await api.get('/checkout/summary');
      setSummary(data);
      if (data.addresses?.length > 0) {
        setSelectedAddressId((prev) => prev || data.addresses[0]._id);
      }
      if (data.paymentMethods?.cod) {
        setPaymentMethod((prev) => prev || 'cod');
      } else if (data.paymentMethods?.wallet) {
        setPaymentMethod('wallet');
      } else {
        setPaymentMethod('razorpay');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Your cart is empty or unavailable'));
      navigate('/cart', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  if (loading || !summary) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="h-96 animate-pulse rounded-3xl bg-slate-200 lg:col-span-2 dark:bg-emerald-950/40" />
          <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
        </div>
      </div>
    );
  }

  const finalTotal = appliedCoupon ? appliedCoupon.finalTotal : summary.cartTotal;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const codAllowed = !summary.hasUserProducts && finalTotal <= 1000;
  const walletAllowed = summary.walletBalance >= finalTotal;

  const handleApplyCoupon = async (codeOverride) => {
    const code = (codeOverride ?? couponInput).trim();
    if (!code) {
      toast.error('Please enter a coupon code');
      return;
    }

    setApplyingCoupon(true);
    try {
      const { data } = await api.post('/checkout/apply-coupon', { couponCode: code });
      setAppliedCoupon(data);
      setCouponInput(data.couponCode);
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid coupon code'));
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    toast.info('Coupon removed');
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address');
      return;
    }
    if (paymentMethod === 'cod' && !codAllowed) {
      toast.error('Cash on Delivery is unavailable for this order. Choose Wallet or Online Payment.');
      return;
    }
    if (paymentMethod === 'wallet' && !walletAllowed) {
      toast.error('Insufficient wallet balance');
      return;
    }

    setPlacingOrder(true);
    try {
      if (paymentMethod !== 'razorpay') {
        const { data } = await api.post('/checkout/place-order', {
          addressId: selectedAddressId,
          paymentMethod,
          couponCode: appliedCoupon?.couponCode || '',
        });
        await refreshCounts();
        toast.success('Order placed successfully!');
        navigate(`/order-success/${data.orderId}`, { replace: true });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error('Could not load Razorpay checkout. Check your connection.');
        setPlacingOrder(false);
        return;
      }

      const { data: rpData } = await api.post('/checkout/razorpay-order', {
        couponCode: appliedCoupon?.couponCode || '',
      });

      const options = {
        key: summary.razorpayKeyId,
        amount: rpData.order.amount,
        currency: rpData.order.currency || 'INR',
        name: 'Farmers Login',
        description: 'Fresh Farm Produce Order',
        order_id: rpData.order.id,
        prefill: {
          name: `${user?.firstname || ''} ${user?.lastname || ''}`.trim(),
          email: user?.email || '',
          contact: user?.phone ? String(user.phone) : '',
        },
        theme: { color: '#059669' },
        handler: async (response) => {
          try {
            const { data } = await api.post('/checkout/place-order', {
              addressId: selectedAddressId,
              paymentMethod: 'razorpay',
              couponCode: appliedCoupon?.couponCode || '',
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              payment_status: 'success',
            });
            await refreshCounts();
            toast.success('Payment verified & order placed!');
            navigate(`/order-success/${data.orderId}`, { replace: true });
          } catch (err) {
            toast.error(getErrorMessage(err, 'Payment verification failed'));
            navigate('/orders');
          } finally {
            setPlacingOrder(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
            toast.info('Payment cancelled');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (response) => {
        try {
          await api.post('/checkout/place-order', {
            addressId: selectedAddressId,
            paymentMethod: 'razorpay',
            couponCode: appliedCoupon?.couponCode || '',
            payment_status: 'failed',
            payment_error: response.error?.description || 'Payment failed',
          });
          toast.error('Payment failed. Order saved in Order History for retry.');
          navigate('/orders');
        } catch (err) {
          toast.error(getErrorMessage(err, 'Payment failed'));
        } finally {
          setPlacingOrder(false);
        }
      });

      rzp.open();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Order placement failed'));
      setPlacingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-emerald-600">
          Home
        </Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-emerald-600">
          Cart
        </Link>
        <span>/</span>
        <span className="text-emerald-700 dark:text-emerald-300">Checkout</span>
      </nav>

      <h1 className="mb-8 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
        Secure Checkout
      </h1>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Delivery Address + Payment Method */}
        <div className="space-y-8 lg:col-span-7">
          {/* Delivery Address */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                <MapPin className="h-5 w-5 text-emerald-600" /> Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingAddress(null);
                  setAddressModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:bg-emerald-950 dark:text-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Address
              </button>
            </div>

            {summary.addresses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-emerald-800/60 dark:text-slate-400">
                No saved addresses yet. Add a delivery address to continue.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {summary.addresses.map((addr) => {
                  const selected = selectedAddressId === addr._id;
                  return (
                    <motion.div
                      key={addr._id}
                      whileHover={{ y: -2 }}
                      onClick={() => setSelectedAddressId(addr._id)}
                      className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                        selected
                          ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30'
                          : 'border-slate-200 hover:border-emerald-300 dark:border-emerald-900/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`h-4 w-4 ${selected ? 'text-emerald-600' : 'text-slate-300'}`}
                          />
                          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {addr.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingAddress(addr);
                            setAddressModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-emerald-950"
                          aria-label="Edit address"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {addr.Houseno}
                        {addr.StreetMark ? `, ${addr.StreetMark}` : ''}, {addr.city}, {addr.state} -{' '}
                        {addr.pincode}
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Phone: {addr.Phone}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <h2 className="mb-5 flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
              <CreditCard className="h-5 w-5 text-emerald-600" /> Payment Method
            </h2>

            <div className="space-y-3">
              <PaymentOption
                selected={paymentMethod === 'razorpay'}
                onSelect={() => setPaymentMethod('razorpay')}
                icon={CreditCard}
                title="Online Payment (Razorpay)"
                subtitle="UPI, Credit/Debit Cards, Netbanking"
              />

              <PaymentOption
                selected={paymentMethod === 'wallet'}
                disabled={!walletAllowed}
                onSelect={() => walletAllowed && setPaymentMethod('wallet')}
                icon={Wallet}
                title={`Farmers Wallet (Balance: ₹${summary.walletBalance.toLocaleString()})`}
                subtitle={
                  walletAllowed
                    ? 'Instant checkout from your wallet balance'
                    : `Insufficient balance (need ₹${finalTotal.toLocaleString()})`
                }
              />

              <PaymentOption
                selected={paymentMethod === 'cod'}
                disabled={!codAllowed}
                onSelect={() => codAllowed && setPaymentMethod('cod')}
                icon={Truck}
                title="Cash on Delivery (COD)"
                subtitle={
                  summary.hasUserProducts
                    ? 'Not available for farmer-direct products'
                    : finalTotal > 1000
                      ? 'Unavailable for orders above ₹1,000'
                      : 'Pay in cash when your order arrives'
                }
              />
            </div>
          </section>
        </div>

        {/* Right: Order Summary + Coupons */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <h2 className="border-b border-slate-100 pb-4 font-display text-xl font-bold text-slate-900 dark:border-emerald-900/50 dark:text-white">
              Order Summary
            </h2>

            {/* Items */}
            <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
              {summary.products.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-100">
                      {item.productname}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.quantity} {item.unit} &times; ₹{item.salePrice} &bull;{' '}
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {item.isUserProduct ? `Farmer: ${item.farmerName}` : 'Admin Store'}
                      </span>
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-slate-900 dark:text-white">
                    ₹{item.totalPrice.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon Box */}
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-[#09120d]">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <Tag className="h-3.5 w-3.5 text-emerald-600" /> Apply Coupon
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  disabled={Boolean(appliedCoupon)}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter coupon code"
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:opacity-70 dark:border-emerald-800/60 dark:bg-[#101e16] dark:text-white"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300"
                  >
                    <X className="h-3.5 w-3.5" /> Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={applyingCoupon}
                    onClick={() => handleApplyCoupon()}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {applyingCoupon ? '...' : 'Apply'}
                  </button>
                )}
              </div>

              {summary.availableCoupons?.length > 0 && !appliedCoupon && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {summary.availableCoupons.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.couponCode)}
                      className="rounded-full border border-dashed border-emerald-500/60 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      {c.couponCode} (₹{c.offerPrice} off, min ₹{c.minimumPrice})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-emerald-900/50">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Subtotal</span>
                <span className="font-semibold">₹{summary.cartTotal.toLocaleString()}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Coupon Discount ({appliedCoupon.couponCode})</span>
                  <span className="font-bold">-₹{discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-3 dark:border-emerald-900/50">
                <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Payable Total
                </span>
                <span className="font-display text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  ₹{finalTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={placingOrder || !selectedAddressId || summary.outOfStock.length > 0}
              onClick={handlePlaceOrder}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShieldCheck className="h-5 w-5" />
              {placingOrder ? 'Processing Order...' : `Place Order • ₹${finalTotal.toLocaleString()}`}
            </button>
          </div>
        </div>
      </div>

      <AddressFormModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        initialAddress={editingAddress}
        onSaved={(savedAddr) => {
          loadSummary();
          if (savedAddr?._id) setSelectedAddressId(savedAddr._id);
        }}
      />
    </div>
  );
};

const PaymentOption = ({ selected, disabled, onSelect, icon: Icon, title, subtitle }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onSelect}
    className={`flex w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition ${
      disabled
        ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-55 dark:border-emerald-950 dark:bg-[#09120d]'
        : selected
          ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/35'
          : 'border-slate-200 hover:border-emerald-300 dark:border-emerald-900/50'
    }`}
  >
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        selected
          ? 'bg-emerald-600 text-white'
          : 'bg-slate-100 text-slate-600 dark:bg-emerald-950 dark:text-emerald-300'
      }`}
    >
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">{title}</p>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
  </button>
);

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { Check, Zap, Sparkles, Lock, X, FileText, CreditCard, Layers } from 'lucide-react';
import api, { isRequestCanceled } from '../lib/axios';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import ContextMeter from '../components/ContextMeter';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { TableRowsSkeleton } from '../components/Skeleton';
import { PLAN_CATALOG, getPlanMeta } from '../lib/planLimits';
import type { PaginationMeta } from '../models/crm.models';

type BillingTabId = 'Overview' | 'Plans' | 'History';

interface InvoiceRecord {
  id: string | number;
  invoice_number: string;
  created_on: string;
  amount_paid?: number;
  invoice_status?: string;
}

const BILLING_TABS: { id: BillingTabId; label: string; icon: React.ElementType }[] = [
  { id: 'Overview', label: 'Overview', icon: CreditCard },
  { id: 'Plans', label: 'Plans', icon: Layers },
  { id: 'History', label: 'Billing history', icon: FileText },
];

const Billing: React.FC = () => {
  const { user, updateUser, refreshSubscription } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState<string | null>(null);
  const [upgradeAlert, setUpgradeAlert] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BillingTabId>('Overview');
  const tabRefs = useRef<Partial<Record<BillingTabId, HTMLButtonElement | null>>>({});
  const { toast } = useToast();

  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [invoicePagination, setInvoicePagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [invoicePage, setInvoicePage] = useState(1);
  const [invoiceLimit, setInvoiceLimit] = useState(10);
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<'all' | 'paid' | 'pending' | 'failed'>('all');
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(true);
  const [invoicesError, setInvoicesError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchInvoices = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoadingInvoices(true);
        setInvoicesError(null);
        const res = await api.get('/Company/Invoices', {
          params: {
            page: invoicePage,
            limit: invoiceLimit,
            ...(invoiceStatusFilter !== 'all' ? { status: invoiceStatusFilter } : {}),
          },
          signal,
        });
        if (res.data?.Data) {
          setInvoices(res.data.Data);
          if (res.data?.Pagination) {
            setInvoicePagination(res.data.Pagination);
          }
        }
      } catch (err) {
        if (!isRequestCanceled(err)) {
          console.error('Failed to fetch invoices', err);
          setInvoicesError('Unable to load billing history. Retry to fetch your invoices.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoadingInvoices(false);
        }
      }
    },
    [invoicePage, invoiceLimit, invoiceStatusFilter],
  );

  const handleCancelSubscription = async () => {
    setIsCancelling(true);
    try {
      const res = await api.put('/Company/UpdatePlan', { plan: 'Free' });
      if (res.data.Type === 'Success' || res.data.Type === 'S') {
        toast.success('Your subscription has been cancelled. Your workspace has been transitioned to the Free tier.');
        if (user?.company) {
          updateUser({ company: { ...user.company, plan: 'Free', plan_expires_at: null } });
        }
        setShowCancelModal(false);
        await Promise.all([refreshSubscription(true), fetchInvoices()]);
      } else {
        toast.error(res.data.Message || 'Failed to cancel subscription.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.Message || 'An error occurred during cancellation.');
    } finally {
      setIsCancelling(false);
    }
  };

  useEffect(() => {
    if (location.state?.alert) {
      setUpgradeAlert(location.state.alert);
      // Auto-dismiss after 8 seconds
      const timer = setTimeout(() => setUpgradeAlert(null), 8000);
      // Clear the state so it doesn't re-trigger on refresh
      window.history.replaceState({}, document.title);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  useEffect(() => {
    void refreshSubscription(false);
  }, [refreshSubscription]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchInvoices(controller.signal);
    return () => controller.abort();
  }, [fetchInvoices]);

  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const idx = BILLING_TABS.findIndex((t) => t.id === activeTab);
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % BILLING_TABS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + BILLING_TABS.length) % BILLING_TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = BILLING_TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const targetTab = BILLING_TABS[next].id;
    setActiveTab(targetTab);
    tabRefs.current[targetTab]?.focus();
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubscribe = async (planId: string) => {
    if (user?.company?.plan === planId) return;
    
    // Free plan downgrade doesn't need payment
    if (planId === 'Free') {
      setLoading(planId);
      try {
        const res = await api.put('/Company/UpdatePlan', { plan: planId });
        if (res.data.Type === 'Success' || res.data.Type === 'S') {
          toast.success(`Downgraded to Free plan successfully!`);
          await Promise.all([refreshSubscription(true), fetchInvoices()]);
        }
      } catch (err: any) {
        toast.error(err.response?.data?.Message || 'Failed to downgrade.');
      } finally {
        setLoading(null);
      }
      return;
    }

    setLoading(planId);
    try {
      // 1. Load Script
      const resLoad = await loadRazorpayScript();
      if (!resLoad) {
        toast.error('Razorpay SDK failed to load. Are you online?');
        setLoading(null);
        return;
      }

      // 2. Create Order
      const orderRes = await api.post('/Company/CreateRazorpayOrder', { plan: planId });
      if (orderRes.data.Type !== 'Success' && orderRes.data.Type !== 'S') {
        toast.error(orderRes.data.Message || 'Failed to initialize payment.');
        setLoading(null);
        return;
      }
      
      const orderData = orderRes.data.Data;
      const razorpayKey = orderData?.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        toast.error('Payment gateway is not configured on the server.');
        setLoading(null);
        return;
      }

      // 3. Open Razorpay Modal
      const options = {
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Flazly',
        description: `Upgrade to ${planId} Plan`,
        order_id: orderData.id,
        handler: async function (response: any) {
          try {
            setLoading('Verifying...');
            // 4. Verify Payment Signature
            const verifyRes = await api.post('/Company/VerifyRazorpayPayment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan: planId
            });

            if (verifyRes.data.Type === 'Success' || verifyRes.data.Type === 'S') {
              toast.success(`Successfully upgraded to ${planId} plan!`);
              if (user?.company) {
                updateUser({ company: { ...user.company, plan: planId } });
              }
              await Promise.all([refreshSubscription(true), fetchInvoices()]);
            } else {
              toast.error(verifyRes.data.Message || 'Payment verification failed.');
            }
          } catch (err: any) {
            toast.error('Verification Error: ' + err.message);
          } finally {
            setLoading(null);
          }
        },
        prefill: {
          email: user?.email || '',
        },
        theme: {
          color: '#0a0a0a'
        }
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
      
      // Handle manual modal closure
      paymentObject.on('payment.failed', function () {
        toast.error('Payment was cancelled or failed.');
        setLoading(null);
      });

    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.Message || 'An error occurred during upgrade.');
      setLoading(null);
    }
  };

  const currentPlan = user?.company?.plan || 'Free';
  const currentMeta = getPlanMeta(currentPlan);
  const isComplimentary = Boolean(user?.company?.is_complimentary && currentPlan !== 'Free');
  const planPrice = currentMeta.priceLabel;
  const planPriceNote = isComplimentary ? 'complimentary' : currentMeta.priceNote;
  const planLimit = currentMeta.limits.aiMessagesLimit;
  const planMaxRecords = planLimit.toLocaleString();
  const planRecordsUsed = user?.company?.monthly_ai_usage || 0;
  const planProgress = Math.min((Number(planRecordsUsed) / planLimit) * 100, 100);
  const planRemaining = Math.max(planLimit - Number(planRecordsUsed), 0);
  // Paid plans run for a fixed period from payment; Free never expires.
  const expiryRaw = user?.company?.plan_expires_at || user?.company?.current_period_end;
  const planExpiresAt = currentPlan !== 'Free' && expiryRaw ? new Date(expiryRaw) : null;
  const formatDate = (value: string | Date) =>
    new Date(value).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

  const currentPlanFeatures = currentMeta.features;

  const plans = [
    {
      id: PLAN_CATALOG.Free.id,
      blurb: 'Explore basic automation capabilities for testing.',
      price: PLAN_CATALOG.Free.priceLabel,
      credits: PLAN_CATALOG.Free.limits.aiMessagesLimit.toLocaleString(),
      features: ['Connect 1 IG Account', 'Basic automations (up to 4)', '1 team seat', 'Unified inbox', 'Flazly branding attached'],
    },
    {
      id: PLAN_CATALOG.Pro.id,
      blurb: 'For scaling creators & digital businesses.',
      price: PLAN_CATALOG.Pro.priceLabel,
      credits: PLAN_CATALOG.Pro.limits.aiMessagesLimit.toLocaleString(),
      badge: 'Most popular',
      features: ['Connect 3 IG Accounts', 'Unlimited workflow automations', 'Broadcast messaging', '3 team seats', 'AI Persona customization', 'Brain Base (Knowledge) access', 'White-labeled (No branding)'],
    },
    {
      id: PLAN_CATALOG.Business.id,
      blurb: 'For high-growth enterprise operations.',
      price: PLAN_CATALOG.Business.priceLabel,
      credits: PLAN_CATALOG.Business.limits.aiMessagesLimit.toLocaleString(),
      badge: 'Enterprise volume',
      features: ['Unlimited IG Accounts', 'Unlimited workflow automations', 'Broadcast messaging', '5 team seats', 'Advanced AI Persona customization', 'Brain Base (Knowledge) access', 'Lead scoring & qualification', 'White-labeled (No branding)'],
    },
  ];
  const activePlan = user?.company?.plan || 'Free';

  return (
    <div className="page">
      <div className="page-head mb-4">
        <div>
          <h1 className="page-title">Billing</h1>
          <p className="page-sub">Manage your subscription tier, track API usage, and download invoices.</p>
        </div>
      </div>

      <div className="tabs mb-6" role="tablist" aria-label="Billing sections" onKeyDown={onTabKeyDown}>
        {BILLING_TABS.map(({ id, label, icon: Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              id={`billing-tab-${id.toLowerCase()}`}
              ref={(el) => { tabRefs.current[id] = el; }}
              role="tab"
              aria-selected={isSelected}
              aria-controls={`billing-panel-${id.toLowerCase()}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
              {id === 'History' && invoices.length > 0 && (
                <span className="ml-0.5 inline-flex items-center rounded-full bg-porcelain-deep px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular text-ink-soft">
                  {invoices.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {upgradeAlert && (
        <div className="notice notice-info mb-6" role="status">
          <div className="flex items-start gap-3">
            <Lock size={16} className="mt-0.5 shrink-0 text-viridian" />
            <div>
              <p className="notice-title">{upgradeAlert}</p>
              <p className="notice-body">Upgrade your subscription below to unlock this feature.</p>
            </div>
          </div>
          <button onClick={() => setUpgradeAlert(null)} className="btn btn-ghost btn-icon btn-sm" aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      {activeTab === 'Overview' && (
        <div id="billing-panel-overview" role="tabpanel" aria-labelledby="billing-tab-overview">
          <div className="grid gap-6 md:grid-cols-2">
            <section className="surface flex flex-col p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="title-display text-[22px] font-bold text-ink">{currentPlan} plan</h2>
                  {isComplimentary && (
                    <span className="chip chip-go">Complimentary</span>
                  )}
                </div>
                <p className="text-[14px] text-ink-soft">
                  <span className="text-[18px] font-semibold text-ink">
                    {isComplimentary ? 'Complimentary' : planPrice}
                  </span>{' '}
                  {isComplimentary ? '' : planPriceNote}
                </p>
              </div>
              <p className="mt-1 text-[14px] text-ink-soft">
                {isComplimentary
                  ? `Administrator-granted complimentary access with up to ${planMaxRecords} AI replies / month.`
                  : currentPlan === 'Free'
                    ? 'You are currently on the starter evaluation tier.'
                    : `${currentMeta.summary} Up to ${planMaxRecords} AI replies / month.`}
              </p>

              <div className="mt-5 rounded-xl border border-hairline bg-porcelain p-4">
                <ContextMeter used={Number(planRecordsUsed)} limit={planLimit} />
              </div>

              {/* The figures behind the meter, so the card reads at a glance. */}
              <dl className="mt-4 grid grid-cols-3 gap-3 pt-1">
                <div>
                  <dt className="text-[12px] text-ink-soft">Used</dt>
                  <dd className="tabular mt-0.5 text-[15px] font-semibold text-ink">{Math.round(planProgress)}%</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-soft">Remaining</dt>
                  <dd className="tabular mt-0.5 text-[15px] font-semibold text-ink">{planRemaining.toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-soft">
                    {planExpiresAt ? 'Active until' : currentPlan !== 'Free' ? 'Validity' : 'Usage resets'}
                  </dt>
                  <dd className="mt-0.5 text-[15px] font-semibold text-ink">
                    {planExpiresAt ? formatDate(planExpiresAt) : currentPlan !== 'Free' ? 'No expiry' : 'Monthly'}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-[12.5px] text-ink-soft">We email you at 80% and 100% of your monthly allowance.</p>

              <div className="mt-auto pt-6 flex flex-wrap items-center justify-between gap-3">
                <button onClick={() => setActiveTab('Plans')} className="btn btn-primary">
                  <Zap size={16} /> {currentPlan === 'Business' || currentPlan === 'Advanced' ? 'Compare plans' : 'Upgrade plan'}
                </button>
                {currentPlan !== 'Free' && (
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(true)}
                    className="btn btn-quiet text-signal-stop hover:bg-signal-stop-tint"
                  >
                    Cancel subscription
                  </button>
                )}
              </div>
            </section>

            <section className="surface p-6">
              <h2 className="text-[16px] font-semibold text-ink">Included in your plan</h2>
              <p className="mb-5 mt-1 text-[14px] text-ink-soft">Everything included in your active plan.</p>

              <ul className="space-y-3 text-[14px] text-ink">
                {currentPlanFeatures.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-signal-go-tint text-signal-go">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'Plans' && (
        <div id="billing-panel-plans" role="tabpanel" aria-labelledby="billing-tab-plans">
          <div className="mb-6">
            <h2 className="section-title">Choose your plan</h2>
            <p className="mt-1 text-[14px] text-ink-soft">Pick the tier that matches your business needs.</p>
          </div>

          {!PLAN_CATALOG[activePlan as keyof typeof PLAN_CATALOG]?.checkoutEnabled && (
            <div className="notice notice-info mb-6 justify-start" role="status">
              <Sparkles size={16} className="mt-0.5 shrink-0 text-viridian" />
              <div>
                <p className="notice-title">Active custom tier: {activePlan}</p>
                <p className="notice-body">
                  Your workspace is currently on the admin-assigned {activePlan} plan. Self-serve Razorpay checkout plans are shown below if you wish to switch.
                </p>
              </div>
            </div>
          )}

          <div className="grid items-stretch gap-6 pt-3 lg:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = activePlan === plan.id;
              const isFeatured = plan.id === 'Pro';
              return (
                <section
                  key={plan.id}
                  className={`surface relative flex flex-col p-6 ${isFeatured ? 'border-[#D8B020] ring-1 ring-[#D8B020]/60' : ''}`}
                  aria-labelledby={`plan-${plan.id}`}
                >
                  {plan.badge && (
                    <span
                      className={`chip absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 ${
                        isFeatured
                          ? 'border-[#D8B020] bg-[#FDE351] font-bold text-[#0A0A0A] shadow-xs'
                          : 'border-hairline-strong bg-surface font-semibold text-ink'
                      }`}
                    >
                      {isFeatured && <Sparkles size={12} />} {plan.badge}
                    </span>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <h3 id={`plan-${plan.id}`} className="text-[20px] font-semibold text-ink">{plan.id}</h3>
                    {isCurrent && <span className="chip chip-dot chip-go">Current</span>}
                  </div>
                  <p className="mt-1 min-h-[42px] text-[14px] text-ink-soft">{plan.blurb}</p>

                  <p className="mt-5 flex items-baseline gap-1">
                    <span className="text-[32px] font-bold leading-none tracking-[-0.02em] text-ink">{plan.price}</span>
                    <span className="text-[14px] text-ink-soft">/mo</span>
                  </p>

                  <div className="mb-5 mt-5 border-b border-hairline pb-5">
                    <p className="text-[18px] font-semibold tabular-nums text-ink">{plan.credits}</p>
                    <p className="text-[13px] text-ink-soft">AI credits / month</p>
                  </div>

                  <ul className="mb-6 flex-grow space-y-3 text-[14px] text-ink">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check size={16} className="mt-0.5 shrink-0 text-[#9A5B00] dark:text-[#FDE351]" /> {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={loading === plan.id || isCurrent}
                    aria-busy={loading === plan.id || undefined}
                    className={`btn btn-lg btn-block ${isCurrent ? '' : plan.id === 'Free' ? '' : 'btn-primary'}`}
                  >
                    {loading === plan.id
                      ? 'Processing…'
                      : isCurrent
                        ? 'Current plan'
                        : plan.id === 'Free'
                          ? 'Downgrade to Free'
                          : `Subscribe to ${plan.id}`}
                  </button>
                </section>
              );
            })}
          </div>

          <div className="mt-8 p-4 rounded-xl bg-porcelain border border-hairline text-center max-w-2xl mx-auto">
            <p className="text-[13px] text-ink-soft leading-relaxed">
              <strong>Billing Transparency:</strong> Subscriptions renew monthly on your billing date. Billed in INR. Exclusive of 18% GST (added at payment). You can cancel your subscription at any time with no cancellation penalty.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'History' && (
        <div id="billing-panel-history" role="tabpanel" aria-labelledby="billing-tab-history">
          <section className="surface overflow-hidden">
            <div className="surface-head flex-wrap gap-3">
              <div>
                <h2>Billing history</h2>
                <p>Your previous invoices and payment receipts.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isLoadingInvoices && (
                  <span className="chip tabular">{invoicePagination.total} {invoicePagination.total === 1 ? 'invoice' : 'invoices'}</span>
                )}
                <select
                  aria-label="Filter invoices by status"
                  value={invoiceStatusFilter}
                  onChange={(e) => {
                    setInvoiceStatusFilter(e.target.value as 'all' | 'paid' | 'pending' | 'failed');
                    setInvoicePage(1);
                  }}
                  className="field w-auto min-w-[120px] py-1.5 text-[13px]"
                >
                  <option value="all">All statuses</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>

            {invoicesError ? (
              <div className="p-5">
                <RetryNotice
                  message={invoicesError}
                  isRetrying={isLoadingInvoices}
                  onRetry={() => void fetchInvoices()}
                />
              </div>
            ) : (
              <>
                <div className="table-wrap">
                  <table className="data-table is-stacked" aria-busy={isLoadingInvoices || undefined}>
                    <thead>
                      <tr>
                        <th className="w-14 is-stacked-hide">S.No</th>
                        <th>Invoice</th>
                        <th>Date</th>
                        <th className="num">Amount</th>
                        <th className="text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoadingInvoices ? (
                        <TableRowsSkeleton cols={5} rows={Math.min(invoiceLimit, 5)} hasIndexCol />
                      ) : invoices.length === 0 ? (
                        <tr>
                          <td colSpan={5}>
                            <div className="empty py-12">
                              <span className="empty-mark"><FileText /></span>
                              <p className="empty-title">No invoices yet</p>
                              <p className="empty-body">
                                {invoiceStatusFilter !== 'all'
                                  ? 'No invoices match this status filter.'
                                  : 'When you subscribe to a paid plan, your invoices appear here.'}
                              </p>
                              {currentPlan === 'Free' && invoiceStatusFilter === 'all' && (
                                <button type="button" onClick={() => setActiveTab('Plans')} className="btn btn-primary mt-3">
                                  <Zap size={15} /> View plans
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ) : (
                        invoices.map((inv, idx) => {
                          const sNo = (invoicePagination.page - 1) * invoicePagination.limit + idx + 1;
                          const status = String(inv.invoice_status || 'paid').toLowerCase();
                          const tone = status === 'paid' ? 'chip-go' : status === 'failed' ? 'chip-stop' : 'chip-warn';
                          return (
                            <tr key={inv.id}>
                              <td className="tabular-nums text-[13px] text-ink-soft is-stacked-hide">{sNo}</td>
                              <td>
                                <span className="flex items-center gap-2 font-medium">
                                  <FileText size={14} className="text-ink-faint" />
                                  {inv.invoice_number}
                                </span>
                              </td>
                              <td data-label="Date" className="text-ink-soft">{formatDate(inv.created_on)}</td>
                              <td data-label="Amount" className="num font-medium">₹{inv.amount_paid?.toLocaleString()}</td>
                              <td data-label="Status" className="text-right">
                                <span className={`chip ${tone} capitalize`}>{status}</span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  page={invoicePagination.page}
                  limit={invoicePagination.limit}
                  total={invoicePagination.total}
                  totalPages={invoicePagination.totalPages}
                  disabled={isLoadingInvoices}
                  itemLabel="invoices"
                  onPageChange={setInvoicePage}
                  onLimitChange={(nextLimit) => {
                    setInvoiceLimit(nextLimit);
                    setInvoicePage(1);
                  }}
                />
              </>
            )}
          </section>
        </div>
      )}

      <ConfirmModal
        isOpen={showCancelModal}
        title="Cancel Subscription"
        message={`Are you sure you want to cancel your ${currentPlan} subscription? Your paid features and quota will remain active until ${planExpiresAt ? formatDate(planExpiresAt) : 'the end of your current billing period'}, after which your account will smoothly transition to the Free tier with no further charges.`}
        confirmText="Confirm Cancellation"
        cancelText="Keep Subscription"
        type="danger"
        isLoading={isCancelling}
        onConfirm={handleCancelSubscription}
        onCancel={() => setShowCancelModal(false)}
      />
    </div>
  );
};

export default Billing;

import { useCallback, useEffect, useState } from 'react';
import { CreditCard, ExternalLink, Info, RotateCw } from 'lucide-react';
import { useNyx } from '../context/useNyx';
import { getPaymentMethods, getRevenueOverview } from '../services/analyticsService';
import { getRecoveryOpportunities } from '../services/mlService';
import {
  extractErrorMessage,
  formatCurrency,
  formatDateTime,
} from '../utils/formatters';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { SkeletonCard, SkeletonTable } from '../components/common/Loading';
import PaymentStatus from '../components/payments/PaymentStatus';
import PaymentTable from '../components/payments/PaymentTable';
import RazorpayOperations from '../components/payments/RazorpayOperations';

export default function PaymentsPage() {
  const { settings, searchQuery, razorpayLog, recordRazorpayEvent } = useNyx();
  const currency = settings.currency;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [revenueOverview, setRevenueOverview] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [recoveryQueue, setRecoveryQueue] = useState([]);
  const [errors, setErrors] = useState({});
  const [prefillLink, setPrefillLink] = useState(null);
  const [prefillNonce, setPrefillNonce] = useState(0);

  const applyPaymentsResults = useCallback((results) => {
    const nextErrors = {};
    if (results[0].status === 'fulfilled') setRevenueOverview(results[0].value);
    else nextErrors.overview = extractErrorMessage(results[0].reason);

    if (results[1].status === 'fulfilled') setPaymentMethods(results[1].value);
    else nextErrors.methods = extractErrorMessage(results[1].reason);

    if (results[2].status === 'fulfilled') setRecoveryQueue(results[2].value);
    else nextErrors.queue = extractErrorMessage(results[2].reason);

    setErrors(nextErrors);
  }, []);

  const fetchPaymentsBatch = () =>
    Promise.allSettled([
      getRevenueOverview(),
      getPaymentMethods(),
      getRecoveryOpportunities(),
    ]);

  const loadPaymentsData = useCallback(async () => {
    setRefreshing(true);
    const results = await fetchPaymentsBatch();
    applyPaymentsResults(results);
    setLoading(false);
    setRefreshing(false);
  }, [applyPaymentsResults]);

  useEffect(() => {
    let active = true;
    (async () => {
      const results = await fetchPaymentsBatch();
      if (!active) return;
      applyPaymentsResults(results);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [applyPaymentsResults]);

  return (
    <div className="space-y-6 min-w-0">
      <PageHeader
        title="Payments & Razorpay Operations"
        description="Payment settlement overview, failed payment recovery queue, and governed Razorpay actions."
        icon={CreditCard}
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={RotateCw}
            loading={refreshing}
            onClick={loadPaymentsData}
          >
            Refresh Ledger
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : errors.overview ? (
        <ErrorState
          title="Payment Overview Unavailable"
          message={errors.overview}
          onRetry={loadPaymentsData}
        />
      ) : (
        <PaymentStatus
          revenueOverview={revenueOverview}
          paymentMethods={paymentMethods}
          currency={currency}
        />
      )}

      {/* Main Split: Recovery Transaction Table + Razorpay Gateway Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {loading ? (
            <SkeletonTable rows={6} />
          ) : errors.queue ? (
            <ErrorState
              title="Recovery Queue Unavailable"
              message={errors.queue}
              onRetry={loadPaymentsData}
            />
          ) : (
            <PaymentTable
              transactions={recoveryQueue}
              currency={currency}
              externalSearch={searchQuery}
              onRecoverLink={(txn) => {
                setPrefillLink(txn);
                setPrefillNonce((n) => n + 1);
              }}
            />
          )}

          {/* Transparent Backend Scope Disclosure */}
          <div className="p-4 rounded-2xl bg-[#F5F0E8] border border-[#E5DCCE] flex items-start gap-3">
            <Info className="w-4 h-4 text-[#94734A] shrink-0 mt-0.5" />
            <div className="text-xs text-[#49372B] leading-relaxed">
              <span className="font-semibold text-[#211914]">Ledger Scope:</span>{' '}
              Aggregate successful settlement counts and totals are sourced from{' '}
              <code className="font-mono text-[11px]">/analytics/revenue</code>, while
              individual failed & abandoned transactions come from{' '}
              <code className="font-mono text-[11px]">/ml/recovery-opportunities</code>.
              Individual historical successful transaction rows are not exposed by a
              dedicated backend list endpoint.
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5 min-w-0">
          <RazorpayOperations
            key={prefillNonce}
            prefillLink={prefillLink}
            onClearPrefill={() => setPrefillLink(null)}
            onOperationRecorded={recordRazorpayEvent}
          />

          <Card
            title="Session Razorpay Activity"
            subtitle="Orders, recovery links, and verification events initiated in this workspace"
            icon={CreditCard}
          >
            {razorpayLog.length === 0 ? (
              <EmptyState
                title="No Razorpay operations yet"
                description="Orders, payment links, and verifications created above will appear in this audit trail."
              />
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {razorpayLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3 rounded-xl bg-[#F5F0E8]/70 border border-[#E5DCCE] text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#211914]">
                        {entry.title}
                      </span>
                      <StatusBadge status={entry.status} />
                    </div>
                    <p className="text-[#49372B] mt-1">{entry.summary}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#807568]">
                      <span className="font-mono">{entry.referenceId}</span>
                      <span>{formatDateTime(entry.createdAt)}</span>
                    </div>
                    {entry.shortUrl && (
                      <a
                        href={entry.shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#94734A] hover:text-[#30251E] underline"
                      >
                        Open Payment Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {entry.amountInr && (
                      <span className="sr-only">
                        {formatCurrency(entry.amountInr, { currency: 'INR' })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

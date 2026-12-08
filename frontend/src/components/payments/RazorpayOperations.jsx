import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Link2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import {
  createPaymentLink,
  createPaymentOrder,
  verifyPayment,
} from '../../services/paymentService';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters';
import Button from '../common/Button';
import Card from '../common/Card';
import Modal from '../common/Modal';
import ErrorState from '../common/ErrorState';
import StatusBadge from '../common/StatusBadge';

export default function RazorpayOperations({
  prefillLink,
  onClearPrefill,
  onOperationRecorded,
}) {
  const [activeTab, setActiveTab] = useState(prefillLink ? 'link' : 'order');

  // Create Order form
  const [orderAmount, setOrderAmount] = useState('1500');

  // Create Payment Link form
  const [linkAmount, setLinkAmount] = useState(
    prefillLink ? String(prefillLink.amount || '') : '1500'
  );
  const [linkDescription, setLinkDescription] = useState(
    prefillLink
      ? `Recovery link for ${prefillLink.transaction_id} (${prefillLink.customer_id})`
      : 'NYX Merchant Payment Recovery'
  );

  // Verify Payment form
  const [verifyOrderId, setVerifyOrderId] = useState('');
  const [verifyPaymentId, setVerifyPaymentId] = useState('');
  const [verifySignature, setVerifySignature] = useState('');

  // Confirmation modal & async execution state
  const [confirmState, setConfirmState] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [opError, setOpError] = useState(null);
  const [opResult, setOpResult] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  const requestOrderConfirmation = (e) => {
    e.preventDefault();
    const amt = Number(orderAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setOpError('Enter a valid positive INR amount for the Razorpay order.');
      return;
    }
    setOpError(null);
    setConfirmState({
      type: 'order',
      title: 'Confirm Razorpay Payment Order',
      summary: `Create a new Razorpay order for ${formatCurrency(amt, { currency: 'INR' })} (${Math.round(
        amt * 100
      )} paise).`,
      payload: { amount: amt },
    });
  };

  const requestLinkConfirmation = (e) => {
    e.preventDefault();
    const amt = Number(linkAmount);
    const desc = linkDescription.trim();
    if (!Number.isFinite(amt) || amt <= 0) {
      setOpError('Enter a valid positive INR amount for the payment link.');
      return;
    }
    if (!desc) {
      setOpError('Enter a payment link description.');
      return;
    }
    setOpError(null);
    setConfirmState({
      type: 'link',
      title: 'Confirm Razorpay Payment Link',
      summary: `Generate a Razorpay payment link for ${formatCurrency(amt, {
        currency: 'INR',
      })} — "${desc}".`,
      payload: { amount: amt, description: desc },
    });
  };

  const requestVerifyConfirmation = (e) => {
    e.preventDefault();
    if (!verifyOrderId.trim() || !verifyPaymentId.trim() || !verifySignature.trim()) {
      setOpError('Order ID, Payment ID, and HMAC Signature are all required.');
      return;
    }
    setOpError(null);
    setConfirmState({
      type: 'verify',
      title: 'Confirm Payment Signature Verification',
      summary: `Verify Razorpay signature for Order ${verifyOrderId.trim()} and Payment ${verifyPaymentId.trim()}.`,
      payload: {
        orderId: verifyOrderId.trim(),
        paymentId: verifyPaymentId.trim(),
        signature: verifySignature.trim(),
      },
    });
  };

  const handleConfirmExecute = async () => {
    if (!confirmState) return;
    setSubmitting(true);
    setOpError(null);

    try {
      if (confirmState.type === 'order') {
        const res = await createPaymentOrder(confirmState.payload.amount);
        setOpResult({ kind: 'order', data: res });
        setVerifyOrderId(res.order_id || '');
        onOperationRecorded?.({
          kind: 'order',
          referenceId: res.order_id,
          amountInr: confirmState.payload.amount,
          status: res.status || 'created',
          title: 'Razorpay Order Created',
          summary: `Order ${res.order_id} (${formatCurrency(confirmState.payload.amount, {
            currency: 'INR',
          })})`,
        });
      } else if (confirmState.type === 'link') {
        const res = await createPaymentLink(confirmState.payload);
        setOpResult({ kind: 'link', data: res });
        onClearPrefill?.();
        onOperationRecorded?.({
          kind: 'link',
          referenceId: res.payment_link_id,
          shortUrl: res.short_url,
          amountInr: confirmState.payload.amount,
          description: confirmState.payload.description,
          status: res.status || 'created',
          title: 'Razorpay Payment Link Issued',
          summary: `Link ${res.payment_link_id} for ${formatCurrency(
            confirmState.payload.amount,
            { currency: 'INR' }
          )}`,
        });
      } else if (confirmState.type === 'verify') {
        const res = await verifyPayment(confirmState.payload);
        setOpResult({ kind: 'verify', data: res });
        // Clear signature immediately after verification so secrets do not linger in state
        setVerifySignature('');
        onOperationRecorded?.({
          kind: 'verify',
          referenceId: res.payment_id || confirmState.payload.paymentId,
          orderId: confirmState.payload.orderId,
          status: res.status || 'verified',
          title: 'Payment Signature Verified',
          summary: res.message || `Payment ${confirmState.payload.paymentId} verified.`,
        });
      }
      setConfirmState(null);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Razorpay operation failed.');
      setOpError(msg);
      if (confirmState.type === 'verify') {
        onOperationRecorded?.({
          kind: 'verify',
          type: 'failed',
          referenceId: confirmState.payload.paymentId,
          orderId: confirmState.payload.orderId,
          status: 'failed',
          title: 'Payment Verification Failed',
          summary: msg,
        });
      }
      setConfirmState(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(text);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <Card
      title="Razorpay Gateway Desk"
      subtitle="Create orders, issue payment links, and verify signatures with mandatory confirmation"
      icon={CreditCard}
      action={
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F0E8] border border-[#E5DCCE] text-[10px] font-semibold text-[#49372B]">
          <Lock className="w-3 h-3 text-[#94734A]" />
          Secrets Server-Isolated
        </span>
      }
    >
      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] mb-5 w-full sm:w-fit max-w-full">
        {[
          { key: 'order', label: 'Create Order', icon: CreditCard },
          { key: 'link', label: 'Create Payment Link', icon: Link2 },
          { key: 'verify', label: 'Verify Payment', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setOpError(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-[#30251E] text-[#FFFDF9]'
                  : 'text-[#807568] hover:text-[#30251E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {opError && (
        <div className="mb-4">
          <ErrorState compact title="Gateway Operation Error" message={opError} />
        </div>
      )}

      {activeTab === 'order' && (
        <form onSubmit={requestOrderConfirmation} className="space-y-4">
          <div>
            <label
              htmlFor="rzp-order-amount"
              className="block text-xs font-semibold text-[#49372B] mb-1.5"
            >
              Order Amount (INR)
            </label>
            <input
              id="rzp-order-amount"
              type="number"
              step="0.01"
              min="1"
              value={orderAmount}
              onChange={(e) => setOrderAmount(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] tabular-nums focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
            <p className="text-[11px] text-[#807568] mt-1">
              Sent to <code className="font-mono">POST /ml/razorpay/create-order</code> in INR and converted server-side to paise.
            </p>
          </div>
          <Button type="submit" variant="primary" icon={CreditCard}>
            Review & Create Order
          </Button>
        </form>
      )}

      {activeTab === 'link' && (
        <form onSubmit={requestLinkConfirmation} className="space-y-4">
          <div>
            <label
              htmlFor="rzp-link-amount"
              className="block text-xs font-semibold text-[#49372B] mb-1.5"
            >
              Payment Link Amount (INR)
            </label>
            <input
              id="rzp-link-amount"
              type="number"
              step="0.01"
              min="1"
              value={linkAmount}
              onChange={(e) => setLinkAmount(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] tabular-nums focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
          </div>

          <div>
            <label
              htmlFor="rzp-link-desc"
              className="block text-xs font-semibold text-[#49372B] mb-1.5"
            >
              Payment Description
            </label>
            <input
              id="rzp-link-desc"
              type="text"
              value={linkDescription}
              onChange={(e) => setLinkDescription(e.target.value)}
              placeholder="e.g., Invoice #1042 recovery checkout"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
          </div>

          <Button type="submit" variant="gold" icon={Link2}>
            Review & Issue Payment Link
          </Button>
        </form>
      )}

      {activeTab === 'verify' && (
        <form onSubmit={requestVerifyConfirmation} className="space-y-3.5">
          <div>
            <label
              htmlFor="rzp-verify-order"
              className="block text-xs font-semibold text-[#49372B] mb-1"
            >
              Razorpay Order ID
            </label>
            <input
              id="rzp-verify-order"
              type="text"
              value={verifyOrderId}
              onChange={(e) => setVerifyOrderId(e.target.value)}
              placeholder="order_xxxxxxxxxxxxxx"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-xs font-mono text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
          </div>

          <div>
            <label
              htmlFor="rzp-verify-payment"
              className="block text-xs font-semibold text-[#49372B] mb-1"
            >
              Razorpay Payment ID
            </label>
            <input
              id="rzp-verify-payment"
              type="text"
              value={verifyPaymentId}
              onChange={(e) => setVerifyPaymentId(e.target.value)}
              placeholder="pay_xxxxxxxxxxxxxx"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-xs font-mono text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
          </div>

          <div>
            <label
              htmlFor="rzp-verify-sig"
              className="block text-xs font-semibold text-[#49372B] mb-1"
            >
              Checkout Signature
            </label>
            <input
              id="rzp-verify-sig"
              type="password"
              autoComplete="off"
              value={verifySignature}
              onChange={(e) => setVerifySignature(e.target.value)}
              placeholder="HMAC signature (cleared after verification)"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-xs font-mono text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
          </div>

          <Button type="submit" variant="primary" icon={ShieldCheck}>
            Review & Verify Signature
          </Button>
        </form>
      )}

      {/* Operation Result Display */}
      {opResult && (
        <div className="mt-5 p-4 rounded-xl bg-[#F5F0E8] border border-[#C3A16A]/45 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#30251E]">
              <CheckCircle2 className="w-4 h-4 text-[#547B60]" />
              {opResult.kind === 'order'
                ? 'Order Created'
                : opResult.kind === 'link'
                ? 'Payment Link Issued'
                : 'Signature Verified'}
            </span>
            <StatusBadge status={opResult.data.status || 'success'} />
          </div>

          {opResult.kind === 'order' && (
            <div className="space-y-1 text-[#49372B] tabular-nums">
              <p>
                Order ID:{' '}
                <code className="font-mono font-semibold text-[#211914]">
                  {opResult.data.order_id}
                </code>
              </p>
              <p>
                Amount: {formatCurrency((opResult.data.amount || 0) / 100, { currency: 'INR' })} (
                {opResult.data.amount} paise)
              </p>
              <p className="text-[11px] text-[#807568]">
                Gateway Key Reference: {opResult.data.masked_key_id}
              </p>
            </div>
          )}

          {opResult.kind === 'link' && (
            <div className="space-y-2 text-[#49372B]">
              <p>
                Link ID:{' '}
                <code className="font-mono font-semibold text-[#211914]">
                  {opResult.data.payment_link_id}
                </code>
              </p>
              {opResult.data.short_url && (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={opResult.data.short_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#94734A] hover:text-[#30251E] underline"
                  >
                    {opResult.data.short_url}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(opResult.data.short_url)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFFDF9] border border-[#E5DCCE] text-[10px] font-medium text-[#30251E] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedId === opResult.data.short_url ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          )}

          {opResult.kind === 'verify' && (
            <div className="text-[#49372B]">
              <p>{opResult.data.message}</p>
              {opResult.data.payment_id && (
                <p className="font-mono text-[11px] mt-1">
                  Payment ID: {opResult.data.payment_id}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Dialog */}
      <Modal
        isOpen={Boolean(confirmState)}
        onClose={() => !submitting && setConfirmState(null)}
        title={confirmState?.title || 'Confirm Payment Operation'}
        subtitle="Explicit merchant confirmation required before dispatching to Razorpay"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={() => setConfirmState(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={submitting}
              onClick={handleConfirmExecute}
            >
              Confirm & Execute
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs text-[#49372B]">
          <p className="leading-relaxed">{confirmState?.summary}</p>
          <div className="p-3 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-[11px] text-[#807568]">
            API credentials remain isolated on the FastAPI backend. No private keys or
            secrets are stored or exposed in browser memory.
          </div>
        </div>
      </Modal>
    </Card>
  );
}

import { ArrowRight, Receipt } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, formatPaymentMethod, formatPercentage } from '../../utils/formatters';

export default function RecentTransactions({
  transactions = [],
  currency = 'INR',
  searchQuery = '',
  limit = 7,
  className = '',
}) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? transactions.filter(
        (t) =>
          String(t.transaction_id).toLowerCase().includes(q) ||
          String(t.customer_id).toLowerCase().includes(q) ||
          String(t.payment_method).toLowerCase().includes(q)
      )
    : transactions;

  const visible = filtered.slice(0, limit);

  return (
    <Card
      title="Recent Transactions"
      subtitle="Failed & at-risk transaction queue scored by NYX ML (/ml/recovery-opportunities)"
      icon={Receipt}
      className={`flex flex-col justify-between h-full ${className}`}
      action={
        <Link
          to="/payments"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94734A] hover:text-[#211914] transition-colors"
        >
          View All
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      {visible.length === 0 ? (
        <EmptyState
          title="No matching transactions"
          description={
            q
              ? `No recovery queue records match "${searchQuery}".`
              : 'No failed or at-risk transactions are currently queued.'
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5DCCE] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
                <th className="py-2.5 pr-3">Transaction ID</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3">Payment Method</th>
                <th className="py-2.5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DCCE]/60 text-xs">
              {visible.map((txn) => {
                const prob = Number(txn.recovery_probability || 0);
                const statusBadgeKey =
                  prob >= 70 ? 'approved' : prob >= 45 ? 'medium' : 'failed';
                const statusText = `At-Risk • ${formatPercentage(prob, 1)}`;

                return (
                  <tr
                    key={txn.transaction_id}
                    className="hover:bg-[#F5F0E8]/65 transition-colors"
                  >
                    <td className="py-3 pr-3 font-mono font-medium text-[#30251E] whitespace-nowrap">
                      {txn.transaction_id}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#49372B] whitespace-nowrap">
                      {txn.customer_id}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-[#211914] tabular-nums whitespace-nowrap">
                      {formatCurrency(txn.amount, { currency })}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#EAE1D4]/75 text-[#49372B] text-[11px] font-medium">
                        {formatPaymentMethod(txn.payment_method)}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <StatusBadge status={statusBadgeKey} label={statusText} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

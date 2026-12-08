import { useMemo, useState } from 'react';
import { Link2, Search } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, formatPaymentMethod, formatPercentage } from '../../utils/formatters';

export default function PaymentTable({
  transactions = [],
  currency = 'INR',
  externalSearch = '',
  onRecoverLink,
}) {
  const [localFilter, setLocalFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');

  const query = (localFilter || externalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return transactions.filter((row) => {
      if (methodFilter !== 'all' && row.payment_method !== methodFilter) {
        return false;
      }
      if (query) {
        return (
          String(row.transaction_id).toLowerCase().includes(query) ||
          String(row.customer_id).toLowerCase().includes(query) ||
          String(row.payment_method).toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [transactions, methodFilter, query]);

  return (
    <Card
      title="Failed & At-Risk Transaction Queue"
      subtitle="High-priority failed & abandoned transactions scored by NYX ML (/ml/recovery-opportunities)"
      action={
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-[#807568] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={localFilter}
              onChange={(e) => setLocalFilter(e.target.value)}
              placeholder="Filter TXN or CUST…"
              aria-label="Filter transactions"
              className="h-8 pl-8 pr-2.5 w-full sm:w-44 rounded-lg bg-[#F5F0E8] border border-[#E5DCCE] text-xs text-[#30251E] placeholder-[#807568] focus:outline-none focus:border-[#C3A16A]"
            />
          </div>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            aria-label="Filter by payment method"
            className="h-8 px-2.5 rounded-lg bg-[#F5F0E8] border border-[#E5DCCE] text-xs text-[#30251E]"
          >
            <option value="all">All Methods</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
            <option value="netbanking">NetBanking</option>
            <option value="wallet">Wallet</option>
          </select>
        </div>
      }
    >
      {filtered.length === 0 ? (
        <EmptyState
          title="No transactions match filter"
          description="Try clearing your search filter or refresh payment telemetry."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[580px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5DCCE] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
                <th className="py-2.5 pr-3">Transaction ID</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Rail</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-right">Recovery Prob.</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DCCE]/60 tabular-nums">
              {filtered.map((txn) => {
                const prob = Number(txn.recovery_probability || 0);
                return (
                  <tr key={txn.transaction_id} className="hover:bg-[#F5F0E8]/60">
                    <td className="py-3 pr-3 font-mono font-medium text-[#30251E]">
                      {txn.transaction_id}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#49372B]">
                      {txn.customer_id}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-[#EAE1D4]/75 text-[#49372B] text-[11px] font-medium">
                        {formatPaymentMethod(txn.payment_method)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-[#211914]">
                      {formatCurrency(txn.amount, { currency })}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <StatusBadge
                        status={prob >= 70 ? 'success' : prob >= 45 ? 'medium' : 'failed'}
                        label={formatPercentage(prob, 2)}
                      />
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {onRecoverLink && (
                        <Button
                          variant="secondary"
                          size="xs"
                          icon={Link2}
                          onClick={() => onRecoverLink(txn)}
                        >
                          Recovery Link
                        </Button>
                      )}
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

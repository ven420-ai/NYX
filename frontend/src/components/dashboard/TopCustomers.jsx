import { Crown } from 'lucide-react';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';
import { formatCurrency } from '../../utils/formatters';

export default function TopCustomers({
  customers = [],
  currency = 'INR',
  searchQuery = '',
  limit = 6,
}) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? customers.filter((c) => String(c.customer_id).toLowerCase().includes(q))
    : customers;
  const visible = filtered.slice(0, limit);
  const maxSpend = visible[0]?.total_spent || 1;

  return (
    <Card
      title="Top Revenue Accounts"
      subtitle="Highest lifetime spenders across settled transactions"
      icon={Crown}
    >
      {visible.length === 0 ? (
        <EmptyState
          title="No customer records found"
          description={
            q
              ? `No top customers match "${searchQuery}".`
              : 'Top customer rankings are not available yet.'
          }
        />
      ) : (
        <div className="space-y-3">
          {visible.map((customer, index) => {
            const pct = Math.max(
              6,
              Math.min(100, (Number(customer.total_spent) / maxSpend) * 100)
            );
            return (
              <div
                key={customer.customer_id}
                className="p-3 rounded-xl bg-[#F5F0E8]/55 border border-[#E5DCCE]/80 hover:border-[#C3A16A]/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg text-[11px] font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                        index === 0
                          ? 'bg-[#30251E] text-[#E9D8B8]'
                          : 'bg-[#EAE1D4] text-[#49372B]'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#30251E] truncate">
                      {customer.customer_id}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#211914] tabular-nums">
                    {formatCurrency(customer.total_spent, { currency })}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#EAE1D4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#94734A] to-[#C3A16A]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

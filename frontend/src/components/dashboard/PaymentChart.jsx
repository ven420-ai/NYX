import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CreditCard } from 'lucide-react';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';
import { formatCurrency, formatNumber, formatPercentage } from '../../utils/formatters';

const METHOD_COLORS = ['#211914', '#C3A16A', '#94734A', '#B7A58D'];

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl bg-[#211914] text-[#FFFDF9] px-3.5 py-2.5 shadow-xl border border-[#49372B] text-xs">
      <p className="font-semibold text-[#E9D8B8] mb-1">{item.method}</p>
      <div className="space-y-0.5 tabular-nums text-[11px]">
        <p>Total: {formatNumber(item.total)}</p>
        <p className="text-[#8FB99A]">Success: {formatNumber(item.success)}</p>
        <p className="text-[#E09B8E]">Failed: {formatNumber(item.failed)}</p>
        <p className="text-[#D9B67C]">Abandoned: {formatNumber(item.abandoned)}</p>
        <p className="text-[#B7A58D] pt-0.5">Approval: {formatPercentage(item.successRate)}</p>
      </div>
    </div>
  );
}

export default function PaymentChart({
  data = [],
  revenueOverview = null,
  currency = 'INR',
  className = '',
}) {
  const methodTotals = data.reduce(
    (acc, item) => {
      acc.total += Number(item.total || 0);
      acc.success += Number(item.success || 0);
      acc.failed += Number(item.failed || 0);
      acc.abandoned += Number(item.abandoned || 0);
      return acc;
    },
    { total: 0, success: 0, failed: 0, abandoned: 0 }
  );

  const totalTxns = revenueOverview?.total_transactions ?? methodTotals.total;
  const successCount = revenueOverview?.successful_payments ?? methodTotals.success;
  const failedCount = revenueOverview?.failed_payments ?? methodTotals.failed;
  const abandonedCount = revenueOverview?.abandoned_payments ?? methodTotals.abandoned;

  const successPct =
    revenueOverview?.success_rate ??
    (totalTxns > 0 ? Number(((successCount / totalTxns) * 100).toFixed(1)) : 0);
  const failedPct = totalTxns > 0 ? ((failedCount / totalTxns) * 100).toFixed(1) : '0.0';

  return (
    <Card
      title="Payment Methods"
      subtitle="Rail share & successful vs. failed outcomes"
      icon={CreditCard}
      className={`flex flex-col justify-between h-full ${className}`}
      bodyClassName="flex-1 flex flex-col justify-between"
    >
      {data.length === 0 ? (
        <EmptyState
          title="No payment rail breakdown"
          description="Payment method statistics are currently unavailable."
        />
      ) : (
        <div className="space-y-4 min-w-0">
          {/* Donut Chart */}
          <div className="relative h-[168px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="total"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={3}
                  stroke="#FFFDF9"
                  strokeWidth={2}
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={entry.key}
                      fill={METHOD_COLORS[idx % METHOD_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#807568] font-semibold">
                Pass Rate
              </span>
              <span className="text-base font-semibold text-[#211914] tabular-nums">
                {formatPercentage(successPct, 1)}
              </span>
            </div>
          </div>

          {/* Successful vs Failed Summary Strip */}
          <div className="p-3 rounded-xl bg-[#F5F0E8]/80 border border-[#E5DCCE] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-[#547B60] tabular-nums">
                Success: {formatNumber(successCount)} ({formatPercentage(successPct, 1)})
              </span>
              <span className="text-[#A85E52] tabular-nums">
                Failed: {formatNumber(failedCount)} ({failedPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#EAE1D4] overflow-hidden flex">
              <div
                className="h-full bg-[#547B60]"
                style={{ width: `${totalTxns ? (successCount / totalTxns) * 100 : 0}%` }}
                title={`Successful: ${successCount}`}
              />
              <div
                className="h-full bg-[#B58B4A]"
                style={{ width: `${totalTxns ? (abandonedCount / totalTxns) * 100 : 0}%` }}
                title={`Abandoned: ${abandonedCount}`}
              />
              <div
                className="h-full bg-[#A85E52]"
                style={{ width: `${totalTxns ? (failedCount / totalTxns) * 100 : 0}%` }}
                title={`Failed: ${failedCount}`}
              />
            </div>
            {revenueOverview && (
              <div className="flex items-center justify-between text-[10px] text-[#807568] tabular-nums">
                <span>Abandoned: {formatNumber(abandonedCount)}</span>
                <span>
                  Failed Vol:{' '}
                  {formatCurrency(revenueOverview.failed_revenue, {
                    currency,
                    compact: true,
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Method Breakdown List */}
          <div className="space-y-2">
            {data.map((item, idx) => {
              const share =
                methodTotals.total > 0 ? (item.total / methodTotals.total) * 100 : 0;
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E5DCCE]/80 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: METHOD_COLORS[idx % METHOD_COLORS.length],
                      }}
                    />
                    <span className="font-semibold text-[#30251E] truncate">
                      {item.method}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 tabular-nums shrink-0 text-[11px]">
                    <span className="text-[#807568]">{formatPercentage(share, 0)}</span>
                    <span className="font-semibold text-[#547B60]">
                      {formatPercentage(item.successRate, 1)} pass
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}

import { CheckCircle2, Clock, ShieldAlert, XCircle } from 'lucide-react';
import Card from '../common/Card';
import { formatCurrency, formatNumber, formatPercentage } from '../../utils/formatters';

export default function PaymentStatus({
  revenueOverview,
  paymentMethods = [],
  currency = 'INR',
}) {
  return (
    <div className="space-y-5">
      {/* Status Overview KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="nyx-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#807568]">
              Successful Payments
            </span>
            <CheckCircle2 className="w-4.5 h-4.5 text-[#547B60]" />
          </div>
          <p className="text-2xl font-semibold text-[#211914] mt-2 tabular-nums">
            {revenueOverview ? formatNumber(revenueOverview.successful_payments) : '—'}
          </p>
          <p className="text-xs text-[#547B60] font-medium mt-2 tabular-nums">
            {revenueOverview
              ? `${formatPercentage(revenueOverview.success_rate)} approval • ${formatCurrency(
                  revenueOverview.total_revenue,
                  { currency, compact: true }
                )}`
              : 'Telemetry unavailable'}
          </p>
        </div>

        <div className="nyx-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#807568]">
              Failed Payments
            </span>
            <XCircle className="w-4.5 h-4.5 text-[#A85E52]" />
          </div>
          <p className="text-2xl font-semibold text-[#211914] mt-2 tabular-nums">
            {revenueOverview ? formatNumber(revenueOverview.failed_payments) : '—'}
          </p>
          <p className="text-xs text-[#A85E52] font-medium mt-2 tabular-nums">
            {revenueOverview
              ? `${formatCurrency(revenueOverview.failed_revenue, { currency })} revenue impacted`
              : 'Telemetry unavailable'}
          </p>
        </div>

        <div className="nyx-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#807568]">
              Abandoned Checkouts
            </span>
            <Clock className="w-4.5 h-4.5 text-[#B58B4A]" />
          </div>
          <p className="text-2xl font-semibold text-[#211914] mt-2 tabular-nums">
            {revenueOverview ? formatNumber(revenueOverview.abandoned_payments) : '—'}
          </p>
          <p className="text-xs text-[#8C6830] font-medium mt-2 tabular-nums">
            {revenueOverview
              ? `${formatCurrency(revenueOverview.abandoned_revenue, { currency })} uncaptured`
              : 'Telemetry unavailable'}
          </p>
        </div>

        <div className="nyx-card rounded-2xl p-5 bg-[#211914] text-[#FFFDF9] border-[#30251E]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#C3A16A]">
              Potential Recovery Pool
            </span>
            <ShieldAlert className="w-4.5 h-4.5 text-[#C3A16A]" />
          </div>
          <p className="text-2xl font-semibold text-[#E9D8B8] mt-2 tabular-nums">
            {revenueOverview
              ? formatCurrency(revenueOverview.potential_recovery, { currency })
              : '—'}
          </p>
          <p className="text-xs text-[#B7A58D] mt-2 tabular-nums">
            Total across {revenueOverview ? formatNumber(revenueOverview.total_transactions) : '0'}{' '}
            attempts
          </p>
        </div>
      </div>

      {/* Rail Status Matrix */}
      {paymentMethods.length > 0 && (
        <Card
          title="Payment Rail Settlement Health"
          subtitle="Live gateway channel throughput across UPI, Cards, NetBanking, and Wallets"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {paymentMethods.map((method) => (
              <div
                key={method.key}
                className="p-4 rounded-xl bg-[#F5F0E8]/75 border border-[#E5DCCE]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#211914]">
                    {method.method}
                  </span>
                  <span className="text-xs font-semibold text-[#547B60] tabular-nums">
                    {formatPercentage(method.successRate, 1)}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px] tabular-nums">
                  <div>
                    <span className="block text-[#807568]">Pass</span>
                    <span className="font-semibold text-[#547B60]">
                      {formatNumber(method.success)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#807568]">Fail</span>
                    <span className="font-semibold text-[#A85E52]">
                      {formatNumber(method.failed)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#807568]">Drop</span>
                    <span className="font-semibold text-[#B58B4A]">
                      {formatNumber(method.abandoned)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

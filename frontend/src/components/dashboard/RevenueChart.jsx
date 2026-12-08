import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, Calendar, TrendingUp } from 'lucide-react';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';
import { deriveRevenueGrowth } from '../../services/analyticsService';
import { formatCurrency, formatDate, formatPercentage } from '../../utils/formatters';

const RANGES = [
  { key: 'all', label: 'All' },
  { key: '60', label: '60D' },
  { key: '30', label: '30D' },
  { key: '14', label: '14D' },
];

function CustomTooltip({ active, payload, label, currency, isMonthly }) {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  return (
    <div className="rounded-xl bg-[#211914] text-[#FFFDF9] px-3.5 py-2.5 shadow-xl border border-[#49372B]">
      <p className="text-[11px] text-[#B7A58D] mb-0.5">
        {isMonthly
          ? label
          : formatDate(label, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
      </p>
      <p className="text-sm font-semibold text-[#E9D8B8] tabular-nums">
        {formatCurrency(val, { currency })}
      </p>
    </div>
  );
}

export default function RevenueChart({ data = [], currency = 'INR', className = '' }) {
  const [range, setRange] = useState('all');
  const [viewMode, setViewMode] = useState('monthly');

  const slicedDaily = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return [];
    if (range === 'all') return data;
    return data.slice(-Number(range));
  }, [data, range]);

  const monthlySeries = useMemo(() => {
    const map = new Map();
    slicedDaily.forEach((row) => {
      const monthKey = String(row.date).slice(0, 7);
      map.set(monthKey, (map.get(monthKey) || 0) + Number(row.revenue || 0));
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, total]) => {
        const [yr, mo] = monthKey.split('-');
        const label =
          yr && mo
            ? new Intl.DateTimeFormat('en-IN', {
                month: 'short',
                year: '2-digit',
              }).format(new Date(Number(yr), Number(mo) - 1, 1))
            : monthKey;
        return {
          monthKey,
          label,
          revenue: Number(total.toFixed(2)),
        };
      });
  }, [slicedDaily]);

  const periodTotal = useMemo(
    () => slicedDaily.reduce((acc, row) => acc + Number(row.revenue || 0), 0),
    [slicedDaily]
  );

  const trend = useMemo(() => deriveRevenueGrowth(slicedDaily), [slicedDaily]);

  const effectiveMonthly = viewMode === 'monthly' && monthlySeries.length >= 2;

  return (
    <Card
      title="Monthly Revenue"
      subtitle="Settled revenue performance from /analytics/daily-revenue"
      icon={TrendingUp}
      className={`flex flex-col justify-between h-full ${className}`}
      bodyClassName="flex-1 flex flex-col justify-between"
      action={
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F5F0E8] border border-[#E5DCCE]">
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'monthly'
                  ? 'bg-[#211914] text-[#FFFDF9]'
                  : 'text-[#807568] hover:text-[#30251E]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'daily'
                  ? 'bg-[#211914] text-[#FFFDF9]'
                  : 'text-[#807568] hover:text-[#30251E]'
              }`}
            >
              Daily
            </button>
          </div>

          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F5F0E8] border border-[#E5DCCE]">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  range === r.key
                    ? 'bg-[#30251E] text-[#FFFDF9]'
                    : 'text-[#807568] hover:text-[#30251E]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {slicedDaily.length === 0 ? (
        <EmptyState
          title="No daily revenue records"
          description="Revenue telemetry has not been returned by the backend yet."
        />
      ) : (
        <div className="flex-1 flex flex-col justify-between gap-4 min-w-0">
          {/* Revenue Trend Summary Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F5F0E8]/75 border border-[#E5DCCE]">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
                Period Volume
              </span>
              <span className="text-lg font-semibold text-[#211914] tabular-nums">
                {formatCurrency(periodTotal, { currency })}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {trend && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border tabular-nums ${
                    trend.growthPercent >= 0
                      ? 'bg-[#547B60]/12 text-[#547B60] border-[#547B60]/25'
                      : 'bg-[#A85E52]/12 text-[#A85E52] border-[#A85E52]/25'
                  }`}
                >
                  {trend.growthPercent >= 0 ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {trend.growthPercent >= 0 ? '+' : ''}
                  {formatPercentage(trend.growthPercent, 1)} trend
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] text-[#807568] tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#94734A]" />
                {effectiveMonthly
                  ? `${monthlySeries.length} months`
                  : `${slicedDaily.length} days`}
              </span>
            </div>
          </div>

          {/* Chart Canvas */}
          <div className="h-[250px] sm:h-[268px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              {effectiveMonthly ? (
                <BarChart
                  data={monthlySeries}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="nyxMonthlyBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C3A16A" stopOpacity={0.98} />
                      <stop offset="100%" stopColor="#94734A" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCE" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#807568' }}
                    axisLine={{ stroke: '#E5DCCE' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(val) =>
                      formatCurrency(val, { currency, compact: true, maximumFractionDigits: 1 })
                    }
                    tick={{ fontSize: 11, fill: '#807568' }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                  />
                  <Tooltip content={<CustomTooltip currency={currency} isMonthly />} />
                  <Bar
                    dataKey="revenue"
                    name="Monthly Revenue"
                    fill="url(#nyxMonthlyBar)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={52}
                  />
                </BarChart>
              ) : (
                <AreaChart
                  data={slicedDaily}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="nyxGoldArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C3A16A" stopOpacity={0.36} />
                      <stop offset="95%" stopColor="#C3A16A" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCE" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(val) => formatDate(val, { month: 'short', day: 'numeric' })}
                    tick={{ fontSize: 11, fill: '#807568' }}
                    axisLine={{ stroke: '#E5DCCE' }}
                    tickLine={false}
                    minTickGap={22}
                  />
                  <YAxis
                    tickFormatter={(val) =>
                      formatCurrency(val, { currency, compact: true, maximumFractionDigits: 1 })
                    }
                    tick={{ fontSize: 11, fill: '#807568' }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                  />
                  <Tooltip content={<CustomTooltip currency={currency} isMonthly={false} />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#94734A"
                    strokeWidth={2.25}
                    fill="url(#nyxGoldArea)"
                    activeDot={{ r: 5, fill: '#211914', stroke: '#C3A16A', strokeWidth: 2 }}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </Card>
  );
}

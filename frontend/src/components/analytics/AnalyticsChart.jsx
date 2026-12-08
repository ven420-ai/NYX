import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';

function CurrencyTooltip({ active, payload, label, currency, isMonth = false }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#211914] text-[#FFFDF9] px-3.5 py-2.5 shadow-xl border border-[#49372B] text-xs">
      <p className="text-[#B7A58D] mb-1">
        {isMonth
          ? label
          : formatDate(label, { month: 'short', day: 'numeric', year: 'numeric' })}
      </p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="font-semibold text-[#E9D8B8] tabular-nums">
          {entry.name}: {formatCurrency(entry.value, { currency })}
        </p>
      ))}
    </div>
  );
}

function CountTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#211914] text-[#FFFDF9] px-3.5 py-2.5 shadow-xl border border-[#49372B] text-xs">
      <p className="font-semibold text-[#E9D8B8] mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="tabular-nums text-[11px] flex justify-between gap-4">
          <span className="text-[#B7A58D]">{entry.name}:</span>
          <span className="font-semibold">{formatNumber(entry.value)}</span>
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsChart({
  title,
  subtitle,
  icon,
  type = 'line',
  data = [],
  currency = 'INR',
  action,
}) {
  return (
    <Card title={title} subtitle={subtitle} icon={icon} action={action}>
      {!Array.isArray(data) || data.length === 0 ? (
        <EmptyState
          title="No chart series available"
          description="The backend did not return records for this analytics visualization."
        />
      ) : (
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {type === 'line' ? (
              <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCE" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) => formatDate(v, { month: 'short', day: 'numeric' })}
                  tick={{ fontSize: 11, fill: '#807568' }}
                  axisLine={{ stroke: '#E5DCCE' }}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tickFormatter={(v) =>
                    formatCurrency(v, { currency, compact: true, maximumFractionDigits: 1 })
                  }
                  tick={{ fontSize: 11, fill: '#807568' }}
                  axisLine={false}
                  tickLine={false}
                  width={66}
                />
                <Tooltip content={<CurrencyTooltip currency={currency} />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Daily Revenue"
                  stroke="#94734A"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: '#30251E', stroke: '#C3A16A', strokeWidth: 2 }}
                />
              </LineChart>
            ) : type === 'monthlyBar' ? (
              <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCE" vertical={false} />
                <XAxis
                  dataKey="monthLabel"
                  tick={{ fontSize: 11, fill: '#807568' }}
                  axisLine={{ stroke: '#E5DCCE' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) =>
                    formatCurrency(v, { currency, compact: true, maximumFractionDigits: 1 })
                  }
                  tick={{ fontSize: 11, fill: '#807568' }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip content={<CurrencyTooltip currency={currency} isMonth />} />
                <Bar
                  dataKey="revenue"
                  name="Monthly Settled Revenue"
                  fill="#C3A16A"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={56}
                />
              </BarChart>
            ) : (
              <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCE" vertical={false} />
                <XAxis
                  dataKey="method"
                  tick={{ fontSize: 11, fill: '#807568' }}
                  axisLine={{ stroke: '#E5DCCE' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#807568' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip content={<CountTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Bar dataKey="success" name="Success" fill="#547B60" radius={[5, 5, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="#A85E52" radius={[5, 5, 0, 0]} />
                <Bar dataKey="abandoned" name="Abandoned" fill="#C3A16A" radius={[5, 5, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

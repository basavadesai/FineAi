import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatCompactINR, formatINR } from '../utils/formatters';

function CustomBarTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="chart-tooltip-row">
          <span style={{ color: entry.color, fontWeight: 600 }}>{entry.name}:</span>
          <span style={{ color: '#f1f5f9', fontWeight: 600 }}>
            {formatINR(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function IncomeExpenseChart({ data, isDemoMode }) {
  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <BarChart3 size={18} color="#22d3ee" />
            <span>Income vs Expenses</span>
          </h2>
          <p className="card-subtitle">
            Monthly cashflow comparison in INR
          </p>
        </div>
        {isDemoMode && <span className="tag-badge demo">Demo Preview</span>}
      </div>

      {data.length === 0 ? (
        <div className="empty-state">
          <h4>No monthly chart data yet</h4>
          <p>Add an income or expense transaction to plot your monthly cashflow.</p>
        </div>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              barGap={8}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis
                dataKey="month"
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                tickFormatter={formatCompactINR}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }} />
              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px', color: '#cbd5e1' }}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="#06b6d4"
                radius={[6, 6, 0, 0]}
                maxBarSize={34}
              />
              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#8b5cf6"
                radius={[6, 6, 0, 0]}
                maxBarSize={34}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

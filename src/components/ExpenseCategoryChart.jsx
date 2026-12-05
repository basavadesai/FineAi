import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { formatINR } from '../utils/formatters';

function CustomPieTooltip({ active, payload, total }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{item.name}</div>
      <div className="chart-tooltip-row">
        <span>Spent:</span>
        <strong style={{ color: '#f1f5f9' }}>{formatINR(item.value)}</strong>
      </div>
      <div className="chart-tooltip-row">
        <span>Share:</span>
        <strong style={{ color: '#22d3ee' }}>{pct}%</strong>
      </div>
    </div>
  );
}

export default function ExpenseCategoryChart({ data, isDemoMode }) {
  const totalExpenses = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <PieIcon size={18} color="#a78bfa" />
            <span>Expense Categories</span>
          </h2>
          <p className="card-subtitle">Spending distribution by category</p>
        </div>
        {isDemoMode && <span className="tag-badge demo">Demo Preview</span>}
      </div>

      {data.length === 0 ? (
        <div className="empty-state">
          <h4>No expense categories yet</h4>
          <p>Record an expense to inspect your spending distribution.</p>
        </div>
      ) : (
        <div className="pie-layout">
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={3}
                  stroke="rgba(6, 10, 23, 0.9)"
                  strokeWidth={2}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip total={totalExpenses} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="pie-legend-list">
            {data.slice(0, 6).map((item) => {
              const pct =
                totalExpenses > 0
                  ? Math.round((item.value / totalExpenses) * 100)
                  : 0;
              return (
                <div key={item.name} className="pie-legend-item">
                  <div className="pie-legend-left">
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="pie-legend-name" title={item.name}>
                      {item.name}
                    </span>
                  </div>
                  <strong style={{ color: '#e2e8f0', whiteSpace: 'nowrap' }}>
                    {pct}%
                  </strong>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

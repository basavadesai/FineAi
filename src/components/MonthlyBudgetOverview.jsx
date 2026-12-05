import { useState } from 'react';
import { Target, Pencil, Check, AlertTriangle } from 'lucide-react';
import { CATEGORY_COLORS } from '../data/demoData';
import { formatINR } from '../utils/formatters';

export default function MonthlyBudgetOverview({
  budgetUsage,
  currentMonthKey,
  onUpdateBudgetLimit,
  isDemoMode,
}) {
  const [editingCategory, setEditingCategory] = useState(null);
  const [draftLimit, setDraftLimit] = useState('');

  const totalBudget = budgetUsage.reduce((sum, item) => sum + item.limit, 0);
  const totalSpent = budgetUsage.reduce((sum, item) => sum + item.spent, 0);
  const remaining = totalBudget - totalSpent;

  function startEditing(item) {
    setEditingCategory(item.category);
    setDraftLimit(String(item.limit));
  }

  function saveLimit(category) {
    const parsed = Number(draftLimit);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onUpdateBudgetLimit(category, Math.round(parsed));
    }
    setEditingCategory(null);
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Target size={18} color="#22d3ee" />
            <span>Monthly Budget Overview</span>
          </h2>
          <p className="card-subtitle">
            Tracking {currentMonthKey} spending against monthly INR limits
          </p>
        </div>
        {isDemoMode && <span className="tag-badge demo">Demo Limits</span>}
      </div>

      <div className="budget-summary-strip">
        <div className="budget-mini-stat">
          <div className="budget-mini-label">Total Budget</div>
          <div className="budget-mini-val">{formatINR(totalBudget)}</div>
        </div>
        <div className="budget-mini-stat">
          <div className="budget-mini-label">Month Spend</div>
          <div className="budget-mini-val" style={{ color: '#a78bfa' }}>
            {formatINR(totalSpent)}
          </div>
        </div>
        <div className="budget-mini-stat">
          <div className="budget-mini-label">Remaining</div>
          <div
            className="budget-mini-val"
            style={{ color: remaining >= 0 ? '#34d399' : '#fb7185' }}
          >
            {formatINR(remaining)}
          </div>
        </div>
      </div>

      <div className="budget-list">
        {budgetUsage.map((item) => {
          const clampedPercent = Math.min(100, item.percent);
          const barColor = item.isOver
            ? '#fb7185'
            : item.percent >= 80
              ? '#fbbf24'
              : CATEGORY_COLORS[item.category] || '#22d3ee';

          const isEditing = editingCategory === item.category;

          return (
            <div key={item.category} className="budget-item">
              <div className="budget-item-top">
                <div className="budget-cat">
                  <span
                    className="legend-dot"
                    style={{
                      backgroundColor:
                        CATEGORY_COLORS[item.category] || '#22d3ee',
                    }}
                  />
                  <span>{item.category}</span>
                  {item.isOver && (
                    <AlertTriangle
                      size={14}
                      color="#fb7185"
                      title="Over monthly budget"
                    />
                  )}
                </div>

                <div className="budget-numbers">
                  <span>
                    <strong style={{ color: '#f1f5f9' }}>
                      {formatINR(item.spent)}
                    </strong>{' '}
                    /
                  </span>
                  {isEditing ? (
                    <>
                      <input
                        type="number"
                        min="0"
                        className="budget-limit-input"
                        value={draftLimit}
                        onChange={(e) => setDraftLimit(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveLimit(item.category);
                        }}
                        aria-label={`Edit budget limit for ${item.category}`}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => saveLimit(item.category)}
                        title="Save budget limit"
                        style={{ color: '#34d399' }}
                      >
                        <Check size={15} />
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{formatINR(item.limit)}</span>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => startEditing(item)}
                        title="Edit monthly limit"
                        aria-label={`Edit limit for ${item.category}`}
                      >
                        <Pencil size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${clampedPercent}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>

              <div className="budget-item-foot">
                <span>{item.percent}% used</span>
                <span>
                  {item.remaining >= 0
                    ? `${formatINR(item.remaining)} left`
                    : `${formatINR(Math.abs(item.remaining))} over`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

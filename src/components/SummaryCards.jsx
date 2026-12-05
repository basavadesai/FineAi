import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
} from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function SummaryCards({
  totalIncome,
  totalExpenses,
  balance,
  savings,
  savingsRate,
  isDemoMode,
}) {
  const cards = [
    {
      id: 'income',
      label: 'Total Income',
      value: formatINR(totalIncome),
      meta: 'Cumulative inflows',
      icon: TrendingUp,
      variant: 'income',
    },
    {
      id: 'expenses',
      label: 'Total Expenses',
      value: formatINR(totalExpenses),
      meta:
        totalIncome > 0
          ? `${Math.round((totalExpenses / totalIncome) * 100)}% of income spent`
          : 'No income recorded yet',
      icon: TrendingDown,
      variant: 'expense',
    },
    {
      id: 'balance',
      label: 'Net Balance',
      value: formatINR(balance),
      meta: balance >= 0 ? 'Positive cash position' : 'Deficit across records',
      icon: Wallet,
      variant: 'balance',
    },
    {
      id: 'savings',
      label: 'Total Savings',
      value: formatINR(savings),
      meta: `${Math.max(0, savingsRate)}% net savings rate`,
      icon: PiggyBank,
      variant: 'savings',
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Financial Summary">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.id} className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">{card.label}</span>
              <div className={`kpi-icon-wrap ${card.variant}`}>
                <Icon size={20} />
              </div>
            </div>
            <p className="kpi-value">{card.value}</p>
            <div className="kpi-meta">
              <span>{card.meta}</span>
              {isDemoMode && <span className="tag-badge demo">Demo</span>}
            </div>
          </article>
        );
      })}
    </section>
  );
}

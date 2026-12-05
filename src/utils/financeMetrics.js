import { CATEGORY_COLORS, DEMO_MONTHLY_SERIES_BASE } from '../data/demoData';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function getMonthLabel(ym) {
  const [, monthStr] = ym.split('-');
  const idx = Number(monthStr) - 1;
  return MONTH_NAMES[idx] || ym;
}

export function getCurrentYearMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function computeFinanceMetrics(transactions, budgets, isDemoMode) {
  let totalIncome = 0;
  let totalExpenses = 0;

  const monthlyMap = new Map();
  const categoryMap = new Map();
  const currentMonthKey = getCurrentYearMonth();
  const currentMonthSpendByCategory = new Map();

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;
    const monthKey = (tx.date || currentMonthKey).slice(0, 7);

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, {
        monthKey,
        month: getMonthLabel(monthKey),
        income: 0,
        expenses: 0,
      });
    }
    const monthBucket = monthlyMap.get(monthKey);

    if (tx.type === 'income') {
      totalIncome += amount;
      monthBucket.income += amount;
    } else {
      totalExpenses += amount;
      monthBucket.expenses += amount;

      const cat = tx.category || 'Other';
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + amount);

      if (monthKey === currentMonthKey) {
        currentMonthSpendByCategory.set(
          cat,
          (currentMonthSpendByCategory.get(cat) || 0) + amount
        );
      }
    }
  }

  const netBalance = totalIncome - totalExpenses;
  const savings = Math.max(0, netBalance);
  const savingsRate =
    totalIncome > 0 ? Math.round((netBalance / totalIncome) * 100) : 0;

  const dynamicMonthlySeries = Array.from(monthlyMap.values()).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );

  const monthlyChartData = isDemoMode
    ? [...DEMO_MONTHLY_SERIES_BASE, ...dynamicMonthlySeries]
    : dynamicMonthlySeries;

  const categoryPieData = Array.from(categoryMap.entries())
    .map(([name, value]) => ({
      name,
      value,
      color: CATEGORY_COLORS[name] || '#64748b',
    }))
    .sort((a, b) => b.value - a.value);

  const budgetUsage = budgets.map((b) => {
    const spent = currentMonthSpendByCategory.get(b.category) || 0;
    const limit = Number(b.limit) || 0;
    const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    return {
      ...b,
      spent,
      remaining: limit - spent,
      percent,
      isOver: limit > 0 && spent > limit,
    };
  });

  return {
    totalIncome,
    totalExpenses,
    balance: netBalance,
    savings,
    savingsRate,
    monthlyChartData,
    categoryPieData,
    budgetUsage,
    currentMonthKey,
  };
}

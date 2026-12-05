import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Trash2,
  Plus,
  ReceiptText,
} from 'lucide-react';
import {
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../data/demoData';
import { formatDisplayDate, formatINR } from '../utils/formatters';

const ALL_CATEGORIES = Array.from(
  new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES])
);

export default function RecentTransactions({
  transactions,
  onDeleteTransaction,
  onOpenAddModal,
  isDemoMode,
  limitRows,
  onViewAll,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
          return false;
        }
        if (query) {
          const haystack = `${tx.title} ${tx.category} ${tx.note || ''}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      });
  }, [transactions, searchQuery, typeFilter, categoryFilter]);

  const visibleRows = limitRows ? filtered.slice(0, limitRows) : filtered;

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <ReceiptText size={18} color="#22d3ee" />
            <span>{limitRows ? 'Recent Transactions' : 'All Transactions'}</span>
            {isDemoMode && <span className="tag-badge demo">Demo Preview</span>}
          </h2>
          <p className="card-subtitle">
            {filtered.length} matching {filtered.length === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {limitRows && onViewAll && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onViewAll}
            >
              View All
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenAddModal}
          >
            <Plus size={15} />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div className="table-controls">
        <div className="search-box">
          <Search size={15} />
          <input
            type="text"
            className="input-field"
            placeholder="Search description, category, or note..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search transactions"
          />
        </div>

        <select
          className="select-field filter-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by transaction type"
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          className="select-field filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {visibleRows.length === 0 ? (
        <div className="empty-state">
          <h4>No transactions found</h4>
          <p>
            {transactions.length === 0
              ? 'Your ledger is currently empty. Add your first transaction in INR.'
              : 'Try adjusting your search or filter criteria.'}
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onOpenAddModal}
          >
            <Plus size={15} />
            <span>Add Transaction</span>
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((tx) => {
                const isIncome = tx.type === 'income';
                const dotColor = CATEGORY_COLORS[tx.category] || '#64748b';
                return (
                  <tr key={tx.id}>
                    <td>
                      <div className="tx-title-cell">
                        <span className="tx-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {isIncome ? (
                            <ArrowUpRight size={15} color="#34d399" />
                          ) : (
                            <ArrowDownRight size={15} color="#fb7185" />
                          )}
                          {tx.title}
                        </span>
                        {tx.note && <span className="tx-note">{tx.note}</span>}
                      </div>
                    </td>
                    <td>
                      <span className="category-pill">
                        <span
                          className="legend-dot"
                          style={{ backgroundColor: dotColor }}
                        />
                        {tx.category}
                      </span>
                    </td>
                    <td style={{ color: '#94a3b8', whiteSpace: 'nowrap' }}>
                      {formatDisplayDate(tx.date)}
                    </td>
                    <td
                      className={isIncome ? 'amount-income' : 'amount-expense'}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {isIncome ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onDeleteTransaction(tx.id)}
                        title="Delete transaction"
                        aria-label={`Delete ${tx.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

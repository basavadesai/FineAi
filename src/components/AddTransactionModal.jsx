import { useState } from 'react';
import { X, PlusCircle } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/demoData';

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AddTransactionModal({ isOpen, onClose, onAddTransaction }) {
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[1]);
  const [date, setDate] = useState(getTodayISO);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function handleTypeChange(nextType) {
    setType(nextType);
    const nextList =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setCategory(nextList[0]);
    setError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      setError('Please enter a description for this transaction.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount in INR.');
      return;
    }

    onAddTransaction({
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmedTitle,
      type,
      category,
      amount: Math.round(numericAmount * 100) / 100,
      date: date || getTodayISO(),
      note: note.trim(),
      isDemo: false,
    });

    setTitle('');
    setAmount('');
    setNote('');
    setError('');
    onClose();
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-tx-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="add-tx-modal-title" className="modal-title">
            Add New Transaction
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="type-toggle">
            <button
              type="button"
              className={`type-option ${
                type === 'expense' ? 'active-expense' : ''
              }`}
              onClick={() => handleTypeChange('expense')}
            >
              Expense (Outflow)
            </button>
            <button
              type="button"
              className={`type-option ${
                type === 'income' ? 'active-income' : ''
              }`}
              onClick={() => handleTypeChange('income')}
            >
              Income (Inflow)
            </button>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="form-group">
            <label htmlFor="tx-title" className="form-label">
              Title / Merchant
            </label>
            <input
              id="tx-title"
              type="text"
              className="input-field"
              placeholder={
                type === 'income'
                  ? 'e.g., Monthly Salary, Freelance Invoice'
                  : 'e.g., Grocery Store, Rent, Metro Card'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="tx-amount" className="form-label">
                Amount (INR ₹)
              </label>
              <input
                id="tx-amount"
                type="number"
                min="1"
                step="any"
                className="input-field"
                placeholder="e.g., 2500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="tx-date" className="form-label">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                className="input-field"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-category" className="form-label">
              Category
            </label>
            <select
              id="tx-category"
              className="select-field"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tx-note" className="form-label">
              Note (Optional)
            </label>
            <input
              id="tx-note"
              type="text"
              className="input-field"
              placeholder="UPI, card, or short memo"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <PlusCircle size={16} />
              <span>Save Transaction</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

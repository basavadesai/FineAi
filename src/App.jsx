import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import IncomeExpenseChart from './components/IncomeExpenseChart';
import ExpenseCategoryChart from './components/ExpenseCategoryChart';
import RecentTransactions from './components/RecentTransactions';
import MonthlyBudgetOverview from './components/MonthlyBudgetOverview';
import AiFinancialAdvisor from './components/AiFinancialAdvisor';
import AddTransactionModal from './components/AddTransactionModal';
import { DEFAULT_BUDGETS, DEMO_TRANSACTIONS } from './data/demoData';
import { computeFinanceMetrics } from './utils/financeMetrics';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Temporary preview data is explicitly marked as demo data and can be cleared anytime.
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [transactions, setTransactions] = useState(DEMO_TRANSACTIONS);
  const [budgets, setBudgets] = useState(DEFAULT_BUDGETS);

  const metrics = useMemo(
    () => computeFinanceMetrics(transactions, budgets, isDemoMode),
    [transactions, budgets, isDemoMode]
  );

  function handleAddTransaction(newTx) {
    setTransactions((prev) => [newTx, ...prev]);
  }

  function handleDeleteTransaction(id) {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }

  function handleUpdateBudgetLimit(category, newLimit) {
    setBudgets((prev) =>
      prev.map((item) =>
        item.category === category ? { ...item, limit: newLimit } : item
      )
    );
  }

  function handleClearDemoData() {
    setIsDemoMode(false);
    setTransactions((prev) => prev.filter((tx) => !tx.isDemo));
  }

  function handleLoadDemoData() {
    setIsDemoMode(true);
    setTransactions((prev) => {
      const userEntries = prev.filter((tx) => !tx.isDemo);
      return [...userEntries, ...DEMO_TRANSACTIONS];
    });
    setBudgets(DEFAULT_BUDGETS);
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isDemoMode={isDemoMode}
        transactionCount={transactions.length}
      />

      <div className="main-content">
        <Header
          activeTab={activeTab}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          isDemoMode={isDemoMode}
          onClearDemoData={handleClearDemoData}
          onLoadDemoData={handleLoadDemoData}
        />

        <main className="page-body">
          {isDemoMode && (
            <div className="demo-banner" role="status">
              <div className="demo-banner-info">
                <Info size={18} color="#fbbf24" style={{ flexShrink: 0 }} />
                <span>
                  <strong>Demo Preview Data Active:</strong> Sample INR transactions and
                  budgets are shown for UI preview only — not real user data. Supabase and
                  Gemini are not connected yet.
                </span>
              </div>
              <div className="demo-banner-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleClearDemoData}
                >
                  Start Clean
                </button>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <>
              <SummaryCards
                totalIncome={metrics.totalIncome}
                totalExpenses={metrics.totalExpenses}
                balance={metrics.balance}
                savings={metrics.savings}
                savingsRate={metrics.savingsRate}
                isDemoMode={isDemoMode}
              />

              <div className="charts-grid">
                <IncomeExpenseChart
                  data={metrics.monthlyChartData}
                  isDemoMode={isDemoMode}
                />
                <ExpenseCategoryChart
                  data={metrics.categoryPieData}
                  isDemoMode={isDemoMode}
                />
              </div>

              <div className="dashboard-lower-grid">
                <RecentTransactions
                  transactions={transactions}
                  onDeleteTransaction={handleDeleteTransaction}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  isDemoMode={isDemoMode}
                  limitRows={6}
                  onViewAll={() => setActiveTab('transactions')}
                />
                <MonthlyBudgetOverview
                  budgetUsage={metrics.budgetUsage}
                  currentMonthKey={metrics.currentMonthKey}
                  onUpdateBudgetLimit={handleUpdateBudgetLimit}
                  isDemoMode={isDemoMode}
                />
              </div>

              <AiFinancialAdvisor metrics={metrics} isDemoMode={isDemoMode} />
            </>
          )}

          {activeTab === 'transactions' && (
            <RecentTransactions
              transactions={transactions}
              onDeleteTransaction={handleDeleteTransaction}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              isDemoMode={isDemoMode}
            />
          )}

          {activeTab === 'analytics' && (
            <>
              <SummaryCards
                totalIncome={metrics.totalIncome}
                totalExpenses={metrics.totalExpenses}
                balance={metrics.balance}
                savings={metrics.savings}
                savingsRate={metrics.savingsRate}
                isDemoMode={isDemoMode}
              />
              <div className="charts-grid">
                <IncomeExpenseChart
                  data={metrics.monthlyChartData}
                  isDemoMode={isDemoMode}
                />
                <ExpenseCategoryChart
                  data={metrics.categoryPieData}
                  isDemoMode={isDemoMode}
                />
              </div>
            </>
          )}

          {activeTab === 'budgets' && (
            <MonthlyBudgetOverview
              budgetUsage={metrics.budgetUsage}
              currentMonthKey={metrics.currentMonthKey}
              onUpdateBudgetLimit={handleUpdateBudgetLimit}
              isDemoMode={isDemoMode}
            />
          )}

          {activeTab === 'advisor' && (
            <AiFinancialAdvisor metrics={metrics} isDemoMode={isDemoMode} />
          )}
        </main>
      </div>

      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTransaction={handleAddTransaction}
      />
    </div>
  );
}

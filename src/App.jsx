import { useEffect, useMemo, useState } from 'react';
import { Info, AlertCircle, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import IncomeExpenseChart from './components/IncomeExpenseChart';
import ExpenseCategoryChart from './components/ExpenseCategoryChart';
import RecentTransactions from './components/RecentTransactions';
import MonthlyBudgetOverview from './components/MonthlyBudgetOverview';
import AiFinancialAdvisor from './components/AiFinancialAdvisor';
import AddTransactionModal from './components/AddTransactionModal';
import AuthModal from './components/AuthModal';
import { DEFAULT_BUDGETS, DEMO_TRANSACTIONS } from './data/demoData';
import { computeFinanceMetrics } from './utils/financeMetrics';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import {
  createTransaction,
  fetchBudgets,
  fetchTransactions,
  removeTransaction,
  upsertBudget,
} from './services/financeService';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncError, setSyncError] = useState('');

  // Temporary preview data is shown only when not signed into Supabase.
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [transactions, setTransactions] = useState(DEMO_TRANSACTIONS);
  const [budgets, setBudgets] = useState(DEFAULT_BUDGETS);

  async function loadUserWorkspace() {
    setSyncLoading(true);
    setSyncError('');
    try {
      const [remoteTx, remoteBudgets] = await Promise.all([
        fetchTransactions(),
        fetchBudgets(),
      ]);
      setIsDemoMode(false);
      setTransactions(remoteTx);
      setBudgets(remoteBudgets);
    } catch (err) {
      setSyncError(
        err.message || 'Could not load your data from Supabase.'
      );
    } finally {
      setSyncLoading(false);
    }
  }

  useEffect(() => {
    if (!supabase) return undefined;

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        loadUserWorkspace();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        loadUserWorkspace();
      } else {
        setSyncError('');
        setIsDemoMode(true);
        setTransactions(DEMO_TRANSACTIONS);
        setBudgets(DEFAULT_BUDGETS);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const metrics = useMemo(
    () => computeFinanceMetrics(transactions, budgets, isDemoMode),
    [transactions, budgets, isDemoMode]
  );

  async function handleAddTransaction(newTx) {
    if (user) {
      setSyncError('');
      try {
        const saved = await createTransaction(newTx, user.id);
        setTransactions((prev) => [saved, ...prev]);
      } catch (err) {
        setSyncError(err.message || 'Failed to save transaction to Supabase.');
      }
      return;
    }

    setTransactions((prev) => [newTx, ...prev]);
  }

  async function handleDeleteTransaction(id) {
    if (user) {
      setSyncError('');
      const previous = transactions;
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      try {
        await removeTransaction(id);
      } catch (err) {
        setTransactions(previous);
        setSyncError(err.message || 'Failed to delete transaction from Supabase.');
      }
      return;
    }

    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }

  async function handleUpdateBudgetLimit(category, newLimit) {
    const previous = budgets;
    setBudgets((prev) =>
      prev.map((item) =>
        item.category === category ? { ...item, limit: newLimit } : item
      )
    );

    if (user) {
      setSyncError('');
      try {
        await upsertBudget(user.id, category, newLimit);
      } catch (err) {
        setBudgets(previous);
        setSyncError(err.message || 'Failed to update budget limit in Supabase.');
      }
    }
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

  async function handleSignOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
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
        user={user}
        isSupabaseConfigured={isSupabaseConfigured}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <div className="main-content">
        <Header
          activeTab={activeTab}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          isDemoMode={isDemoMode}
          onClearDemoData={handleClearDemoData}
          onLoadDemoData={handleLoadDemoData}
          user={user}
          isSupabaseConfigured={isSupabaseConfigured}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className="page-body">
          {syncError && (
            <div
              className="demo-banner"
              role="alert"
              style={{
                background: 'rgba(244, 63, 94, 0.12)',
                borderColor: 'rgba(244, 63, 94, 0.35)',
              }}
            >
              <div className="demo-banner-info" style={{ color: '#fecdd3' }}>
                <AlertCircle size={18} color="#fb7185" style={{ flexShrink: 0 }} />
                <span>
                  <strong>Supabase Sync Error:</strong> {syncError}
                </span>
              </div>
              {user && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={loadUserWorkspace}
                >
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          {syncLoading && (
            <div className="demo-banner" role="status">
              <div className="demo-banner-info" style={{ color: '#bae6fd' }}>
                <RefreshCw size={16} color="#22d3ee" />
                <span>Syncing your transactions and budgets from Supabase...</span>
              </div>
            </div>
          )}

          {!user && isDemoMode && (
            <div className="demo-banner" role="status">
              <div className="demo-banner-info">
                <Info size={18} color="#fbbf24" style={{ flexShrink: 0 }} />
                <span>
                  <strong>Demo Preview Data Active:</strong> Sample INR transactions and
                  budgets are shown for UI preview only — not real user data.{' '}
                  {isSupabaseConfigured
                    ? 'Sign in to sync your personal ledger with Supabase.'
                    : 'Supabase keys are not set yet.'}
                </span>
              </div>
              <div className="demo-banner-actions">
                {isSupabaseConfigured && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setIsAuthModalOpen(true)}
                  >
                    Sign In to Sync
                  </button>
                )}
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

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

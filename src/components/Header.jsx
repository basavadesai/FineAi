import { Menu, Plus, RotateCcw, Trash, LogIn, LogOut } from 'lucide-react';

const TAB_TITLES = {
  dashboard: {
    title: 'Financial Overview',
    subtitle: 'Track INR cashflow, budgets, and AI advisor readiness',
  },
  transactions: {
    title: 'Transactions Ledger',
    subtitle: 'Search, filter, and manage your income and expense entries',
  },
  analytics: {
    title: 'Cashflow & Category Analytics',
    subtitle: 'Visual breakdown of monthly income vs expenses and spending mix',
  },
  budgets: {
    title: 'Monthly Budget Overview',
    subtitle: 'Customize category limits and monitor monthly utilization',
  },
  advisor: {
    title: 'AI Financial Advisor',
    subtitle: 'Placeholder workspace prepared for future Gemini integration',
  },
};

export default function Header({
  activeTab,
  onOpenSidebar,
  onOpenAddModal,
  isDemoMode,
  onClearDemoData,
  onLoadDemoData,
  user,
  isSupabaseConfigured,
  onOpenAuthModal,
  onSignOut,
}) {
  const current = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="page-title">{current.title}</h2>
          <p className="page-subtitle">{current.subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        {!user && (
          <>
            {isDemoMode ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onClearDemoData}
                title="Clear temporary demo data and start with an empty workspace"
              >
                <Trash size={14} />
                <span>Clear Demo Data</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onLoadDemoData}
                title="Load temporary demo preview data"
              >
                <RotateCcw size={14} />
                <span>Load Demo Data</span>
              </button>
            )}
          </>
        )}

        {isSupabaseConfigured && (
          user ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSignOut}
              title={`Signed in as ${user.email}`}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onOpenAuthModal}
            >
              <LogIn size={14} />
              <span>Sign In</span>
            </button>
          )
        )}

        <button
          type="button"
          className="btn btn-primary"
          onClick={onOpenAddModal}
        >
          <Plus size={17} />
          <span>Add Transaction</span>
        </button>
      </div>
    </header>
  );
}

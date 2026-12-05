import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  Sparkles,
  Wallet,
  X,
  Database,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'analytics', label: 'Analytics', icon: PieChart },
  { id: 'budgets', label: 'Monthly Budgets', icon: Target },
  { id: 'advisor', label: 'AI Advisor', icon: Sparkles, badge: 'Preview' },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  isDemoMode,
  transactionCount,
}) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div>
          <div className="sidebar-brand">
            <div className="brand-lockup">
              <div className="brand-logo">
                <Wallet size={21} />
              </div>
              <div>
                <h1 className="brand-title">FinAI</h1>
                <p className="brand-subtitle">Personal Finance OS</p>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar-nav">
            <span className="sidebar-section-label">Workspace</span>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                >
                  <span className="nav-item-left">
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span className="nav-badge">{item.badge}</span>
                  ) : item.id === 'transactions' ? (
                    <span className="nav-badge">{transactionCount}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-status-card">
            <div className="status-row">
              <span className="status-dot" />
              <span>{isDemoMode ? 'Demo Preview Active' : 'Local Session Only'}</span>
            </div>
            <p className="status-desc">
              {isDemoMode
                ? 'Displaying sample INR preview entries. Clear anytime to enter your own records.'
                : 'Showing your locally entered records. Supabase & Gemini integration pending.'}
            </p>
          </div>

          <div className="sidebar-status-card">
            <div className="status-row">
              <Database size={14} color="#22d3ee" />
              <span>Backend Status</span>
            </div>
            <p className="status-desc">
              Supabase DB: <strong>Not connected</strong>
              <br />
              Gemini AI: <strong>Placeholder</strong>
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

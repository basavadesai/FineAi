import { useMemo, useState } from 'react';
import { Sparkles, Send, Bot, PlugZap } from 'lucide-react';
import { AI_SAMPLE_PROMPTS } from '../data/demoData';
import { formatINR } from '../utils/formatters';

function buildLocalPreviewReply(prompt, metrics, isDemoMode) {
  const topCategory = metrics.categoryPieData[0];
  const overBudget = metrics.budgetUsage.filter((b) => b.isOver);
  const dataContextLabel = isDemoMode ? 'demo preview data' : 'your local entries';

  const lower = prompt.toLowerCase();
  const insights = [];

  if (metrics.totalIncome === 0 && metrics.totalExpenses === 0) {
    return {
      headline: 'No transactions available yet for preview analysis',
      bullets: [
        'Add income or expense entries using the "Add Transaction" button to preview cashflow metrics.',
        'Once Gemini API integration is connected, FinAI will analyze your Supabase ledger and generate personalized INR recommendations.',
      ],
    };
  }

  if (lower.includes('saving') || lower.includes('rate')) {
    insights.push(
      `Based on ${dataContextLabel}, your current net savings stand at ${formatINR(metrics.savings)} (${Math.max(0, metrics.savingsRate)}% of ${formatINR(metrics.totalIncome)} total income).`
    );
    insights.push(
      'Future Gemini integration will project SIP / emergency-fund allocations tailored to your recurring expenses.'
    );
  } else if (lower.includes('overspend') || lower.includes('budget')) {
    if (overBudget.length > 0) {
      insights.push(
        `Categories exceeding monthly limits: ${overBudget
          .map((b) => `${b.category} (${formatINR(b.spent)} / ${formatINR(b.limit)})`)
          .join(', ')}.`
      );
    } else {
      insights.push(
        'All tracked budget categories for the current month are currently within their configured INR limits.'
      );
    }
    if (topCategory) {
      insights.push(
        `Highest overall expense category: ${topCategory.name} at ${formatINR(topCategory.value)}.`
      );
    }
  } else if (lower.includes('50/30/20')) {
    const needs = Math.round(metrics.totalIncome * 0.5);
    const wants = Math.round(metrics.totalIncome * 0.3);
    const savingsTarget = Math.round(metrics.totalIncome * 0.2);
    insights.push(
      `On ${formatINR(metrics.totalIncome)} total income, a 50/30/20 split equals Needs: ${formatINR(needs)}, Wants: ${formatINR(wants)}, Savings/Investments: ${formatINR(savingsTarget)}.`
    );
    insights.push(
      'Connect Gemini in a later milestone to automatically classify your transactions into Needs, Wants, and Savings.'
    );
  } else {
    if (topCategory) {
      insights.push(
        `Largest spending bucket in ${dataContextLabel}: ${topCategory.name} (${formatINR(topCategory.value)}).`
      );
    }
    insights.push(
      `Current net balance is ${formatINR(metrics.balance)} across ${formatINR(metrics.totalIncome)} income and ${formatINR(metrics.totalExpenses)} expenses.`
    );
    insights.push(
      'Gemini AI Advisor is currently a UI placeholder; live natural-language financial coaching will activate once the Gemini API backend is wired.'
    );
  }

  return {
    headline: `Local Placeholder Preview for: "${prompt}"`,
    bullets: insights,
  };
}

export default function AiFinancialAdvisor({ metrics, isDemoMode }) {
  const [question, setQuestion] = useState('');
  const [activePrompt, setActivePrompt] = useState(AI_SAMPLE_PROMPTS[0]);

  const previewResponse = useMemo(
    () => buildLocalPreviewReply(activePrompt, metrics, isDemoMode),
    [activePrompt, metrics, isDemoMode]
  );

  function handleAsk(e) {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    setActivePrompt(trimmed);
    setQuestion('');
  }

  return (
    <section className="card ai-advisor-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Sparkles size={18} color="#a78bfa" />
            <span>AI Financial Advisor</span>
            <span className="tag-badge purple">Gemini Placeholder</span>
          </h2>
          <p className="card-subtitle">
            Future Gemini-powered personal finance assistant (frontend preview)
          </p>
        </div>
      </div>

      <div className="ai-placeholder-box">
        <div className="ai-placeholder-header">
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#22d3ee',
            }}
          >
            <PlugZap size={16} />
            Gemini API Integration Pending
          </span>
          <span className="tag-badge cyan">Not Connected Yet</span>
        </div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
          This section reserves the UI slot for future Google Gemini integration.
          Responses shown below are local rule-based previews computed from your
          visible UI state — no external AI API is called yet.
        </p>
      </div>

      <div className="ai-prompts-grid">
        {AI_SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="ai-prompt-chip"
            onClick={() => setActivePrompt(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="ai-response-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.86rem',
              fontWeight: 600,
              color: '#f1f5f9',
            }}
          >
            <Bot size={16} color="#a78bfa" />
            {previewResponse.headline}
          </span>
          <span className="tag-badge demo">Local Preview</span>
        </div>

        <ul className="ai-insights-list">
          {previewResponse.bullets.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      </div>

      <form className="ai-input-row" onSubmit={handleAsk}>
        <input
          type="text"
          className="input-field"
          placeholder="Try a sample prompt (Gemini connection coming soon)..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          aria-label="Ask AI Financial Advisor placeholder"
        />
        <button type="submit" className="btn btn-primary">
          <Send size={15} />
          <span>Preview</span>
        </button>
      </form>
    </section>
  );
}

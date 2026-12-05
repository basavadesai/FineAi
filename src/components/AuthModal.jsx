import { useState } from 'react';
import { X, LogIn, UserPlus, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function AuthModal({ isOpen, onClose }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!supabase) {
      setError('Supabase environment variables are missing.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }

    setLoading(true);
    setError('');
    setInfoMessage('');

    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInError) throw signInError;
        setPassword('');
        onClose();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          setPassword('');
          onClose();
        } else {
          setInfoMessage(
            'Account created! Check your email to confirm your address, then sign in.'
          );
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="auth-modal-title" className="modal-title">
            {mode === 'signin' ? 'Sign In to FinAI' : 'Create FinAI Account'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close authentication modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="type-toggle">
          <button
            type="button"
            className={`type-option ${mode === 'signin' ? 'active-income' : ''}`}
            onClick={() => {
              setMode('signin');
              setError('');
              setInfoMessage('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`type-option ${mode === 'signup' ? 'active-income' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
              setInfoMessage('');
            }}
          >
            Create Account
          </button>
        </div>

        <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 0, marginBottom: '14px', lineHeight: 1.45 }}>
          <ShieldCheck
            size={15}
            color="#22d3ee"
            style={{ verticalAlign: 'text-bottom', marginRight: '6px' }}
          />
          Secured by Supabase Auth & Row Level Security. Only your account can access your records.
        </p>

        {error && <p className="form-error">{error}</p>}
        {infoMessage && (
          <p
            style={{
              margin: '0 0 12px',
              padding: '10px 12px',
              borderRadius: '9px',
              background: 'rgba(6, 182, 212, 0.14)',
              border: '1px solid rgba(34, 211, 238, 0.35)',
              color: '#67e8f9',
              fontSize: '0.82rem',
            }}
          >
            {infoMessage}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="auth-email" className="form-label">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="input-field"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password" className="form-label">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="input-field"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {mode === 'signin' ? <LogIn size={16} /> : <UserPlus size={16} />}
              <span>
                {loading
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign In'
                    : 'Sign Up'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

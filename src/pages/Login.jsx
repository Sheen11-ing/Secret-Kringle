import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, LogIn, Sparkles } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signIn, signInDemo, isAwsBackendEnabled } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    try {
      setSubmitting(true);
      await signIn({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to log in right now.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(userId = 'u-alex') {
    setError('');
    try {
      setSubmitting(true);
      await signInDemo(userId);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="container">
        <div className="card auth-card">
          <div className="auth-header">
            <span className="pill pill-gold">
              {isAwsBackendEnabled ? 'Amazon Cognito' : 'Mock Auth • Demo Mode'}
            </span>
            <h1>Welcome Back</h1>
            <p>Sign in to view your Christmas groups, private Secret Santa match, and wishlist.</p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack" noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="alex@secretkringle.demo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={submitting} className="btn-full">
              <LogIn size={18} />
              {submitting ? 'Signing in...' : 'Log In'}
            </Button>
          </form>

          {!isAwsBackendEnabled && (
            <>
              <div className="auth-divider">
                <span>or try instantly with demo data</span>
              </div>

              <div className="demo-login-box">
                <Button
                  type="button"
                  variant="gold"
                  size="md"
                  className="btn-full"
                  onClick={() => handleDemoLogin('u-alex')}
                  disabled={submitting}
                >
                  <Sparkles size={17} />
                  One-Click Demo Login (Alex — Organizer)
                </Button>
                <div className="demo-switch-row">
                  <button
                    type="button"
                    className="demo-chip"
                    onClick={() => handleDemoLogin('u-maya')}
                    disabled={submitting}
                  >
                    Demo: Maya Lin
                  </button>
                  <button
                    type="button"
                    className="demo-chip"
                    onClick={() => handleDemoLogin('u-sam')}
                    disabled={submitting}
                  >
                    Demo: Samira Patel
                  </button>
                </div>
                <p className="field-hint" style={{ marginBottom: 0, textAlign: 'center' }}>
                  Demo accounts run locally via <code>authService.js</code> until Amazon Cognito is
                  connected.
                </p>
              </div>
            </>
          )}

          <p className="auth-footer-text">
            New to Secret Kringle? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

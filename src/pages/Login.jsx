import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogIn, MailCheck } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signIn, confirmSignUp, resendCode, isAwsBackendEnabled } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    try {
      setSubmitting(true);
      await signIn({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.message || 'Unable to log in right now.';
      if (msg.includes('CONFIRM_SIGN_UP') || err.name === 'UserNotConfirmedException') {
        setNeedsVerification(true);
        setNotice(`Please enter the 6-digit verification code sent to ${email.trim().toLowerCase()}.`);
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirm(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!verificationCode.trim()) {
      setError('Please enter the 6-digit verification code from your email.');
      return;
    }

    try {
      setSubmitting(true);
      await confirmSignUp({
        email,
        password,
        code: verificationCode,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setError('');
    setNotice('');
    try {
      await resendCode(email);
      setNotice(`A fresh verification code was sent to ${email.trim().toLowerCase()}.`);
    } catch (err) {
      setError(err.message || 'Could not resend code.');
    }
  }

  return (
    <section className="auth-section">
      <div className="container">
        <div className="card auth-card">
          <div className="auth-header">
            <span className="pill pill-gold">
              {isAwsBackendEnabled ? 'Amazon Cognito' : 'Secret Kringle Account'}
            </span>
            <h1>{needsVerification ? 'Verify Your Email' : 'Welcome Back'}</h1>
            <p>
              {needsVerification
                ? 'Confirm your email address to finish signing in to your Secret Kringle account.'
                : 'Sign in to view your Christmas groups, private Secret Santa match, and wishlist.'}
            </p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>{notice}</span>
            </div>
          )}

          {needsVerification ? (
            <form onSubmit={handleConfirm} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="login-verify-code">Verification code</label>
                <input
                  id="login-verify-code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                />
              </div>

              <Button type="submit" variant="gold" size="lg" loading={submitting} className="btn-full">
                <MailCheck size={18} />
                {submitting ? 'Verifying...' : 'Confirm & Sign In'}
              </Button>

              <Button type="button" variant="ghost" size="sm" onClick={handleResend}>
                Resend verification code
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="login-email">Email address</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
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

              <Button type="submit" variant="gold" size="lg" loading={submitting} className="btn-full">
                <LogIn size={18} />
                {submitting ? 'Signing in...' : 'Log In'}
              </Button>
            </form>
          )}

          <p className="auth-footer-text">
            New to Secret Kringle? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

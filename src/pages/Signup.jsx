import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MailCheck, UserPlus } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signUp, confirmSignUp, resendCode, isAwsBackendEnabled } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    city: '',
    interests: '',
    password: '',
    confirmPassword: '',
  });
  const [pendingEmail, setPendingEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!form.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < (isAwsBackendEnabled ? 8 : 6)) {
      setError(
        `Password must be at least ${isAwsBackendEnabled ? 8 : 6} characters long.`
      );
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await signUp(form);
      if (res?.needsConfirmation) {
        setPendingEmail(res.email);
        setNotice(`We sent a verification code to ${res.email}. Enter it below to finish signup.`);
        return;
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create your account.');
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
        email: pendingEmail,
        password: form.password,
        code: verificationCode,
      });
      navigate('/dashboard', { replace: true });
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
      await resendCode(pendingEmail);
      setNotice(`A fresh verification code was sent to ${pendingEmail}.`);
    } catch (err) {
      setError(err.message || 'Could not resend code.');
    }
  }

  return (
    <section className="auth-section">
      <div className="container">
        <div className="card auth-card">
          <div className="auth-header">
            <span className="pill pill-forest">
              {isAwsBackendEnabled ? 'Amazon Cognito' : 'Mock Auth • Demo Mode'}
            </span>
            <h1>{pendingEmail ? 'Verify Your Email' : 'Join the Celebration'}</h1>
            <p>
              {pendingEmail
                ? 'Confirm your email address to activate your Secret Kringle account.'
                : 'Create your Secret Kringle account to start or join a Christmas exchange.'}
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

          {pendingEmail ? (
            <form onSubmit={handleConfirm} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="verify-code">Verification code</label>
                <input
                  id="verify-code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                />
              </div>

              <Button type="submit" variant="primary" size="lg" disabled={submitting} className="btn-full">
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
                <label htmlFor="signup-name">Full name</label>
                <input
                  id="signup-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="signup-email">Email address</label>
                <input
                  id="signup-email"
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="signup-city">City (optional)</label>
                  <input
                    id="signup-city"
                    type="text"
                    placeholder="Your city"
                    value={form.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="signup-interests">Interests (optional)</label>
                  <input
                    id="signup-interests"
                    type="text"
                    placeholder="Your hobbies or interests"
                    value={form.interests}
                    onChange={(e) => handleChange('interests', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="signup-password">Password</label>
                  <input
                    id="signup-password"
                    type="password"
                    placeholder={isAwsBackendEnabled ? 'Min. 8 chars (Aa1!)' : 'Min. 6 characters'}
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="signup-confirm">Confirm password</label>
                  <input
                    id="signup-confirm"
                    type="password"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" disabled={submitting} className="btn-full">
                <UserPlus size={18} />
                {submitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>
          )}

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

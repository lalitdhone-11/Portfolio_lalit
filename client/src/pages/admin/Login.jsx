import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { useSeo } from '../../hooks/useSeo';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';

export function Login() {
  useSeo({ title: 'Admin Login — DevStudio CMS', robots: 'noindex, nofollow' });
  const { isAuthenticated, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAuthenticated) {
    const target = location.state?.from;
    const safeTarget =
      typeof target === 'string' && target.startsWith('/admin') && target !== '/admin/login'
        ? target
        : '/admin/dashboard';
    return <Navigate to={safeTarget} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login({ email: email.trim(), password });
      const target = location.state?.from;
      const safeTarget =
        typeof target === 'string' && target.startsWith('/admin') && target !== '/admin/login'
          ? target
          : '/admin/dashboard';
      navigate(safeTarget, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center font-mono text-title-md font-semibold">
            DS
          </div>
          <h1 className="font-display text-headline-lg text-on-surface">DevStudio CMS</h1>
          <p className="text-body-sm text-on-surface-variant">
            Sign in to manage portfolio pages, projects, skills, and messages.
          </p>
        </div>

        <Card variant="elevated" padding="p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded border border-error/40 bg-error-container/50 px-3.5 py-2.5 text-body-sm text-error flex items-center gap-2"
              >
                <Icon name="error" size={18} />
                <span>{error}</span>
              </div>
            )}

            <Input
              id="admin-email"
              type="email"
              label="Admin email"
              icon="mail"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <div className="relative">
              <Input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                label="Password"
                icon="lock"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                inputClassName="pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-[38px] text-outline hover:text-on-surface"
              >
                <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={19} />
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full" icon="login" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in to Dashboard'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

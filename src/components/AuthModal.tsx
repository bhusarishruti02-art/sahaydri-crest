import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, UserPlus, X } from 'lucide-react';
import type { AdminStatus, UserAccount } from '../types/realEstate';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, user: UserAccount) => void;
}

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register' | 'admin'>('login');
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({
    claimed: false,
    envConfigured: false,
  });

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    fetch('/api/auth/admin-status')
      .then((r) => r.json())
      .then((data: AdminStatus) => setAdminStatus(data))
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign-in failed.');
      } else {
        onAuthenticated(data.token, data.user);
        onClose();
      }
    } catch {
      setError('Network error during sign-in.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
      } else {
        onAuthenticated(data.token, data.user);
        onClose();
      }
    } catch {
      setError('Network error during registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (adminStatus.envConfigured) {
        const res = await fetch('/api/auth/admin-passcode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Invalid passcode.');
        } else {
          onAuthenticated(data.token, data.user);
          onClose();
        }
      } else if (!adminStatus.claimed) {
        const res = await fetch('/api/auth/claim-admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Unable to create admin account.');
        } else {
          onAuthenticated(data.token, data.user);
          onClose();
        }
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Admin sign-in failed.');
        } else if (data.user?.role !== 'admin') {
          setError('This account does not have administrator privileges.');
        } else {
          onAuthenticated(data.token, data.user);
          onClose();
        }
      }
    } catch {
      setError('Network error while connecting to portal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Client & Partner Portal"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#111115] border border-[#26262F] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#22222A] bg-[#15151B]">
          <h2 className="font-display text-2xl text-[#F5F2EB]">Sahyadri Crest Portal</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal"
            className="w-9 h-9 rounded-lg border border-[#2C2C35] flex items-center justify-center text-[#F5F2EB] hover:border-[#C9A86A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#18181E] border border-[#25252E]">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'login' ? 'bg-[#C9A86A] text-[#0B0B0D]' : 'text-[#A39E93] hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'register' ? 'bg-[#C9A86A] text-[#0B0B0D]' : 'text-[#A39E93] hover:text-white'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                setError('');
              }}
              className={`py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'admin' ? 'bg-[#C9A86A] text-[#0B0B0D]' : 'text-[#A39E93] hover:text-white'
              }`}
            >
              Admin
            </button>
          </div>

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <p className="text-xs text-[#9E998E]">
                Access your saved Kedgaon &amp; Ahilyanagar property wishlist and visit schedule.
              </p>
              <div>
                <label className="block text-xs text-[#A39E93] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@domain.in"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A39E93] mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-5 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors disabled:opacity-60"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <p className="text-xs text-[#9E998E]">
                Create a client account to save shortlisted residential and commercial listings.
              </p>
              <div>
                <label className="block text-xs text-[#A39E93] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Snehal Deshmukh"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A39E93] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="snehal@domain.in"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A39E93] mb-1">Password (min. 8 characters)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create strong password"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                {loading ? 'Creating Account...' : 'Create Member Account'}
              </button>
            </form>
          )}

          {tab === 'admin' && (
            <form onSubmit={handleAdminAction} className="space-y-4">
              {adminStatus.envConfigured ? (
                <>
                  <div className="flex items-center gap-2 text-xs text-[#DFC48F]">
                    <KeyRound className="w-4 h-4 shrink-0" />
                    <span>Enter the configured administrator passcode.</span>
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Administrator Passcode</label>
                    <input
                      type="password"
                      required
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter server passcode"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </>
              ) : !adminStatus.claimed ? (
                <>
                  <div className="p-3 rounded-lg bg-[#18181F] border border-[#C9A86A]/30 text-xs text-[#DFC48F] flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Initial Setup: Claim the primary Managing Partner account below to manage listings &amp; inquiries.
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Partner Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Managing Partner"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Admin Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@sahyadricrest.in"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Admin Password (min. 8 characters)</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create admin password"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs text-[#9E998E]">
                    Sign in with your claimed administrator credentials to manage properties and inquiries.
                  </p>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Admin Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@sahyadricrest.in"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Admin Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </>
              )}
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-5 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors disabled:opacity-60"
              >
                {loading
                  ? 'Verifying...'
                  : adminStatus.envConfigured
                    ? 'Unlock Admin Console'
                    : !adminStatus.claimed
                      ? 'Claim & Open Admin Dashboard'
                      : 'Sign In as Admin'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

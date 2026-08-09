import React, { useState } from 'react';
import { AuthUser } from '../types';
import { loadRegisteredUsersFromStorage, saveRegisteredUsersToStorage } from '../utils/storage';

interface AuthModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onLoginSuccess: (user: AuthUser) => void;
  allowDismiss?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  allowDismiss = true,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  
  // Sign In states
  const [signInEmail, setSignInEmail] = useState('alex.johnson@traveler.io');
  const [signInPassword, setSignInPassword] = useState('••••••••');
  
  // Sign Up states
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpAirport, setSignUpAirport] = useState('SFO');
  const [signUpTier, setSignUpTier] = useState('Premier Platinum Voyager');
  const [signUpAvatar, setSignUpAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80');

  // Feedback states
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const avatarOptions = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
  ];

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const email = signInEmail.trim().toLowerCase();
    const users = loadRegisteredUsersFromStorage();
    const existing = users.find((u) => u.email.toLowerCase() === email);

    if (existing) {
      onLoginSuccess(existing);
      if (onClose) onClose();
    } else {
      // Auto-create profile if email not found or fallback
      const newUser: AuthUser = {
        id: `user-${Date.now()}`,
        name: email.split('@')[0].replace('.', ' ').toUpperCase(),
        email: email,
        avatarUrl: avatarOptions[0],
        membershipTier: 'Voyager Member',
        homeAirport: 'SFO',
        frequentFlyerNo: `FF-${Math.floor(1000000 + Math.random() * 9000000)}`,
        createdAt: new Date().toISOString().split('T')[0],
      };
      const updatedUsers = [...users, newUser];
      saveRegisteredUsersToStorage(updatedUsers);
      onLoginSuccess(newUser);
      if (onClose) onClose();
    }
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!signUpName.trim() || !signUpEmail.trim()) {
      setErrorMessage('Please provide both full name and email address.');
      return;
    }

    const users = loadRegisteredUsersFromStorage();
    const existing = users.find((u) => u.email.toLowerCase() === signUpEmail.trim().toLowerCase());

    if (existing) {
      setErrorMessage('A member profile with this email already exists. Please sign in instead.');
      return;
    }

    const newUser: AuthUser = {
      id: `user-${Date.now()}`,
      name: signUpName.trim(),
      email: signUpEmail.trim(),
      avatarUrl: signUpAvatar,
      membershipTier: signUpTier,
      homeAirport: signUpAirport.trim().toUpperCase() || 'SFO',
      frequentFlyerNo: `VP-${Math.floor(1000000 + Math.random() * 9000000)}`,
      createdAt: new Date().toISOString().split('T')[0],
    };

    const updatedUsers = [...users, newUser];
    saveRegisteredUsersToStorage(updatedUsers);
    onLoginSuccess(newUser);
    if (onClose) onClose();
  };

  const handleQuickDemoUser = (email: string) => {
    const users = loadRegisteredUsersFromStorage();
    const user = users.find((u) => u.email === email) || users[0];
    onLoginSuccess(user);
    if (onClose) onClose();
  };

  const handleForgotReset = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('A passkey reset link has been dispatched to your email address.');
    setTimeout(() => {
      setSuccessMessage(null);
      setAuthMode('signin');
    }, 2500);
  };

  return (
    <div
      id="auth-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-sm transition-opacity animate-in fade-in duration-200 font-sans"
    >
      <div
        id="auth-card"
        className="w-full max-w-lg bg-[#F4F1EE] p-6 sm:p-8 relative flex flex-col gap-6 z-10 border-2 border-[#1A1A1A] shadow-2xl max-h-[95vh] overflow-y-auto"
      >
        {/* Header Branding */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1A1A1A]/20">
          <div>
            <span className="text-[9px] uppercase tracking-[0.35em] font-bold text-[#1A1A1A]/50 block">
              MEMBER ACCESS DISPATCH
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif italic text-[#1A1A1A]">
              Voyager Passport
            </h2>
          </div>

          {allowDismiss && onClose && (
            <button
              onClick={onClose}
              aria-label="Close"
              className="text-[#1A1A1A] hover:bg-[#EAE7E4] p-1 border border-[#1A1A1A]/20 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          )}
        </div>

        {/* Tab Switcher: Sign In vs Sign Up */}
        {authMode !== 'forgot' && (
          <div className="flex border border-[#1A1A1A] p-0.5 bg-white">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs uppercase font-bold tracking-wider transition-all cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-[#1A1A1A] text-[#F4F1EE]'
                  : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
              }`}
            >
              Sign In (Passkey)
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs uppercase font-bold tracking-wider transition-all cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-[#1A1A1A] text-[#F4F1EE]'
                  : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3 bg-red-100 border border-red-300 text-red-800 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-medium">
            {successMessage}
          </div>
        )}

        {/* Form 1: SIGN IN */}
        {authMode === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70 block mb-1">
                Member Email / Identifier
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-[#1A1A1A]/40 text-base">
                  mail
                </span>
                <input
                  type="email"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  placeholder="alex.johnson@traveler.io"
                  className="w-full p-2.5 pl-9 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70">
                  Security Passkey / Password
                </label>
                <button
                  type="button"
                  onClick={() => setAuthMode('forgot')}
                  className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/60 hover:underline cursor-pointer"
                >
                  Forgot Passkey?
                </button>
              </div>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-[#1A1A1A]/40 text-base">
                  lock
                </span>
                <input
                  type="password"
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 pl-9 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              id="auth-signin-btn"
              className="w-full py-3.5 bg-[#1A1A1A] text-[#F4F1EE] font-bold text-xs uppercase tracking-[0.25em] hover:bg-black transition-all cursor-pointer border border-[#1A1A1A] shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">login</span>
              Authenticate & Enter
            </button>

            {/* Quick Demo Access Bar */}
            <div className="pt-4 border-t border-[#1A1A1A]/15 space-y-2">
              <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/50 block">
                ONE-CLICK DEMO ACCESS
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemoUser('alex.johnson@traveler.io')}
                  className="p-2 bg-white border border-[#1A1A1A]/15 hover:border-[#1A1A1A] text-left transition-all cursor-pointer flex items-center gap-2"
                >
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                    alt="Alex"
                    className="w-6 h-6 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold truncate text-[#1A1A1A]">Alex Johnson</p>
                    <span className="text-[8px] text-[#1A1A1A]/50 uppercase block">Premier Member</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemoUser('sophia.chen@voyager.com')}
                  className="p-2 bg-white border border-[#1A1A1A]/15 hover:border-[#1A1A1A] text-left transition-all cursor-pointer flex items-center gap-2"
                >
                  <img
                    src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
                    alt="Sophia"
                    className="w-6 h-6 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold truncate text-[#1A1A1A]">Sophia Chen</p>
                    <span className="text-[8px] text-[#1A1A1A]/50 uppercase block">Ambassador Tier</span>
                  </div>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Form 2: SIGN UP */}
        {authMode === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70 block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  placeholder="e.g. Liam Vance"
                  className="w-full p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70 block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  placeholder="liam.vance@voyager.io"
                  className="w-full p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70 block mb-1">
                  Home Airport IATA
                </label>
                <input
                  type="text"
                  value={signUpAirport}
                  onChange={(e) => setSignUpAirport(e.target.value.toUpperCase())}
                  placeholder="SFO / LHR / JFK"
                  className="w-full p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono uppercase text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70 block mb-1">
                  Membership Tier
                </label>
                <select
                  value={signUpTier}
                  onChange={(e) => setSignUpTier(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none cursor-pointer"
                >
                  <option value="Premier Platinum Voyager">Premier Platinum Voyager</option>
                  <option value="First Class Ambassador">First Class Ambassador</option>
                  <option value="Executive Club Member">Executive Club Member</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70 block mb-1.5">
                Choose Profile Avatar
              </label>
              <div className="flex gap-3">
                {avatarOptions.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSignUpAvatar(url)}
                    className={`w-11 h-11 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                      signUpAvatar === url ? 'border-[#1A1A1A] scale-110' : 'border-transparent opacity-60'
                    }`}
                  >
                    <img src={url} alt="avatar" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              id="auth-signup-btn"
              className="w-full py-3.5 bg-[#1A1A1A] text-[#F4F1EE] font-bold text-xs uppercase tracking-[0.25em] hover:bg-black transition-all cursor-pointer border border-[#1A1A1A] shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">how_to_reg</span>
              Register Member Passport
            </button>
          </form>
        )}

        {/* Form 3: FORGOT PASSKEY */}
        {authMode === 'forgot' && (
          <form onSubmit={handleForgotReset} className="space-y-4">
            <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
              Enter your registered member email address to receive an instant authentication passkey reset link.
            </p>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70 block mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="name@example.com"
                className="w-full p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className="flex-1 py-2.5 border border-[#1A1A1A]/30 text-xs uppercase font-bold tracking-wider text-[#1A1A1A] hover:bg-[#EAE7E4] transition-colors cursor-pointer"
              >
                Back to Sign In
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#1A1A1A] text-[#F4F1EE] text-xs uppercase font-bold tracking-wider hover:bg-black transition-colors cursor-pointer"
              >
                Dispatch Reset
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

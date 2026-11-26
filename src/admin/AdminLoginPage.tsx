import React, { useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { LogOut, ShieldCheck } from 'lucide-react';
import { MonogramT } from '../components/OrnamentIcons';
import { auth, googleProvider } from '../firebase';

interface AdminLoginPageProps {
  unauthorizedEmail?: string | null;
}

export function AdminLoginPage({ unauthorizedEmail }: AdminLoginPageProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setError(
          'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.'
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to sign in with Google right now.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    setError(null);
    setLoading(true);
    try {
      await signOut(auth);
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to switch Google account right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#262921] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-[#FBF8F3] border border-[#282B23]/12 shadow-[0_18px_48px_rgba(38,41,33,0.06)] p-7 sm:p-10">
        {/* Branding Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-[#3B3F33] text-[#F5F0E8] flex items-center justify-center mb-4 border border-[#B79C66]/60">
            <MonogramT className="w-7 h-7" />
          </div>
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#6B705F]">
            Tayyaba Portfolio
          </p>
          <h1 className="mt-1.5 font-serif-display text-3xl font-normal tracking-tight text-[#262921]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#585C50]">
            Private workspace for managing portfolio projects and visitor
            analytics.
          </p>
        </div>

        <div className="mb-6 p-3.5 bg-[#EDE7DC]/70 border border-[#B79C66]/45 flex items-start gap-2.5 text-xs text-[#4B4F43]">
          <ShieldCheck
            className="w-4 h-4 text-[#9E824D] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>
            Secured with Firebase Authentication. Sign in with your verified
            administrator Google account to manage projects and analytics.
          </span>
        </div>

        {unauthorizedEmail && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-[#FDF3F2] border border-[#9B3B2E]/30 text-sm text-[#8B2E22]"
          >
            Access denied for <strong>{unauthorizedEmail}</strong>. Please sign
            in with an authorized administrator Google account.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-[#FDF3F2] border border-[#9B3B2E]/30 text-sm text-[#8B2E22]"
          >
            {error}
          </div>
        )}

        {unauthorizedEmail ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleSwitchAccount}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-[#3B3F33] text-[#F5F0E8] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#2C2F27] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>
                {loading ? 'Opening Google Sign-In...' : 'Switch Google Account'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-[#282B23]/25 text-xs font-medium tracking-[0.14em] uppercase text-[#262921] hover:bg-[#EDE7DC] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 bg-[#3B3F33] text-[#F5F0E8] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#2C2F27] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            <span>
              {loading ? 'Signing In...' : 'Sign in with Google'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

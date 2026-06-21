'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Droplet, AlertCircle } from 'lucide-react';

function LoginPageContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorQuery = searchParams.get('error');

  const [err, setErr] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Map OAuth callback error queries to user-friendly messages
  useEffect(() => {
    if (errorQuery) {
      switch (errorQuery) {
        case 'google_not_configured':
          setErr('Google Client ID is not configured in your .env file. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.');
          break;
        case 'no_code_provided':
          setErr('Google OAuth did not return an authorization code.');
          break;
        case 'token_exchange_failed':
          setErr('Could not exchange authorization code with Google. Please check your credentials and internet connection.');
          break;
        case 'failed_fetching_user_info':
          setErr('Failed to retrieve user profile information from Google.');
          break;
        case 'email_not_provided':
          setErr('Google did not return a verified email address for this account.');
          break;
        case 'internal_server_error':
          setErr('An internal server error occurred during Google authentication.');
          break;
        default:
          setErr('An error occurred during sign in. Please try again.');
      }
    }
  }, [errorQuery]);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'ADMIN') {
        router.replace('/admin/dashboard');
      } else if (user.role === 'TECHNICIAN') {
        router.replace('/technician');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [user, loading, router]);

  const handleGoogleLogin = () => {
    setIsSubmitting(true);
    // Redirect to backend endpoint which generates Google OAuth URL
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center py-20 px-4 sm:px-6 relative overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Decorative blurred backgrounds */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-sky-500/10 dark:bg-sky-400/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-sky-500/10 dark:bg-sky-400/5 blur-3xl" />

      <div className="glass-card max-w-md w-full p-8 rounded-3xl relative z-10 space-y-6">
        {/* Brand */}
        <div className="text-center flex flex-col items-center gap-2">
          <Link href="/" className="flex items-center gap-2 font-bold text-2xl text-slate-800 dark:text-white">
            <Droplet className="h-7 w-7 text-sky-500 fill-sky-200" />
            <span>AquaCare <span className="text-sky-500 font-light">Pro</span></span>
          </Link>
          <h2 className="text-xl font-extrabold text-slate-855 dark:text-white mt-4">Account Sign In</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Sign in with your Google account to access your dashboard.</p>
        </div>

        {err && (
          <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-950 rounded-2xl text-red-500 text-xs flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
            <span>{err}</span>
          </div>
        )}

        {/* Google Login Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-3 py-3.5 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-all shadow-sm hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer disabled:opacity-50"
        >
          {/* Beautiful Google G SVG icon */}
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" width="100%" height="100%">
            <path
              fill="#EA4335"
              d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.281 1.69 15.542 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.985 0-.74-.08-1.302-.178-1.78H12.24z"
            />
          </svg>
          <span>{isSubmitting ? 'Connecting...' : 'Sign in with Google'}</span>
        </button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow flex items-center justify-center py-32 space-y-4">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-550 dark:text-slate-400">Preparing login screen...</p>
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
}

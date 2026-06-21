'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ForgotPasswordPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return (
    <div className="flex-grow flex items-center justify-center py-32 bg-slate-50 dark:bg-slate-955">
      <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
      <p className="ml-3 text-sm text-slate-550 dark:text-slate-400">Redirecting to Login...</p>
    </div>
  );
}

'use client';

import { useEffect, use } from 'react';
import { useRouter } from 'next/navigation';

export default function VerifyWarrantyCodeRedirect({
  params
}: {
  params: Promise<{ code: string }>
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { code } = resolvedParams;

  useEffect(() => {
    if (code) {
      router.replace(`/verify-warranty?code=${encodeURIComponent(code)}`);
    }
  }, [code, router]);

  return (
    <div className="flex flex-col items-center justify-center py-32 space-y-4">
      <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-slate-500 dark:text-slate-400">Loading warranty certificate details...</p>
    </div>
  );
}

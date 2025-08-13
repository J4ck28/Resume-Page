'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, ChevronRight } from 'lucide-react';

export default function FormTypePage({ params }: { params: Promise<{ lang: string }> }) {
  const router = useRouter();
  const { lang } = use(params);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Preload the homepage for smoother transition
    router.prefetch(`/${lang}`);

    // Simulate loading progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 20;
      });
    }, 100);

    // Redirect with delay for better UX
    const redirectTimer = setTimeout(() => {
      router.replace(`/${lang}`);
    }, 600);

    // Cleanup function
    return () => {
      clearInterval(progressInterval);
      clearTimeout(redirectTimer);
    };
  }, [router, lang]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-background via-background to-emerald-50/40 dark:from-background dark:via-background dark:to-emerald-950/30 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <div className="absolute top-0 left-0 right-0 w-[95%] h-96 bg-gradient-to-br from-emerald-300/15 via-teal-200/10 to-transparent dark:from-emerald-700/15 dark:via-teal-800/10 dark:to-transparent blur-[120px] transform -translate-y-1/4 rounded-full mx-auto animate-pulse"></div>
        
        <div className="absolute top-[20%] left-[15%] w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400/10 to-teal-300/5 blur-xl animate-float-slow"></div>
        <div className="absolute bottom-[20%] right-[10%] w-32 h-32 rounded-full bg-gradient-to-br from-emerald-500/10 to-teal-400/5 blur-xl animate-float-medium"></div>
      </div>

      {/* Main loading content */}
      <div className="flex flex-col items-center gap-6 text-center relative z-10 animate-fade-in">
        {/* Logo/Brand */}
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500">
            Huntier
          </h1>
        </div>

        {/* Loading spinner */}
        <div className="relative">
          <div className="w-16 h-16 border-4 border-emerald-100 dark:border-emerald-900/30 rounded-full"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>

        {/* Progress bar */}
        <div className="w-64 bg-emerald-100 dark:bg-emerald-900/30 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        {/* Status message */}
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="text-sm">
            {lang === 'en' ? 'Redirecting you to homepage' : '正在跳转到主页'}
          </span>
          <ChevronRight className="h-4 w-4 animate-pulse" />
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }

        @keyframes float-medium {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-90deg); }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }

        .animate-float-slow {
          animation: float-slow 4s ease-in-out infinite;
        }

        .animate-float-medium {
          animation: float-medium 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
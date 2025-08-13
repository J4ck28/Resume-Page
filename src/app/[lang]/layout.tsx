'use client';

import { Footer } from "@/components/layout/footer";
import { usePathname } from "next/navigation";
import { use } from "react";

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }> | { lang: string };
}) {
  const resolvedParams = use(params);
  const lang = resolvedParams.lang;
  const pathname = usePathname();
  
  // Hide footer on formtype page
  const hideFooter = pathname.includes('/formtype');

  return (
    <div className="flex min-h-screen flex-col overflow-hidden">
      <main className="flex-1 w-full isolate">
        {children}
      </main>
      {!hideFooter && <Footer lang={lang} />}
    </div>
  );
}

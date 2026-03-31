"use client";

import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import Header from "./Header";
import { NO_HEADER_ROUTES } from "@/lib/constant";
import { stripLocale } from "@/lib/i18n";
import { useCallback, useState } from "react";

const queryClient = new QueryClient();

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const pathWithoutLocale = stripLocale(pathname || "/");
  const [headerHeight, setHeaderHeight] = useState(100);

  const isAuthPage = NO_HEADER_ROUTES.includes(pathWithoutLocale);

  const handleHeaderHeight = useCallback((h: number) => {
    setHeaderHeight(h);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {!isAuthPage && <Header onHeightChange={handleHeaderHeight} />}
      <main className="relative min-h-screen">
        <div className="fixed inset-0 z-0 bg-[url('/images/patterns/flower.webp')] bg-cover bg-no-repeat opacity-20 pointer-events-none" />

        <div
          className={`relative z-10 ${!isAuthPage ? 'p-4' : ''}`}
          style={!isAuthPage ? { paddingTop: `${headerHeight + 16}px` } : undefined}
        >
          {children}
        </div>
      </main>
      <ToastContainer className="z-50" />
    </QueryClientProvider>
  );
}

"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AppProvider, useApp } from "./AppContext";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { RythuMithraChat } from "./RythuMithraChat";

function ShellContent({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, activeRole, setActiveRole } = useApp();
  const pathname = usePathname();

  useEffect(() => {
    // Smoothly ensure page scroll resets cleanly on section change
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-paper text-ink transition-colors selection:bg-mint selection:text-ink">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeRole={activeRole}
        onRoleChange={setActiveRole}
      />
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div key={pathname} className="section-transition w-full">
          {children}
        </div>
      </main>
      <Footer language={language} />
      {/* Floating Global Rythu Mithra Assistant */}
      <RythuMithraChat />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <ShellContent>{children}</ShellContent>
    </AppProvider>
  );
}

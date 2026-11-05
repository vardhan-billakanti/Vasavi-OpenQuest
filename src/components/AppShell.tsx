"use client";

import React from "react";
import { AppProvider, useApp } from "./AppContext";
import { Header } from "./Header";
import { DemoBanner } from "./DemoBanner";
import { Footer } from "./Footer";

function ShellContent({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, activeRole, setActiveRole } = useApp();

  return (
    <div className="flex flex-col min-h-screen bg-paper text-ink paper-grain transition-colors selection:bg-mint selection:text-ink">
      <DemoBanner language={language} />
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeRole={activeRole}
        onRoleChange={setActiveRole}
      />
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
        {children}
      </main>
      <Footer language={language} />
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

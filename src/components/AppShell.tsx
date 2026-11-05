"use client";

import React from "react";
import { AppProvider, useApp } from "./AppContext";
import { Header } from "./Header";
import { DemoBanner } from "./DemoBanner";
import { Footer } from "./Footer";

function ShellContent({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, activeRole, setActiveRole } = useApp();

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <DemoBanner language={language} />
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeRole={activeRole}
        onRoleChange={setActiveRole}
      />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { SupportedLanguage } from "@/lib/agronomy/telugu-translations";

interface AppContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  activeRole: "farmer" | "buyer" | "agronomist";
  setActiveRole: (role: "farmer" | "buyer" | "agronomist") => void;
  userDistrict: string;
  setUserDistrict: (district: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>("te");
  const [activeRole, setActiveRoleState] = useState<"farmer" | "buyer" | "agronomist">("farmer");
  const [userDistrict, setUserDistrict] = useState("Siddipet");

  useEffect(() => {
    const savedLang = localStorage.getItem("ks_lang") as SupportedLanguage;
    if (savedLang === "te" || savedLang === "en") {
      setLanguageState(savedLang);
    }
    const savedRole = localStorage.getItem("ks_role") as any;
    if (savedRole) {
      setActiveRoleState(savedRole);
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem("ks_lang", lang);
  };

  const setActiveRole = (role: "farmer" | "buyer" | "agronomist") => {
    setActiveRoleState(role);
    localStorage.setItem("ks_role", role);
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        activeRole,
        setActiveRole,
        userDistrict,
        setUserDistrict,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

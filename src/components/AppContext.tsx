"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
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
  const [userDistrict, setUserDistrictState] = useState("Siddipet");

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("ks_lang") as SupportedLanguage;
      if (savedLang === "te" || savedLang === "en") {
        setLanguageState(savedLang);
      }
      const savedRole = localStorage.getItem("ks_role") as any;
      if (savedRole === "farmer" || savedRole === "buyer" || savedRole === "agronomist") {
        setActiveRoleState(savedRole);
      }
      const savedDistrict = localStorage.getItem("ks_district");
      if (savedDistrict) {
        setUserDistrictState(savedDistrict);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("ks_lang", lang);
    } catch {}
  }, []);

  const setActiveRole = useCallback((role: "farmer" | "buyer" | "agronomist") => {
    setActiveRoleState(role);
    try {
      localStorage.setItem("ks_role", role);
    } catch {}
  }, []);

  const setUserDistrict = useCallback((district: string) => {
    setUserDistrictState(district);
    try {
      localStorage.setItem("ks_district", district);
    } catch {}
  }, []);

  const contextValue = useMemo(
    () => ({
      language,
      setLanguage,
      activeRole,
      setActiveRole,
      userDistrict,
      setUserDistrict,
    }),
    [language, setLanguage, activeRole, setActiveRole, userDistrict, setUserDistrict]
  );

  return (
    <AppContext.Provider value={contextValue}>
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

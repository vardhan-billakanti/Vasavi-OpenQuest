"use client";

import { SupportedLanguage } from "@/lib/agronomy/telugu-translations";

interface DemoBannerProps {
  language?: SupportedLanguage;
}

export function DemoBanner({ language = "te" }: DemoBannerProps) {
  return null;
}

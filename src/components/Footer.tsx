"use client";

import React from "react";
import { SupportedLanguage } from "@/lib/agronomy/telugu-translations";
import { ShieldCheck, BookOpen, ExternalLink, Leaf } from "lucide-react";

interface FooterProps {
  language: SupportedLanguage;
}

export function Footer({ language = "te" }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand & Purpose */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>{language === "te" ? "కృషి సంరక్షణ వేదిక" : "KrishiSanrakshan Platform"}</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              {language === "te"
                ? "రైతుల పంట వ్యర్థాల నిర్వహణ, నేల సేంద్రియ కర్బనం పెంపుదల మరియు పర్యావరణహిత బయోమాస్ క్రయవిక్రయాల కోసం రూపొందించబడిన సమగ్ర డిజిటల్ వ్యవస్థ."
                : "A secure, grounded agricultural technology platform empowering farmers with residue intelligence, soil-aware guidance, transparent value calculations, and verified buyer coordination."}
            </p>
            <div className="flex items-center gap-1.5 text-emerald-400 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero-Hallucination Deterministic Engine</span>
            </div>
          </div>

          {/* Scientific Citations */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === "te" ? "శాస్త్రీయ ప్రమాణాలు" : "Agronomic Authorities"}</span>
            </h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <span className="text-slate-300 font-medium">ICAR-CRIDA, Hyderabad:</span> Rainfed Agro-Ecosystems Bulletin 44
              </li>
              <li>
                <span className="text-slate-300 font-medium">PJTSAU, Rajendranagar:</span> Crop Production & Residue Guide
              </li>
              <li>
                <span className="text-slate-300 font-medium">ICAR-IARI, New Delhi:</span> RPR Ratios & Decomposer Protocols
              </li>
              <li>
                <span className="text-slate-300 font-medium">CPCB India:</span> National Clean Air Programme Stubble Matrix
              </li>
            </ul>
          </div>

          {/* Engineering Guardrails */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">
              {language === "te" ? "సాంకేతిక నియమాలు" : "Engineering Constraints"}
            </h4>
            <ul className="space-y-1 text-[11px] text-slate-400">
              <li>• Pure deterministic math for money and quantities</li>
              <li>• Row-level security (RLS) on PostgreSQL 17</li>
              <li>• Exact farm GPS coordinates masked until order confirmed</li>
              <li>• Machinery rental completely out of scope</li>
              <li>• Grounded Telugu assistant with uncertainty awareness</li>
            </ul>
          </div>

          {/* Contact & Region */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">
              {language === "te" ? "ప్రాంతం & కవరేజ్" : "Target Region"}
            </h4>
            <p className="text-[11px] leading-relaxed">
              Serving farmers and bio-energy aggregators across Telangana (Siddipet, Warangal, Nalgonda, Karimnagar, Medchal) and Andhra Pradesh.
            </p>
            <div className="pt-2">
              <span className="inline-block bg-slate-800 text-slate-300 px-2.5 py-1 rounded text-[10px] font-mono">
                Platform Build: v1.0.0-PROD
              </span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 KrishiSanrakshan. Built for farmers, agronomists, and clean energy buyers.</p>
          <div className="flex items-center gap-4">
            <span>Telangana Agro-Zone 1 & 2</span>
            <span>•</span>
            <span>WCAG 2.1 AA Accessible</span>
            <span>•</span>
            <span>Zero-Stubble Burning Mission</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

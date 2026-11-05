"use client";

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "@/components/AppContext";
import {
  MessageSquareQuote,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldAlert,
  Info,
  RefreshCw,
  User,
  Bot,
  Layers,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  provider?: string;
  isLiveAI?: boolean;
}

export default function RegionalAssistantPage() {
  const { language, setLanguage } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        language === "te"
          ? "నమస్కారం రైతు సోదరులారా! నేను 'రైతు మిత్ర' (Rythu Mithra) AI వ్యవసాయ సలహాదారుని. మీ పొలంలోని పంట వ్యర్థాల నిర్వహణ, నేల సేంద్రియ కర్బనం పెంపుదల మరియు కొనుగోలుదారుల మార్కెట్ సమాచారంపై ICAR & PJTSAU శాస్త్రీయ నిబంధనల ప్రకారం సహాయం అందించగలను. మీ సందేహం ఏమిటి?"
          : "Namaskaram! I am Rythu Mithra, your grounded agronomy AI assistant. I provide scientific guidance on crop residue management, soil organic carbon enhancement, and clean biomass utilization based on ICAR & PJTSAU research. How can I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isLiveAI: false,
    },
  ]);

  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Speech Recognition (STT) state
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Text to Speech (TTS) state
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check browser speech capabilities on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = false;
        recog.lang = language === "te" ? "te-IN" : "en-IN";

        recog.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputQuery(transcript);
          setIsListening(false);
        };

        recog.onerror = () => {
          setIsListening(false);
        };

        recog.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recog;
      } else {
        setSpeechSupported(false);
      }
    }
  }, [language]);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = language === "te" ? "te-IN" : "en-IN";
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Speech recognition error:", err);
        setIsListening(false);
      }
    }
  };

  const speakText = (id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "te" ? "te-IN" : "en-IN";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    setInputQuery("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role, content: m.content })),
          language,
          userContext: {
            farmName: "K. Malla Reddy Farm",
            district: "Siddipet, Telangana",
            activeCrop: "Paddy (Rice Straw)",
            acres: 4.5,
            soilOc: "0.48% (Low)",
            residueTons: 6.2,
          },
        }),
      });

      const json = await res.json();
      if (json.success) {
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: "assistant",
          content: json.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          provider: json.provider,
          isLiveAI: json.isLiveAI,
        };
        setMessages([...updated, botMsg]);
      }
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Frequently Asked Questions Pills
  const quickPills = [
    {
      te: "వరి గడ్డిని భూమిలో కలియదున్నితే నత్రజని లోపం వస్తుందా?",
      en: "Does incorporating paddy straw cause nitrogen robbing?",
    },
    {
      te: "పత్తి కట్టెను పొలంలో ఉంచవచ్చా? గులాబీ రంగు పురుగు నివారణ ఏమిటి?",
      en: "Can I leave cotton stalks in field? How to stop pink bollworm?",
    },
    {
      te: "బేల్స్ తయారుచేసేటప్పుడు గడ్డిలో తేమ శాతం ఎంత ఉండాలి?",
      en: "What is safe moisture percentage for baling straw?",
    },
    {
      te: "నేలలో సేంద్రియ కర్బనం పెంచడానికి ఉత్తమ పద్ధతి ఏది?",
      en: "What is the best way to increase Soil Organic Carbon?",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <MessageSquareQuote className="w-3.5 h-3.5" />
            <span>Regional Agronomic Assistant — రైతు మిత్ర</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {language === "te" ? "రైతు మిత్ర (తెలుగు AI సలహాదారు)" : "Rythu Mithra (Multilingual Agronomy Assistant)"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {language === "te"
              ? "ICAR-CRIDA మరియు PJTSAU శాస్త్రీయ మార్గదర్శకాలపై ఆధారపడిన తెలుగు వ్యవసాయ సహాయకుడు."
              : "Server-side language model grounded in verified agronomic research and your authorized farm profile."}
          </p>
        </div>

        {/* Voice Feature Status Pill */}
        <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <Mic className={`w-3.5 h-3.5 ${speechSupported ? "text-emerald-500" : "text-slate-400"}`} />
          <span>
            {speechSupported ? "Voice Speech Service: Ready" : "Voice Service: Keyboard Only (Unsupported Browser)"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Authorized Farm Context Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm text-xs">
            <h3 className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span>{language === "te" ? "ధృవీకరించిన రైతు వివరాలు:" : "Authorized Farm Context:"}</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">Grounded</span>
            </h3>

            <div className="space-y-2 text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Farmer:</span>
                <span className="font-bold text-slate-900 dark:text-white">K. Malla Reddy</span>
              </div>
              <div className="flex justify-between">
                <span>Location:</span>
                <span className="font-medium text-slate-900 dark:text-white">Gajwel, Siddipet (TS)</span>
              </div>
              <div className="flex justify-between">
                <span>Active Crop:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">Paddy (Rice Straw)</span>
              </div>
              <div className="flex justify-between">
                <span>Holding Size:</span>
                <span className="font-mono text-slate-900 dark:text-white">4.5 Acres</span>
              </div>
              <div className="flex justify-between">
                <span>Organic Carbon (OC):</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">0.48% (Depleted)</span>
              </div>
              <div className="flex justify-between">
                <span>Available Biomass:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">6.2 Tons</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
              <span className="font-semibold block text-slate-700 dark:text-slate-300">
                Grounding Knowledge Base:
              </span>
              <p>• ICAR-CRIDA Bulletin No. 44 (Rainfed Residues)</p>
              <p>• PJTSAU Telangana Crop Production Manual</p>
              <p>• CPCB National Clean Air Biomass Protocols</p>
            </div>
          </div>

          {/* Quick Questions Pills */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
              {language === "te" ? "తరచుగా అడిగే ప్రశ్నలు:" : "Quick Agronomic Queries:"}
            </span>
            <div className="space-y-1.5">
              {quickPills.map((pill, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(language === "te" ? pill.te : pill.en)}
                  className="w-full text-left p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all text-xs text-slate-700 dark:text-slate-300 font-medium"
                >
                  {language === "te" ? pill.te : pill.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat Stream & Message Input */}
        <div className="lg:col-span-8 flex flex-col h-[650px] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {/* Chat Messages Scrollable Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((m) => {
              const isAssistant = m.role === "assistant";
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${isAssistant ? "justify-start" : "justify-end"}`}
                >
                  {isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-3xl p-4 text-xs leading-relaxed space-y-2 ${
                      isAssistant
                        ? "bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700/60"
                        : "bg-emerald-600 text-white font-medium"
                    }`}
                  >
                    <div className="whitespace-pre-line font-sans">{m.content}</div>

                    <div className="flex items-center justify-between gap-4 pt-1 text-[10px] opacity-70">
                      <span>{m.timestamp}</span>
                      {isAssistant && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => speakText(m.id, m.content)}
                            className="hover:opacity-100 flex items-center gap-1"
                            title="Read aloud"
                          >
                            {speakingId === m.id ? (
                              <VolumeX className="w-3.5 h-3.5 text-rose-500" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>{speakingId === m.id ? "Stop" : "Listen"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                </div>
                <span>రైతు మిత్ర సమాధానం సిద్ధం చేస్తోంది... (Generating grounded response)</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Box */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              {/* Voice Input Button */}
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-3 rounded-2xl transition-all ${
                    isListening
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500"
                  }`}
                  title={isListening ? "Listening... click to stop" : "Speak in Telugu or English"}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder={
                  language === "te"
                    ? "మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి లేదా మాట్లాడండి..."
                    : "Type your residue or soil question in Telugu or English..."
                }
                className="flex-1 text-xs p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 shadow-inner"
              />

              <button
                type="submit"
                disabled={!inputQuery.trim() || isLoading}
                className="p-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

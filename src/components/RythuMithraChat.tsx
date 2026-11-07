"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/components/AppContext";
import {
  MessageSquare,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Bot,
  User,
  ArrowUpRight,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  action?: {
    type: "navigate";
    label: string;
    href: string;
    autoNavigate?: boolean;
  };
  isLiveAI?: boolean;
}

export function RythuMithraChat() {
  const { language, activeRole } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  // Floating open state
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Initial welcome message
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      role: "assistant",
      content:
        language === "te"
          ? "నమస్కారం! నేను రైతు మిత్రను. పంట వ్యాధులు, మందుల మోతాదు, వ్యర్థాల పరిమాణం లేదా మార్కెట్ అమ్మకాలపై మీకు ఏ సందేహమున్నా అడగండి."
          : "Namaskaram! I am Rythu Mithra. Ask me about crop diseases, approved sprays, residue estimation, or marketplace buyers in English or Telugu.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  // Keep welcome message synchronized with user's selected language
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [
          {
            id: "welcome-1",
            role: "assistant",
            content:
              language === "te"
                ? "నమస్కారం! నేను రైతు మిత్రను. పంట వ్యాధులు, మందుల మోతాదు, వ్యర్థాల పరిమాణం లేదా మార్కెట్ అమ్మకాలపై మీకు ఏ సందేహమున్నా అడగండి."
                : "Namaskaram! I am Rythu Mithra. Ask me about crop diseases, approved sprays, residue estimation, or marketplace buyers in English or Telugu.",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ];
      }
      return prev;
    });
  }, [language]);

  // Speech Recognition (STT)
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Speech Synthesis (TTS)
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close with Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Speech recognition setup
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        const recog = new SpeechRec();
        recog.continuous = false;
        recog.interimResults = false;
        recog.lang = language === "te" ? "te-IN" : "en-IN";

        recog.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputQuery(transcript);
          setIsListening(false);
        };
        recog.onerror = () => setIsListening(false);
        recog.onend = () => setIsListening(false);
        recognitionRef.current = recog;
      }
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = language === "te" ? "te-IN" : "en-IN";
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  const speakText = useCallback(
    (id: string, text: string) => {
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
    },
    [language, speakingId]
  );

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || inputQuery).trim();
    if (!textToSend || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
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
          currentPage: pathname,
          userRole: activeRole,
          userContext: {
            farmName: "K. Malla Reddy Farm",
            district: "Siddipet, Telangana",
            activeCrop: "Paddy (Rice)",
            acres: 4.5,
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
          action: json.action,
          isLiveAI: json.isLiveAI,
        };
        setMessages([...updated, botMsg]);

        // If action specifies automatic navigation on command
        if (json.action?.autoNavigate && json.action.href) {
          setTimeout(() => {
            router.push(json.action.href);
          }, 800);
        }
      }
    } catch (err) {
      console.warn("Assistant request error:", err);
      const fallbackMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content:
          language === "te"
            ? "క్షమించండి, సర్వర్ కనెక్షన్ లోపించింది. దయచేసి కాసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి."
            : "Sorry, connection error occurred. Please try again in a moment.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages([...updated, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        content:
          language === "te"
            ? "నమస్కారం! మీ ప్రశ్న లేదా సమస్యను తెలపండి, సహాయం చేయడానికి సిద్ధంగా ఉన్నాను."
            : "Namaskaram! How can I assist you with your farming or biomass questions today?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleNavigate = (href: string) => {
    router.push(href);
  };

  // Contextual Suggested Questions based on Current Route
  const getContextualPills = () => {
    if (pathname.includes("/residue/estimate")) {
      return [
        { labelTe: "వరి గడ్డి నత్రజని లోపం రాకుండా ఏమి చేయాలి?", labelEn: "How to prevent paddy nitrogen robbing?", query: "వరి గడ్డి కలియదున్నేటప్పుడు నత్రజని లోపం రాకుండా ఏమి చేయాలి?" },
        { labelTe: "ఎకరాకు ఎంత గడ్డి వస్తుంది?", labelEn: "How is residue tonnage calculated?", query: "ICAR RPR సూత్రం ప్రకారం పంట వ్యర్థాల పరిమాణం ఎలా లెక్కిస్తారు?" },
        { labelTe: "మార్కెట్ కొనుగోలుదారులు ఎవరు?", labelEn: "Who are the buyers?", query: "బయోమాస్ కొనుగోలుదారులు ఎవరు?" },
      ];
    }
    if (pathname.includes("/disease")) {
      return [
        { labelTe: "వరి అగ్గి తెగులుకు ఏ మందు పిచికారీ చేయాలి?", labelEn: "What spray for Paddy Blast?", query: "వరి అగ్గి తెగులు నివారణ మందులు ఏమిటి?" },
        { labelTe: "గాలి వేగం ఉన్నప్పుడు పిచికారీ చేయవచ్చా?", labelEn: "Can I spray in high wind?", query: "గాలి వేగం ఎక్కువగా ఉన్నప్పుడు మందు పిచికారీ చేయవచ్చా?" },
        { labelTe: "మిరప కొమ్మ ఎండు నివారణ?", labelEn: "Chilli anthracnose spray?", query: "మిరప కొమ్మ ఎండు & కాయ కుళ్లు నివారణ ఏమిటి?" },
      ];
    }
    if (pathname.includes("/buyer")) {
      return [
        { labelTe: "అందుబాటులో ఉన్న వ్యర్థాల లాట్లు చూపించు", labelEn: "Show available residue listings", query: "మార్కెట్లో అందుబాటులో ఉన్న పంట వ్యర్థాల లాట్లు ఏమిటి?" },
        { labelTe: "ఆర్డర్లు & రవాణా స్థితి?", labelEn: "What is my order status?", query: "ప్రస్తుత ఆర్డర్ రవాణా స్థితి ఏమిటి?" },
        { labelTe: "రైతు పోర్టల్ కు వెళ్ళు", labelEn: "Take me to Farmer Portal", query: "Take me to Crop Residue" },
      ];
    }
    if (pathname.includes("/impact")) {
      return [
        { labelTe: "తెలంగాణ ఉద్గారాలు ఎలా లెక్కిస్తారు?", labelEn: "How are emissions calculated?", query: "తెలంగాణలో ఆదా అయిన గ్రీన్‌హౌస్ ఉద్గారాలు ఎలా లెక్కిస్తారు?" },
        { labelTe: "నేల సేంద్రియ కర్బనం ఎంత పెరిగింది?", labelEn: "How much soil carbon added?", query: "తెలంగాణ నేలల్లో స్థిరీకరించిన సేంద్రియ కర్బనం ఎంత?" },
      ];
    }
    return [
      { labelTe: "కొనుగోలుదారు పోర్టల్ తెరవండి", labelEn: "Open Buyer Portal", query: "Open Buyer Portal" },
      { labelTe: "వరి అగ్గి తెగులు నివారణ ఏమిటి?", labelEn: "Paddy Blast Treatment", query: "వరి అగ్గి తెగులు నివారణ మందు ఏమిటి?" },
      { labelTe: "పత్తి కట్టె పురుగు ప్రమాదం ఏమిటి?", labelEn: "Cotton Pink Bollworm Risk", query: "పత్తి కట్టెను పొలంలో ఉంచవచ్చా? గులాబీ రంగు పురుగు నివారణ ఏమిటి?" },
      { labelTe: "వ్యర్థాల పరిమాణం లెక్కించు", labelEn: "Estimate Residue", query: "take me to crop residue estimate" },
    ];
  };

  // If user is on the dedicated /assistant page, hide the floating trigger to avoid duplicate UI
  if (pathname === "/assistant") {
    return null;
  }

  return (
    <>
      {/* Floating Rythu Mithra Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            setTimeout(() => inputRef.current?.focus(), 150);
          }
        }}
        aria-label={isOpen ? "Close Rythu Mithra Assistant" : "Open Rythu Mithra Assistant"}
        className={`fixed bottom-5 right-5 z-40 flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full shadow-lg transition-all duration-200 border ${
          isOpen
            ? "bg-ink text-white border-ink scale-95"
            : "bg-ink text-white hover:bg-emerald-900 border-borderline hover:shadow-xl hover:scale-105"
        }`}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-mint opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-mint" />
        </span>
        <Bot className="w-4 h-4 text-mint" />
        <span className="text-xs font-semibold tracking-tight">
          {language === "te" ? "రైతు మిత్ర" : "Rythu Mithra"}
        </span>
      </button>

      {/* Floating Chat Drawer Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-labelledby="rythu-mithra-title"
          className="fixed bottom-20 right-3 sm:right-6 z-50 w-[92vw] sm:w-[410px] h-[550px] max-h-[82vh] bg-white rounded-3xl border border-borderline shadow-[0_12px_44px_rgba(27,27,27,0.18)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-[#1b1b1b] text-white px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                <Bot className="w-4 h-4 text-mint" />
              </div>
              <div>
                <h2 id="rythu-mithra-title" className="text-xs sm:text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                  <span>{language === "te" ? "రైతు మిత్ర" : "Rythu Mithra"}</span>
                  <span className="text-[10px] font-mono font-normal text-mint bg-white/10 px-1.5 py-0.2 rounded">
                    AI
                  </span>
                </h2>
                <span className="text-[10px] text-white/60 block">
                  {language === "te" ? "వ్యవసాయ & వేదిక సహాయకుడు" : "HarithaMila Agronomy Assistant"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleResetChat}
                title={language === "te" ? "చాట్ రీసెట్ చేయండి" : "Reset chat"}
                className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                aria-label="Reset chat"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title={language === "te" ? "మూసివేయండి" : "Close"}
                className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                aria-label="Close assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-[#fafaf8]">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 items-start ${isUser ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div
                    className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[10px] ${
                      isUser ? "bg-ink text-white" : "bg-mint text-ink border border-[#b6c7a6]"
                    }`}
                  >
                    {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5 text-cobalt" />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl p-3 sm:p-3.5 space-y-2 leading-relaxed ${
                      isUser
                        ? "bg-ink text-white rounded-tr-xs"
                        : "bg-white text-ink border border-borderline shadow-[0_1px_3px_rgba(0,0,0,0.04)] rounded-tl-xs"
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-[11px] sm:text-xs">{msg.content}</div>

                    {/* Navigation Action CTA Button */}
                    {msg.action && (
                      <div className="pt-1.5">
                        <button
                          onClick={() => handleNavigate(msg.action!.href)}
                          className="btn-editorial-primary text-[11px] h-7 px-3 inline-flex items-center gap-1.5 shadow-xs"
                        >
                          <span>{msg.action.label}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {/* Bot Audio TTS toggle */}
                    {!isUser && (
                      <div className="pt-1 border-t border-borderline/40 flex items-center justify-between text-[10px] text-muted font-mono">
                        <span>{msg.timestamp}</span>
                        <button
                          onClick={() => speakText(msg.id, msg.content)}
                          className="hover:text-ink flex items-center gap-1 p-0.5"
                          title="Read aloud"
                          aria-label="Read aloud"
                        >
                          {speakingId === msg.id ? (
                            <>
                              <VolumeX className="w-3 h-3 text-vermilion" />
                              <span className="text-vermilion">{language === "te" ? "ఆపు" : "Stop"}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>{language === "te" ? "వినండి" : "Listen"}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2 items-center text-xs text-muted">
                <div className="w-6 h-6 rounded-full bg-mint flex items-center justify-center shrink-0 border border-[#b6c7a6]">
                  <Bot className="w-3.5 h-3.5 text-cobalt" />
                </div>
                <div className="bg-white px-3 py-2 rounded-2xl border border-borderline flex items-center gap-2">
                  <span className="animate-spin text-ink">⏳</span>
                  <span className="text-[11px] font-mono text-muted">
                    {language === "te" ? "సమాచారం పరిశీలిస్తోంది..." : "Searching HarithaMila knowledge..."}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Contextual Questions */}
          <div className="px-3 py-1.5 bg-paper border-t border-borderline/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            <Sparkles className="w-3 h-3 text-cobalt shrink-0" />
            {getContextualPills().map((pill, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(pill.query)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-medium bg-white text-ink border border-borderline hover:border-ink hover:bg-neutral-100 transition-colors shrink-0"
              >
                {language === "te" ? pill.labelTe : pill.labelEn}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-borderline flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={
                language === "te"
                  ? "మీ సందేహం అడగండి (ఉదా: వరి అగ్గి తెగులు, బయ్యర్ పోర్టల్)..."
                  : "Ask a question (e.g. paddy blast spray, open buyer portal)..."
              }
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-paper border border-borderline focus:outline-none focus:border-ink text-ink placeholder:text-muted/70"
            />

            {/* STT Microphone */}
            <button
              type="button"
              onClick={toggleListening}
              className={`p-2 rounded-xl border transition-colors ${
                isListening
                  ? "bg-vermilion text-white border-vermilion animate-pulse"
                  : "bg-paper text-muted hover:text-ink border-borderline"
              }`}
              title={isListening ? "Listening..." : "Speak question"}
              aria-label="Voice input"
            >
              {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputQuery.trim() || isLoading}
              className="btn-editorial-primary h-8 px-3 rounded-xl text-xs inline-flex items-center gap-1 disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

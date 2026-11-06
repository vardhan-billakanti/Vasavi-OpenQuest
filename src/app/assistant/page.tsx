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
  ShieldCheck,
  Info,
  RefreshCw,
  User,
  Bot,
  Layers,
  ArrowUpRight,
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
  const { language } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        language === "te"
          ? "నమస్కారం రైతు సోదరులారా! నేను 'రైతు మిత్ర' (Rythu Mithra) AI వ్యవసాయ సలహాదారుని. మీ పొలంలోని పంట వ్యర్థాల నిర్వహణ, నేల సేంద్రియ కర్బనం పెంపుదల మరియు కొనుగోలుదారుల మార్కెట్ సమాచారంపై ICAR & PJTSAU శాస్త్రీయ నిబంధనల ప్రకారం సహాయం అందించగలను. మీ సందేహం ఏమిటి?"
          : "Namaskaram! I am Rythu Mithra, your grounded agronomy AI advisor. I provide scientific guidance on crop residue management, soil organic carbon enhancement, and clean biomass utilization based on ICAR & PJTSAU research. How can I assist your farm today?",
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
      te: "వరిలో అగ్గి తెగులు (Blast) వస్తే ఏ మందు పిచికారీ చేయాలి?",
      en: "What is the recommended treatment for Paddy Leaf Blast?",
    },
    {
      te: "గాలి వేగం ఎక్కువగా ఉన్నప్పుడు మందు పిచికారీ చేయవచ్చా?",
      en: "Can I spray pesticide during high winds or rain risk?",
    },
    {
      te: "వరి గడ్డిని భూమిలో కలియదున్నితే నత్రజని లోపం వస్తుందా?",
      en: "Does incorporating paddy straw cause nitrogen immobilization?",
    },
    {
      te: "పత్తి కట్టెను పొలంలో ఉంచవచ్చా? గులాబీ రంగు పురుగు నివారణ ఏమిటి?",
      en: "Can I leave cotton stalks in field? How to manage pink bollworm risk?",
    },
    {
      te: "గజ్వేల్ మరియు సిద్దిపేట మార్కెట్లలో ప్రస్తుత ధాన్యం ధరలు ఏమిటి?",
      en: "What are current benchmark prices at Gajwel/Siddipet APMC mandis?",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-mint/50 text-ink border border-borderline">
            <MessageSquareQuote className="w-3.5 h-3.5 text-cobalt" />
            <span>Regional Agronomic Advisory • రైతు మిత్ర</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-ink">
            {language === "te" ? "రైతు మిత్ర (తెలుగు AI సలహాదారు)" : "Rythu Mithra (Multilingual Agronomy Assistant)"}
          </h1>
          <p className="text-sm text-muted max-w-2xl font-normal leading-relaxed">
            {language === "te"
              ? "ICAR-CRIDA మరియు PJTSAU శాస్త్రీయ మార్గదర్శకాలపై ఆధారపడిన వ్యవసాయ సహాయకుడు. నిజమైన రైతు వివరాలకు అనుసంధానించబడింది."
              : "Server-side language model grounded in verified agronomic research and your authorized farm profile. Fully conversational in Telugu and English."}
          </p>
        </div>

        {/* Voice Feature Status Pill */}
        <div className="flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-full bg-paper border border-borderline text-ink self-start sm:self-auto">
          <Mic className={`w-3.5 h-3.5 ${speechSupported ? "text-cobalt" : "text-muted"}`} />
          <span>
            {speechSupported ? "Voice Speech Service: Ready" : "Voice: Keyboard (Speech API Unsupported)"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Authorized Farm Context Card */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-borderline">
              <span className="font-semibold text-xs uppercase tracking-wider text-ink">
                {language === "te" ? "ధృవీకరించిన రైతు వివరాలు" : "Authorized Farm Context"}
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-mint text-ink border border-[#b6c7a6]">
                Grounded
              </span>
            </div>

            <div className="space-y-2 text-muted">
              <div className="flex justify-between">
                <span>Farmer:</span>
                <span className="font-medium text-ink">K. Malla Reddy</span>
              </div>
              <div className="flex justify-between">
                <span>Location:</span>
                <span className="font-medium text-ink">Gajwel, Siddipet (TS)</span>
              </div>
              <div className="flex justify-between">
                <span>Active Crop:</span>
                <span className="font-medium text-ink">Paddy (Rice Straw)</span>
              </div>
              <div className="flex justify-between">
                <span>Holding Size:</span>
                <span className="font-mono text-ink font-medium">4.5 Acres</span>
              </div>
              <div className="flex justify-between">
                <span>Soil Organic Carbon:</span>
                <span className="font-mono text-ink font-medium">0.48% (Low)</span>
              </div>
              <div className="flex justify-between">
                <span>Available Biomass:</span>
                <span className="font-mono font-medium text-ink">6.2 Tons</span>
              </div>
            </div>

            <div className="pt-3 border-t border-borderline text-[11px] text-muted space-y-1">
              <span className="font-semibold text-ink block text-[10px] uppercase tracking-wider">
                Grounding Knowledge Base:
              </span>
              <p>• ICAR-CRIDA Bulletin No. 44 (Rainfed Residues)</p>
              <p>• PJTSAU Crop Production & Soils Manual</p>
              <p>• CPCB National Clean Air Biomass Protocols</p>
            </div>
          </div>

          {/* Quick Questions Pills */}
          <div className="space-y-2.5">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider block">
              {language === "te" ? "తరచుగా అడిగే ప్రశ్నలు:" : "Quick Agronomic Queries:"}
            </span>
            <div className="space-y-2">
              {quickPills.map((pill, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(language === "te" ? pill.te : pill.en)}
                  className="w-full text-left p-3.5 rounded-2xl bg-white border border-borderline hover:border-ink transition-all text-xs text-ink font-normal leading-relaxed shadow-[0_2px_8px_rgba(27,27,27,0.02)] flex items-start justify-between gap-2 group"
                >
                  <span>{language === "te" ? pill.te : pill.en}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted group-hover:text-ink shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat Stream & Message Input */}
        <div className="lg:col-span-8 flex flex-col h-[650px] bg-white rounded-3xl border border-borderline shadow-[0_4px_24px_rgba(27,27,27,0.04)] overflow-hidden">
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
                    <div className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-sm">
                      RM
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 ${
                      isAssistant
                        ? "bg-paper border border-borderline text-ink rounded-tl-sm"
                        : "bg-ink text-white rounded-tr-sm"
                    }`}
                  >
                    <div className="whitespace-pre-line font-sans">{m.content}</div>

                    <div className="flex items-center justify-between gap-4 pt-1 text-[10px] opacity-60">
                      <span className="font-mono">{m.timestamp}</span>
                      {isAssistant && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => speakText(m.id, m.content)}
                            className="hover:opacity-100 flex items-center gap-1 transition-opacity"
                            title="Read aloud"
                          >
                            {speakingId === m.id ? (
                              <VolumeX className="w-3.5 h-3.5 text-vermilion" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span className="font-sans">{speakingId === m.id ? "Stop" : "Listen"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isAssistant && (
                    <div className="w-7 h-7 rounded-full bg-paper border border-borderline text-ink flex items-center justify-center shrink-0 text-[10px] font-semibold">
                      You
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3 text-xs text-muted">
                <div className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center shrink-0">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                </div>
                <span>రైతు మిత్ర సమాధానం సిద్ధం చేస్తోంది... (Consulting agronomic knowledge base)</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Box */}
          <div className="p-4 bg-paper/60 border-t border-borderline">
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
                  className={`p-3 rounded-2xl border transition-all ${
                    isListening
                      ? "bg-vermilion text-white border-vermilion animate-pulse"
                      : "bg-white text-ink border-borderline hover:border-ink"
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
                className="flex-1 text-xs p-3.5 rounded-2xl border border-borderline bg-white text-ink focus:outline-none focus:border-ink font-sans placeholder:text-muted/60"
              />

              <button
                type="submit"
                disabled={!inputQuery.trim() || isLoading}
                className="p-3.5 rounded-2xl bg-ink hover:bg-black disabled:opacity-40 text-white font-medium transition-all shadow-sm"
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

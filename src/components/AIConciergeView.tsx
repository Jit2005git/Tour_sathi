import React, { useState } from 'react';
import { Trip, UserSettings } from '../types';
import { queryTravelAssistant } from '../utils/gemini';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

interface AIConciergeViewProps {
  activeTrip: Trip | null;
  settings: UserSettings;
  onNavigateToTab?: (tab: string) => void;
}

export const AIConciergeView: React.FC<AIConciergeViewProps> = ({
  activeTrip,
  settings,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-init',
      sender: 'ai',
      text: activeTrip
        ? `Bonjour Alex. I am your **Travel Concierge** for your upcoming journey on **${activeTrip.flightNumber}** to **${activeTrip.destinationCity}** (${activeTrip.destination}).\n\nHow may I assist your voyage today? You can ask for terminal lounge guides, transit instructions, local dining secrets, or baggage rules.`
        : 'Welcome to your AI Travel Concierge. Ask me anything about flights, baggage policies, packing recommendations, or destination guides.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const quickPrompts = [
    `🧳 What are the carry-on & baggage rules for ${activeTrip?.airline || 'my flight'}?`,
    `☕ Handpicked café & culinary spots in ${activeTrip?.destinationCity || 'Tokyo'}`,
    `🏛️ How to navigate security & lounges at ${activeTrip?.origin || 'SFO'}?`,
    `⛅ What should I pack for ${activeTrip?.destinationCity || 'New York'} weather?`,
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim() || isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const aiReply = await queryTravelAssistant(query, activeTrip, settings.geminiApiKey);
      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: aiReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          sender: 'ai',
          text: 'I apologize, but I am unable to connect to the telemetry server at this moment. Please verify your connection or try again shortly.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-20 md:pb-12 space-y-6 animate-in fade-in duration-300 font-sans">
      {/* Header */}
      <div className="pb-4 border-b border-[#1A1A1A]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.35em] font-bold text-[#1A1A1A]/50 block mb-2">
            CHAPTER 05 — ARTIFICIAL INTELLIGENCE CONCIERGE
          </span>
          <h1 className="text-3xl sm:text-5xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
            Voyager Concierge
          </h1>
          <p className="text-xs text-[#1A1A1A]/60 mt-2 uppercase tracking-wider">
            Powered by Gemini Intelligence • Real-time travel briefing and advisory.
          </p>
        </div>

        {/* API Key Status Pill */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 border border-[#1A1A1A]/15 text-xs">
          <span className={`w-2 h-2 rounded-full ${settings.geminiApiKey ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]">
            {settings.geminiApiKey ? 'Gemini Live Connected' : 'Standard Concierge Mode'}
          </span>
        </div>
      </div>

      {/* Quick Prompts Carousel / Bar */}
      <div className="space-y-2">
        <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/50 block">
          SUGGESTED DISPATCH QUERIES
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="text-left text-xs p-3 bg-white border border-[#1A1A1A]/10 hover:border-[#1A1A1A] hover:bg-[#F4F1EE] transition-all cursor-pointer text-[#1A1A1A] truncate shadow-2xs"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white border border-[#1A1A1A]/15 p-4 sm:p-6 min-h-[420px] max-h-[550px] overflow-y-auto space-y-4 shadow-sm flex flex-col">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div className="flex items-center gap-2 mb-1 px-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-[#1A1A1A]/50">
                {msg.sender === 'user' ? 'Alexander Johnson' : 'Gemini Concierge'}
              </span>
              <span className="text-[9px] font-mono text-[#1A1A1A]/40">{msg.time}</span>
            </div>

            <div
              className={`p-4 max-w-2xl text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#1A1A1A] text-[#F4F1EE] border border-[#1A1A1A]'
                  : 'bg-[#F4F1EE] text-[#1A1A1A] border border-[#1A1A1A]/15 whitespace-pre-wrap'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 p-4 bg-[#F4F1EE] border border-[#1A1A1A]/15 max-w-sm">
            <span className="material-symbols-outlined text-lg animate-spin text-[#1A1A1A]">
              sync
            </span>
            <span className="text-xs font-mono uppercase tracking-wider text-[#1A1A1A]/70">
              Synthesizing travel intelligence...
            </span>
          </div>
        )}
      </div>

      {/* Query Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex gap-2 bg-[#EAE7E4] p-3 border border-[#1A1A1A]/20"
      >
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder={`Ask about ${activeTrip?.destinationCity || 'flights'}, lounge access, transit cards, or customs...`}
          className="flex-1 p-3 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading || !inputQuery.trim()}
          className="px-6 py-3 bg-[#1A1A1A] text-[#F4F1EE] font-bold text-xs uppercase tracking-[0.2em] hover:bg-black transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
        >
          <span>Dispatch</span>
          <span className="material-symbols-outlined text-base">send</span>
        </button>
      </form>
    </div>
  );
};

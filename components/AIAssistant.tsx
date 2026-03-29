
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, MessageSquare, Sparkles, Loader2, Minimize2, Trash2 } from 'lucide-react';
import { LoanEntry, ChatMessage, Product, ProductDemand } from '../types';
import { askAssistant } from '../services/geminiService';
import ConfirmationModal from './ConfirmationModal';

interface AIAssistantProps {
  loans: LoanEntry[];
  products: Product[];
  demands: ProductDemand[];
  language: string;
  currencySymbol: string;
}

const CHAT_STORAGE_KEY = 'smart_dukaan_chat_history';

const AIAssistant: React.FC<AIAssistantProps> = ({ loans, products, demands, language, currencySymbol }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history
  useEffect(() => {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    const welcomeMsg = language === 'Hindi' 
      ? 'नमस्ते! मैं आपका स्मार्ट दुकान एआई हूँ। आज मैं आपके बहीखाते में आपकी क्या मदद कर सकता हूँ?' 
      : 'Namaste! I am your Smart Dukaan AI. How can I help with your ledger today?';

    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse chat history", e);
        setMessages([{ role: 'model', text: welcomeMsg }]);
      }
    } else {
      setMessages([{ role: 'model', text: welcomeMsg }]);
    }
  }, [language]);

  // Save chat history
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const clearChat = () => {
    const welcomeMsg = language === 'Hindi' 
      ? 'नमस्ते! मैं आपका स्मार्ट दुकान एआई हूँ। आज मैं आपके बहीखाते में आपकी क्या मदद कर सकता हूँ?' 
      : 'Namaste! I am your Smart Dukaan AI. How can I help with your ledger today?';
    const initialMessage: ChatMessage[] = [{ role: 'model', text: welcomeMsg }];
    setMessages(initialMessage);
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(initialMessage));
    setShowClearConfirm(false);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userQuery = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userQuery }]);
    setIsLoading(true);

    try {
      const response = await askAssistant(userQuery, messages, loans, language, products, demands, currencySymbol);
      setMessages(prev => [...prev, { role: 'model', text: response || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      console.error(error);
      const errorMsg = language === 'Hindi' 
        ? "तकनीकी समस्या हो गई। कृपया बाद में पुनः प्रयास करें।" 
        : "Technical issue ho gaya. Please try again later.";
      setMessages(prev => [...prev, { role: 'model', text: errorMsg }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "Who owes me the most?",
    "Total pending collection?",
    "How to improve my business?",
    "Remind pending customers"
  ];

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-24 md:right-8 w-14 h-14 bg-indigo-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 group border-2 border-indigo-400"
      >
        <Bot size={28} className="group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-2 -right-2 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500"></span>
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-[90vw] md:w-96 max-h-[600px] h-[70vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col z-50 overflow-hidden">
      {/* Header */}
      <div className="bg-indigo-900 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-700 rounded-xl flex items-center justify-center">
            <Sparkles size={20} className="text-indigo-200" />
          </div>
          <div>
            <h3 className="font-bold">Smart Dukaan AI</h3>
            <p className="text-[10px] text-indigo-300 uppercase tracking-widest font-bold">Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setShowClearConfirm(true)} 
            title="Clear Chat"
            className="hover:bg-indigo-800 p-2 rounded-lg transition-colors text-indigo-300 hover:text-white"
          >
            <Trash2 size={18} />
          </button>
          <button onClick={() => setIsOpen(false)} className="hover:bg-indigo-800 p-2 rounded-lg transition-colors">
            <Minimize2 size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white border border-slate-100 text-slate-800 shadow-sm rounded-tl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-indigo-600" />
              <span className="text-xs text-slate-500 font-medium italic">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer / Input */}
      <div className="p-4 border-t border-slate-100 bg-white space-y-3">
        {messages.length < 3 && !isLoading && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button 
                key={i} 
                onClick={() => { setInput(s); }}
                className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors border border-indigo-100"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={handleSend} className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your ledger..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-lg shadow-indigo-100"
          >
            <Send size={18} />
          </button>
        </form>
      </div>

      <ConfirmationModal 
        isOpen={showClearConfirm}
        title="Clear Chat History"
        message="Are you sure you want to clear your chat history? This cannot be undone."
        onConfirm={clearChat}
        onCancel={() => setShowClearConfirm(false)}
        confirmText="Clear All"
      />
    </div>
  );
};

export default AIAssistant;

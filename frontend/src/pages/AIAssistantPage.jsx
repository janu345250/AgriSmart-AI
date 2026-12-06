import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Bot, 
  Send, 
  Trash2, 
  Sparkles, 
  User, 
  HelpCircle, 
  Globe, 
  ShieldCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export default function AIAssistantPage() {
  const { t, language, setLanguage } = useLanguage();
  const { user } = useAuth();

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: language === 'te' 
        ? "నమస్కారం! నేను మీ అగ్రిస్మార్ట్ ఏఐ వ్యవసాయ సహాయకుడిని. పంటలు, ఎరువులు, తెగుళ్లు మరియు వాతావరణంపై మీ సందేహాలను అడగండి."
        : language === 'hi'
        ? "नमस्ते किसान भाई! मैं आपका एग्रीस्मार्ट एआई कृषि सहायक हूं। फसल उत्पादन, खाद, कीट नियंत्रण या मौसम संबंधी कोई भी सवाल पूछें।"
        : "Hello! I am AgriSmart AI, your digital agronomy companion. How can I assist you with your crops, soil, fertilizers, or pest management today?",
      engine: 'AgriSmart Agronomy Intelligence'
    }
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    { en: "How can I improve soil health?", te: "నేల సారాన్ని ఎలా పెంచాలి?", hi: "मिट्टी की उर्वरता कैसे सुधारें?" },
    { en: "What should I check before planting rice?", te: "వరి నాట్లు వేసేముందు ఏం గమనించాలి?", hi: "धान की रोपाई से पहले जरूरी सावधानियां?" },
    { en: "How can I identify common crop diseases?", te: "పంట తెగుళ్లను ఎలా గుర్తించాలి?", hi: "फसल रोगों की पहचान कैसे करें?" },
    { en: "What precautions should I take during heavy rainfall?", te: "భారీ వర్షాలు పడినప్పుడు తీసుకోవలసిన జాగ్రత్తలు?", hi: "अत्यधिक बारिश में क्या सावधानी बरतें?" }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Load chat history if available
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.getChatHistory();
        if (res.history && res.history.length > 0) {
          const loaded = [];
          res.history.forEach(item => {
            loaded.push({ sender: 'user', text: item.question });
            loaded.push({ sender: 'bot', text: item.answer, engine: 'Agronomy History Record' });
          });
          setMessages(loaded);
        }
      } catch (err) {
        // Unauthenticated or empty history
      }
    };
    fetchHistory();
  }, []);

  const handleSend = async (questionToSend) => {
    const q = (questionToSend || inputQuestion).trim();
    if (!q) return;

    const userMsg = { sender: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const res = await api.sendChatMessage(q, language);
      const botMsg = {
        sender: 'bot',
        text: res.reply,
        engine: res.engine,
        is_ai_connected: res.is_ai_connected
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: "I experienced a temporary communication hiccup. Please verify your connection or retry your question.",
          engine: 'System Error Fallback'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await api.clearChatHistory();
    } catch (err) {}
    setMessages([
      {
        sender: 'bot',
        text: "Conversation history cleared. Feel free to ask a new agricultural question!",
        engine: 'AgriSmart AI'
      }
    ]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-forest-900 text-white shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-leaf/20 flex items-center justify-center text-gold shadow-md">
            <Bot className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black">{t('chatTitle')}</h1>
            <p className="text-xs text-forest-200">{t('chatSubtitle')}</p>
          </div>
        </div>

        {/* Language Picker & Clear Button */}
        <div className="flex items-center gap-2">
          <div className="flex bg-forest-800 p-1 rounded-xl text-xs border border-forest-700">
            <button
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${language === 'en' ? 'bg-white text-forest-950 shadow-sm' : 'text-forest-200'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('te')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${language === 'te' ? 'bg-white text-forest-950 shadow-sm' : 'text-forest-200'}`}
            >
              తెలుగు
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${language === 'hi' ? 'bg-white text-forest-950 shadow-sm' : 'text-forest-200'}`}
            >
              हिंदी
            </button>
          </div>

          <button
            onClick={handleClearChat}
            className="p-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-forest-200 hover:text-white border border-forest-700 transition-colors"
            title="Clear conversation"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Suggested Questions Chips */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
          {t('suggestedQuestions')}
        </span>
        <div className="flex flex-wrap gap-2">
          {suggestedPrompts.map((p, idx) => {
            const promptText = p[language] || p.en;
            return (
              <button
                key={idx}
                onClick={() => handleSend(promptText)}
                className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 hover:border-forest-800 hover:bg-forest-50/50 text-gray-800 text-xs font-medium transition-all shadow-xs text-left"
              >
                {promptText}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages Feed */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 min-h-[460px] max-h-[550px] overflow-y-auto space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
              msg.sender === 'user' ? 'bg-forest-800 text-white' : 'bg-forest-100 text-forest-900'
            }`}>
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-forest-800" />}
            </div>

            <div className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 shadow-xs ${
              msg.sender === 'user' 
                ? 'bg-forest-800 text-white font-medium rounded-tr-none' 
                : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'
            }`}>
              <div className="whitespace-pre-wrap">{msg.text}</div>
              {msg.engine && (
                <div className={`text-[9px] pt-1 border-t ${
                  msg.sender === 'user' ? 'border-forest-700 text-forest-200' : 'border-gray-200 text-gray-400'
                }`}>
                  Engine: {msg.engine}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-forest-800" />
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl rounded-tl-none border border-gray-100 flex items-center gap-2 text-xs text-gray-500">
              <div className="w-2 h-2 rounded-full bg-forest-800 animate-bounce"></div>
              <div className="w-2 h-2 rounded-full bg-forest-800 animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 rounded-full bg-forest-800 animate-bounce [animation-delay:0.4s]"></div>
              <span className="ml-1 font-medium">Formulating agronomic advice...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2 bg-white p-2 rounded-2xl border border-gray-200 shadow-md focus-within:ring-2 focus-within:ring-forest-800 focus-within:border-transparent transition-all"
      >
        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          placeholder={t('chatPlaceholder')}
          className="flex-1 px-4 py-2.5 text-xs text-gray-800 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !inputQuestion.trim()}
          className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-40"
        >
          <span>{t('btnSend')}</span>
          <Send className="w-3.5 h-3.5 text-gold" />
        </button>
      </form>

    </div>
  );
}

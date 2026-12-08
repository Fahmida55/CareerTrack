import { useState } from 'react';
import {
  Bot,
  Sparkles,
  Map,
  BarChart3,
  Lightbulb,
  Send,
  Compass,
  Loader2,
} from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const QUICK_ACTIONS = [
  {
    type: 'suggestions',
    title: 'Career Suggestions',
    desc: 'Personalized next steps for your goal',
    icon: Compass,
  },
  {
    type: 'roadmap',
    title: 'Learning Roadmap',
    desc: 'Step-by-step path based on progress',
    icon: Map,
  },
  {
    type: 'skill-gap',
    title: 'Skill Gap Analysis',
    desc: 'Find missing skills for your target role',
    icon: BarChart3,
  },
  {
    type: 'project-ideas',
    title: 'Project Ideas',
    desc: 'Portfolio projects to get hired faster',
    icon: Lightbulb,
  },
];

export default function AIAssistantPage() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      title: 'Welcome to AI Career Assistant',
      source: 'Ready',
      text: `হ্যালো ${user?.name || 'বন্ধু'}! আপনার বর্তমান ক্যারিয়ার গোল "${
        user?.careerGoal || 'Software Engineer'
      }"। উপরের যেকোনো একটি অপশনে ক্লিক করুন অথবা নিচে আপনার প্রশ্ন লিখুন!`,
    },
  ]);

  const handleAsk = async (type, customPrompt = '', label = 'AI Response') => {
    if (loading) return;
    setLoading(true);

    if (customPrompt) {
      setMessages((prev) => [...prev, { role: 'user', text: customPrompt }]);
    } else {
      setMessages((prev) => [...prev, { role: 'user', text: `Analyze: ${label}` }]);
    }

    try {
      const { data } = await API.post('/ai/ask', {
        type,
        prompt: customPrompt,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          title: label,
          source: data.source,
          text: data.reply,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          title: 'Error',
          source: 'System',
          text: err.response?.data?.message || 'AI উত্তর আনতে সমস্যা হয়েছে। আবার চেষ্টা করুন।',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const text = prompt.trim();
    setPrompt('');
    handleAsk('custom', text, 'Custom Advice');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bot className="w-6 h-6 text-teal-600" />
            AI Career Assistant
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300">
              Beta
            </span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Get smart career insights analyzed directly from your Skills, Roadmap &amp; Projects.
          </p>
        </div>
      </div>

      {/* 4 Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {QUICK_ACTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.type}
              disabled={loading}
              onClick={() => handleAsk(item.type, '', item.title)}
              className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-teal-500 text-left transition shadow-sm group disabled:opacity-60"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm">{item.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Chat / Response Area */}
      <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[460px]">
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'user' ? (
                <div className="max-w-[80%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-teal-600 text-white text-sm font-medium">
                  {msg.text}
                </div>
              ) : (
                <div className="max-w-[90%] p-4 rounded-2xl rounded-tl-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      {msg.title}
                    </span>
                    {msg.source && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                        {msg.source}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                    {msg.text}
                  </p>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-teal-600 dark:text-teal-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing your profile &amp; generating insights...
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 border-t border-slate-200 dark:border-slate-800 flex gap-2.5"
        >
          <input
            type="text"
            placeholder="Ask anything about your career, missing skills, or interview prep..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-2 transition disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
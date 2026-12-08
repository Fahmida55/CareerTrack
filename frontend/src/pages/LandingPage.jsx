import { Link } from 'react-router-dom';
import {
  Send,
  Sun,
  Moon,
  ArrowRight,
  LayoutDashboard,
  Map,
  BarChart2,
  Bot,
  FolderGit2,
  Briefcase,
  LineChart,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: LayoutDashboard, title: 'Dashboard', desc: 'Overall career progress, goals, and daily focus in one view.' },
  { icon: Map, title: 'Career Roadmap', desc: 'Personalized learning paths and milestones for your dream role.' },
  { icon: BarChart2, title: 'Skill Tracker', desc: 'Track skills, progress percentages, and learning resources.' },
  { icon: Bot, title: 'AI Career Assistant', desc: 'Get smart suggestions, skill gap analysis, and project ideas.' },
  { icon: FolderGit2, title: 'Project Tracker', desc: 'Organize portfolio projects, tech stacks, GitHub & live links.' },
  { icon: Briefcase, title: 'Job Tracker', desc: 'Track applications, interview dates, and hiring status.' },
  { icon: LineChart, title: 'Analytics', desc: 'Visualize weekly learning hours and completed milestones.' },
  { icon: FileText, title: 'Resume Builder', desc: 'Generate a clean, professional resume and export as PDF.' },
];

export default function LandingPage() {
  const { user, darkMode, toggleDarkMode } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1324] text-slate-800 dark:text-slate-100 transition-colors">
      {/* Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 dark:bg-[#0F172A]/80 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm">
              <Send className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Career<span className="text-teal-600 dark:text-teal-400">Tracker</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
            </button>

            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition flex items-center gap-1.5"
              >
                Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-teal-900/30 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-xs font-semibold mb-6">
          <CheckCircle2 className="w-4 h-4" />
          Plan. Learn. Grow. — Your Personal Career Growth Platform
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight">
          Build Your Dream Career with{' '}
          <span className="text-teal-600 dark:text-teal-400">Clarity & Focus</span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Track your learning roadmap, master new skills, manage portfolio projects, monitor job applications, and grow faster with AI insights.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to={user ? '/dashboard' : '/register'}
            className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-sm transition flex items-center gap-2"
          >
            {user ? 'Go to Dashboard' : 'Start Free Now'}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold transition"
          >
            I Already Have an Account
          </Link>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold">Everything You Need in One Place</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Designed to keep your learning, projects, and job hunt organized.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-teal-500/60 transition shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
        © {new Date().getFullYear()} CareerTracker — Plan. Learn. Grow.
      </footer>
    </div>
  );
}
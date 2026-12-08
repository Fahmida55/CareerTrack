import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Rocket } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import SidebarLayout from './components/SidebarLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import RoadmapPage from './pages/RoadmapPage';
import SkillsPage from './pages/SkillsPage';
import ProjectsPage from './pages/ProjectsPage';
import JobsPage from './pages/JobsPage';
import ResumePage from './pages/ResumePage';
import AIAssistantPage from './pages/AIAssistantPage';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? <SidebarLayout>{children}</SidebarLayout> : <Navigate to="/login" />;
}

function ComingSoonPage({ title, phase }) {
  return (
    <div className="max-w-xl mx-auto mt-16 p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center shadow-sm">
      <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto mb-4">
        <Rocket className="w-6 h-6" />
      </div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
        এই ফিচারটি আমরা <strong>{phase}</strong>-এ তৈরি করব!
      </p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/roadmap" element={<PrivateRoute><RoadmapPage /></PrivateRoute>} />
          <Route path="/skills" element={<PrivateRoute><SkillsPage /></PrivateRoute>} />
          <Route path="/projects" element={<PrivateRoute><ProjectsPage /></PrivateRoute>} />
          <Route path="/jobs" element={<PrivateRoute><JobsPage /></PrivateRoute>} />
          <Route path="/resume" element={<PrivateRoute><ResumePage /></PrivateRoute>} />
          <Route path="/ai-assistant" element={<PrivateRoute><AIAssistantPage /></PrivateRoute>} />

          {/* Phase 5 */}
          <Route path="/analytics" element={<PrivateRoute><ComingSoonPage title="Analytics Dashboard" phase="Phase 5" /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
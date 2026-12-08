import { useEffect, useState } from 'react';
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  FolderGit2,
  Briefcase,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Legend,
} from 'recharts';
import API from '../api/axios';

export default function AnalyticsPage() {
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const [skillsRes, projectsRes, tasksRes, jobsRes] = await Promise.all([
          API.get('/skills'),
          API.get('/projects'),
          API.get('/tasks'),
          API.get('/jobs'),
        ]);
        setSkills(skillsRes.data);
        setProjects(projectsRes.data);
        setTasks(tasksRes.data);
        setJobs(jobsRes.data);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  // ১. Weekly Learning Chart ডাটা (Completed tasks-এর ঘণ্টা অনুযায়ী)
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyMap = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };

  tasks.forEach((task) => {
    if (task.completed) {
      const dateStr = task.dueDate || task.createdAt;
      const dayIdx = dateStr ? new Date(dateStr).getDay() : new Date().getDay();
      const day = dayNames[isNaN(dayIdx) ? 0 : dayIdx];
      weeklyMap[day] += Number(task.hours) || 1;
    }
  });

  const weeklyData = dayNames.map((day) => ({
    day,
    hours: weeklyMap[day],
  }));

  // ২. Skills Progress Chart ডাটা
  const skillChartData = skills.slice(0, 8).map((s) => ({
    name: s.name,
    progress: s.progress,
  }));

  // ৩. Project Statistics Pie Chart ডাটা
  const projectPieData = [
    {
      name: 'Completed',
      value: projects.filter((p) => p.status === 'Completed').length,
      fill: '#0d9488',
    },
    {
      name: 'In Progress',
      value: projects.filter((p) => p.status === 'In Progress').length,
      fill: '#0ea5e9',
    },
    {
      name: 'Planned',
      value: projects.filter((p) => p.status === 'Planned').length,
      fill: '#94a3b8',
    },
  ].filter((d) => d.value > 0);

  // ৪. Job Application Statistics
  const jobStats = [
    { label: 'Saved', count: jobs.filter((j) => j.status === 'Saved').length, color: 'bg-slate-400' },
    { label: 'Applied', count: jobs.filter((j) => j.status === 'Applied').length, color: 'bg-sky-500' },
    { label: 'Interview', count: jobs.filter((j) => j.status === 'Interview').length, color: 'bg-amber-500' },
    { label: 'Offer', count: jobs.filter((j) => j.status === 'Offer').length, color: 'bg-teal-500' },
    { label: 'Rejected', count: jobs.filter((j) => j.status === 'Rejected').length, color: 'bg-red-500' },
  ];

  const totalHours = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + (Number(t.hours) || 0), 0);
  const completedSkills = skills.filter((s) => s.progress === 100).length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;

  if (loading) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading analytics...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-600" />
          Analytics &amp; Insights
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Visualize your weekly learning hours, skill growth, and project progress.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Learning Hours</p>
            <p className="text-xl font-bold">{totalHours} hrs</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Completed Skills</p>
            <p className="text-xl font-bold">
              {completedSkills} / {skills.length}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center">
            <FolderGit2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Projects Completed</p>
            <p className="text-xl font-bold">
              {completedProjects} / {projects.length}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Job Applications</p>
            <p className="text-xl font-bold">{jobs.length}</p>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Learning Hours Chart */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-base mb-1">Weekly Learning Hours</h3>
          <p className="text-xs text-slate-500 mb-4">
            Based on completed tasks in Today&apos;s Focus
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="hours" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Progress Chart */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-base mb-1">Skill Mastery Progress (%)</h3>
          <p className="text-xs text-slate-500 mb-4">
            Your top tracked skills and completion rate
          </p>
          {skillChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              Add skills in Skill Tracker to view this chart.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis domain={[0, 100]} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="progress" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Statistics Pie Chart */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-base mb-1">Project Statistics</h3>
          <p className="text-xs text-slate-500 mb-4">Breakdown by project status</p>
          {projectPieData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              Add projects in Project Tracker to view statistics.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projectPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  />
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Job Pipeline Summary */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-base mb-1">Job Application Pipeline</h3>
          <p className="text-xs text-slate-500 mb-5">Overview of your job hunt stages</p>
          <div className="space-y-4">
            {jobStats.map((st) => {
              const pct = jobs.length > 0 ? Math.round((st.count / jobs.length) * 100) : 0;
              return (
                <div key={st.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{st.label}</span>
                    <span>
                      {st.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${st.color} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
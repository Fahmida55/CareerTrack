import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  CheckCircle2,
  FolderGit2,
  Clock,
  Award,
  ArrowRight,
  Bot,
  Calendar,
  BarChart3,
  Plus,
  Trash2,
} from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [milestones, setMilestones] = useState([]);
  const [skills, setSkills] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskHours, setNewTaskHours] = useState(1);
  const [newTaskDate, setNewTaskDate] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [roadmapRes, skillsRes, tasksRes] = await Promise.all([
          API.get('/roadmap'),
          API.get('/skills'),
          API.get('/tasks'),
        ]);
        setMilestones(roadmapRes.data);
        setSkills(skillsRes.data);
        setTasks(tasksRes.data);
      } catch (err) {
        console.error('Dashboard load error:', err);
      }
    };
    loadDashboard();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const { data } = await API.post('/tasks', {
        title: newTaskTitle,
        hours: Number(newTaskHours) || 1,
        dueDate: newTaskDate,
      });
      setTasks([data, ...tasks]);
      setNewTaskTitle('');
      setNewTaskHours(1);
      setNewTaskDate('');
    } catch (err) {
      console.error('Error adding task:', err);
    }
  };

  const toggleTask = async (task) => {
    try {
      const { data } = await API.put(`/tasks/${task._id}`, {
        completed: !task.completed,
      });
      setTasks(tasks.map((t) => (t._id === task._id ? data : t)));
    } catch (err) {
      console.error('Error updating task:', err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const completedSkills = skills.filter((s) => s.progress === 100).length;
  const completedMilestones = milestones.filter((m) => m.completed).length;
  const roadmapProgress =
    milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;
  const skillProgress =
    skills.length > 0
      ? Math.round(skills.reduce((sum, s) => sum + s.progress, 0) / skills.length)
      : 0;
  const overallProgress =
    milestones.length > 0 && skills.length > 0
      ? Math.round((roadmapProgress + skillProgress) / 2)
      : roadmapProgress || skillProgress || 0;

  const learningHours = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + (t.hours || 0), 0);

  const upcomingDeadlines = tasks.filter((t) => !t.completed && t.dueDate);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Welcome + Goal Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-gradient-to-r from-teal-50 via-white to-sky-50 dark:from-[#0F172A] dark:via-[#0F172A] dark:to-teal-950/30 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              {getGreeting()}, {user?.name || 'Learner'}! 👋
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Keep going! You&apos;re {overallProgress}% towards your goal.
            </p>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-teal-700 dark:text-teal-400">Overall Career Progress</span>
              <span>{overallProgress}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-teal-500 rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Career Goal Card */}
        <div className="p-6 rounded-2xl bg-[#0F172A] text-white border border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 text-teal-400 text-xs font-semibold uppercase tracking-wider">
              <Target className="w-4 h-4" />
              Your Goal
            </div>
            <Link
              to="/profile"
              className="w-8 h-8 rounded-full bg-teal-500 hover:bg-teal-600 flex items-center justify-center transition"
              title="Edit Goal"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="mt-4">
            <h2 className="text-xl font-bold">{user?.careerGoal || 'Software Engineer'}</h2>
            <p className="text-xs text-slate-400 mt-1">
              {milestones.find((m) => !m.completed)?.title
                ? `Next: ${milestones.find((m) => !m.completed).title}`
                : 'Add milestones in Roadmap to get started'}
            </p>
          </div>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Skills Completed</p>
            <p className="text-xl font-bold">
              {completedSkills} / {skills.length}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 flex items-center justify-center">
            <FolderGit2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Roadmap Milestones</p>
            <p className="text-xl font-bold">
              {completedMilestones} / {milestones.length}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Learning Hours</p>
            <p className="text-xl font-bold">{learningHours}h</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tasks Done</p>
            <p className="text-xl font-bold">{tasks.filter((t) => t.completed).length}</p>
          </div>
        </div>
      </div>

      {/* Bento Grid Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Career Roadmap Preview */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base">Your Career Roadmap</h3>
            <Link to="/roadmap" className="text-xs text-teal-600 dark:text-teal-400 font-semibold hover:underline">
              View All →
            </Link>
          </div>

          {milestones.length === 0 ? (
            <div className="text-sm text-slate-500 py-6 text-center">
              No milestones yet.{' '}
              <Link to="/roadmap" className="text-teal-600 font-semibold hover:underline">
                Create Roadmap
              </Link>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              {milestones.slice(0, 4).map((m) => (
                <div key={m._id} className="flex items-center gap-3">
                  <span
                    className={`w-3 h-3 rounded-full shrink-0 ${
                      m.completed
                        ? 'bg-teal-500'
                        : m.status === 'In Progress'
                        ? 'bg-sky-500'
                        : 'bg-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{m.title}</p>
                    <p
                      className={`text-xs ${
                        m.completed
                          ? 'text-teal-600 dark:text-teal-400'
                          : 'text-slate-500'
                      }`}
                    >
                      {m.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Career Assistant Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-teal-50 dark:from-indigo-950/30 dark:via-[#0F172A] dark:to-teal-950/20 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-bold text-base">AI Career Assistant</h3>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300">
                Beta
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 flex gap-3">
              <Bot className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <p>
                {skills.length === 0
                  ? 'Add your current skills in Skill Tracker so AI can analyze your skill gaps!'
                  : `You're tracking ${skills.length} skills! Keep practicing and build portfolio projects next.`}
              </p>
            </div>
          </div>

          <Link
            to="/ai-assistant"
            className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:border-teal-500 transition"
          >
            Show Suggestions <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Today's Focus (Learning Task Manager) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-teal-600" />
              <h3 className="font-bold text-base">Today&apos;s Focus (Tasks)</h3>
            </div>

            <form onSubmit={handleAddTask} className="space-y-2 mb-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add learning task..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={newTaskHours}
                  onChange={(e) => setNewTaskHours(e.target.value)}
                  className="w-20 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  title="Hours"
                />
                <input
                  type="date"
                  value={newTaskDate}
                  onChange={(e) => setNewTaskDate(e.target.value)}
                  className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
              </div>
            </form>

            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {tasks.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-3">No tasks yet.</p>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task._id}
                    className="flex items-center justify-between gap-2 text-xs p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task)}
                        className="w-4 h-4 accent-teal-600 rounded shrink-0"
                      />
                      <span
                        className={`truncate ${
                          task.completed ? 'line-through text-slate-400' : 'font-medium'
                        }`}
                      >
                        {task.title}
                      </span>
                    </label>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-400">{task.hours}h</span>
                      <button
                        onClick={() => deleteTask(task._id)}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm">Skill Gap Analysis</h3>
            <p className="text-xs text-slate-500 mt-1">
              {skills.length} skills tracked ({skillProgress}% avg)
            </p>
            <Link
              to="/skills"
              className="mt-3 inline-block px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:text-teal-600"
            >
              Manage Skills →
            </Link>
          </div>
          <BarChart3 className="w-10 h-10 text-teal-500/70" />
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm">Upcoming Deadlines</h3>
            {upcomingDeadlines.length > 0 ? (
              <>
                <p className="text-xs text-red-500 font-medium mt-1 truncate max-w-[180px]">
                  {upcomingDeadlines[0].title}
                </p>
                <p className="text-xs text-slate-500">{upcomingDeadlines[0].dueDate}</p>
              </>
            ) : (
              <p className="text-xs text-slate-500 mt-1">No pending task deadlines</p>
            )}
          </div>
          <Link to="/jobs" className="text-xs font-semibold text-teal-600 hover:underline">
            Jobs →
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-700 to-slate-900 text-white shadow-sm flex items-center justify-center text-center">
          <p className="font-bold text-sm sm:text-base italic">
            &ldquo;Dream Big, Plan Smart, Grow Fast.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
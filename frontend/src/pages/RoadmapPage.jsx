import { useEffect, useState } from 'react';
import {
  Map,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Sparkles,
  Clock,
  Target,
} from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CAREERS = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full-Stack Developer',
  'Data Analyst',
  'UI/UX Designer',
];

const STARTER_TEMPLATES = {
  'Software Engineer': [
    { title: 'Programming Fundamentals (JS / Python)', description: 'Variables, loops, functions, OOP basics', status: 'In Progress' },
    { title: 'Data Structures & Algorithms', description: 'Arrays, linked lists, trees, sorting & problem solving', status: 'Upcoming' },
    { title: 'Database & Backend APIs', description: 'MongoDB, REST APIs, authentication with JWT', status: 'Upcoming' },
    { title: 'Build Real-World Projects', description: 'Deploy 2–3 portfolio projects on GitHub & Vercel', status: 'Upcoming' },
  ],
  'Frontend Developer': [
    { title: 'HTML5, CSS3 & Tailwind CSS', description: 'Responsive layouts, Flexbox, Grid, modern UI', status: 'In Progress' },
    { title: 'Modern JavaScript (ES6+)', description: 'DOM, Async/Await, Fetch API, closures', status: 'Upcoming' },
    { title: 'React.js & State Management', description: 'Hooks, React Router, Context API, component design', status: 'Upcoming' },
    { title: 'Portfolio Projects & Deployment', description: 'Build responsive web apps and host live demos', status: 'Upcoming' },
  ],
  'Backend Developer': [
    { title: 'Node.js & Express.js Basics', description: 'Routing, middleware, RESTful API architecture', status: 'In Progress' },
    { title: 'Databases (MongoDB & SQL)', description: 'Schema design, Mongoose, indexing & queries', status: 'Upcoming' },
    { title: 'Authentication & Security', description: 'JWT, bcrypt, validation, role-based access', status: 'Upcoming' },
    { title: 'Deployment & Cloud', description: 'Environment variables, Render/Railway, API testing', status: 'Upcoming' },
  ],
};

export default function RoadmapPage() {
  const { user } = useAuth();
  const [selectedCareer, setSelectedCareer] = useState(user?.careerGoal || 'Software Engineer');
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Upcoming');
  const [submitting, setSubmitting] = useState(false);

  const careerOptions = CAREERS.includes(selectedCareer)
    ? CAREERS
    : [selectedCareer, ...CAREERS];

  const fetchMilestones = async () => {
    try {
      const { data } = await API.get('/roadmap');
      setMilestones(data);
    } catch (err) {
      console.error('Failed to load roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const filtered = milestones.filter(
    (m) => m.career.toLowerCase() === selectedCareer.toLowerCase()
  );

  const completedCount = filtered.filter((m) => m.completed).length;
  const progress = filtered.length > 0 ? Math.round((completedCount / filtered.length) * 100) : 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await API.post('/roadmap', {
        career: selectedCareer,
        title,
        description,
        status,
      });
      setMilestones([...milestones, data]);
      setTitle('');
      setDescription('');
      setStatus('Upcoming');
    } catch (err) {
      console.error('Error adding milestone:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (item) => {
    try {
      const { data } = await API.put(`/roadmap/${item._id}`, {
        completed: !item.completed,
      });
      setMilestones(milestones.map((m) => (m._id === item._id ? data : m)));
    } catch (err) {
      console.error('Error updating milestone:', err);
    }
  };

  const handleStatusChange = async (item, newStatus) => {
    try {
      const { data } = await API.put(`/roadmap/${item._id}`, {
        status: newStatus,
      });
      setMilestones(milestones.map((m) => (m._id === item._id ? data : m)));
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/roadmap/${id}`);
      setMilestones(milestones.filter((m) => m._id !== id));
    } catch (err) {
      console.error('Error deleting milestone:', err);
    }
  };

  const handleGenerateStarter = async () => {
    const template = STARTER_TEMPLATES[selectedCareer] || STARTER_TEMPLATES['Software Engineer'];
    setSubmitting(true);
    try {
      const created = [];
      for (const step of template) {
        const { data } = await API.post('/roadmap', {
          career: selectedCareer,
          ...step,
        });
        created.push(data);
      }
      setMilestones([...milestones, ...created]);
    } catch (err) {
      console.error('Error generating starter roadmap:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header + Career Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Map className="w-6 h-6 text-teal-600" />
            Career Roadmap
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Plan your learning milestones and track progress step by step.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-teal-600 shrink-0" />
          <select
            value={selectedCareer}
            onChange={(e) => setSelectedCareer(e.target.value)}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {careerOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Progress Card */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              {selectedCareer} Progress
            </span>
            <h2 className="text-lg font-bold">
              {completedCount} of {filtered.length} Milestones Completed
            </h2>
          </div>
          <span className="text-2xl font-extrabold text-teal-600 dark:text-teal-400">
            {progress}%
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-teal-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Milestone Form */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
          <h3 className="font-bold text-base mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-teal-600" />
            Add Learning Milestone
          </h3>

          <form onSubmit={handleAdd} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Milestone Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Learn React Hooks"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Description (Optional)</label>
              <textarea
                rows={2}
                placeholder="Topics to cover..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {submitting ? 'Adding...' : 'Add Milestone'}
            </button>
          </form>
        </div>

        {/* Milestones Timeline */}
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading roadmap...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
              <p className="font-semibold">No milestones yet for {selectedCareer}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add your first milestone from the left form, or generate a starter roadmap automatically!
              </p>
              <button
                onClick={handleGenerateStarter}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition"
              >
                <Sparkles className="w-4 h-4" />
                Generate Starter Roadmap
              </button>
            </div>
          ) : (
            filtered.map((item, idx) => (
              <div
                key={item._id}
                className={`p-4 rounded-2xl bg-white dark:bg-[#0F172A] border transition shadow-sm flex items-start justify-between gap-4 ${
                  item.completed
                    ? 'border-teal-500/40 bg-teal-50/30 dark:bg-teal-950/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggle(item)}
                    className="mt-0.5 text-teal-600 dark:text-teal-400 hover:scale-110 transition"
                    title="Toggle Complete"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                      <h4
                        className={`font-bold text-sm sm:text-base ${
                          item.completed ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {item.title}
                      </h4>
                    </div>
                    {item.description && (
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item, e.target.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border focus:outline-none ${
                      item.status === 'Completed'
                        ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                        : item.status === 'In Progress'
                        ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import {
  BarChart2,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  BookOpen,
  X,
} from 'lucide-react';
import API from '../api/axios';

export default function SkillsPage() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    level: 'Beginner',
    progress: 20,
    resource: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchSkills = async () => {
    try {
      const { data } = await API.get('/skills');
      setSkills(data);
    } catch (err) {
      console.error('Failed to load skills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', level: 'Beginner', progress: 20, resource: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      if (editingId) {
        const { data } = await API.put(`/skills/${editingId}`, form);
        setSkills(skills.map((s) => (s._id === editingId ? data : s)));
      } else {
        const { data } = await API.post('/skills', form);
        setSkills([data, ...skills]);
      }
      resetForm();
    } catch (err) {
      console.error('Failed to save skill:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (skill) => {
    setEditingId(skill._id);
    setForm({
      name: skill.name,
      level: skill.level,
      progress: skill.progress,
      resource: skill.resource || '',
    });
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/skills/${id}`);
      setSkills(skills.filter((s) => s._id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      console.error('Failed to delete skill:', err);
    }
  };

  const completedSkills = skills.filter((s) => s.progress === 100).length;
  const avgProgress =
    skills.length > 0
      ? Math.round(skills.reduce((sum, s) => sum + s.progress, 0) / skills.length)
      : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-teal-600" />
            Skill Tracker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track your technical &amp; soft skills, levels, and learning resources.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="px-4 py-2 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-sm">
            <span className="text-slate-500">Completed: </span>
            <span className="font-bold text-teal-600 dark:text-teal-400">
              {completedSkills}/{skills.length}
            </span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-sm">
            <span className="text-slate-500">Avg Progress: </span>
            <span className="font-bold text-teal-600 dark:text-teal-400">{avgProgress}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add / Edit Skill Form */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              {editingId ? 'Edit Skill' : 'Add New Skill'}
            </h3>
            {editingId && (
              <button
                onClick={resetForm}
                className="text-xs text-slate-500 hover:text-red-500 flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Skill Name</label>
              <input
                type="text"
                required
                placeholder="e.g. React.js, MongoDB, Python"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Skill Level</label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Progress</span>
                <span className="text-teal-600 dark:text-teal-400">{form.progress}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={form.progress}
                onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Learning Resource (URL or Note)
              </label>
              <input
                type="text"
                placeholder="https://react.dev or YouTube course"
                value={form.resource}
                onChange={(e) => setForm({ ...form, resource: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Skill' : 'Add Skill'}
            </button>
          </form>
        </div>

        {/* Skills Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
          {loading ? (
            <div className="col-span-2 p-8 text-center text-sm text-slate-500">
              Loading skills...
            </div>
          ) : skills.length === 0 ? (
            <div className="col-span-2 p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-dashed border-slate-300 dark:border-slate-700 text-center">
              <p className="font-semibold">No skills added yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Use the form on the left to add your first skill!
              </p>
            </div>
          ) : (
            skills.map((skill) => (
              <div
                key={skill._id}
                className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-base flex items-center gap-1.5">
                        {skill.name}
                        {skill.progress === 100 && (
                          <CheckCircle2 className="w-4 h-4 text-teal-500" />
                        )}
                      </h4>
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          skill.level === 'Advanced'
                            ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                            : skill.level === 'Intermediate'
                            ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'
                            : 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                        }`}
                      >
                        {skill.level}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEdit(skill)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(skill._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-500">Progress</span>
                      <span>{skill.progress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-teal-500 rounded-full transition-all duration-300"
                        style={{ width: `${skill.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Resource */}
                {skill.resource && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    {skill.resource.startsWith('http') ? (
                      <a
                        href={skill.resource}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1.5 truncate"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{skill.resource}</span>
                      </a>
                    ) : (
                      <span className="text-slate-500 flex items-center gap-1.5 truncate">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{skill.resource}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
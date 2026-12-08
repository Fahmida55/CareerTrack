import { useEffect, useState } from 'react';
import {
  Briefcase,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Building2,
  X,
} from 'lucide-react';
import API from '../api/axios';

const STATUSES = ['All', 'Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    company: '',
    position: '',
    applicationDate: '',
    interviewDate: '',
    status: 'Applied',
    notes: '',
  });

  const fetchJobs = async () => {
    try {
      const { data } = await API.get('/jobs');
      setJobs(data);
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      company: '',
      position: '',
      applicationDate: '',
      interviewDate: '',
      status: 'Applied',
      notes: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.position.trim()) return;
    setSubmitting(true);
    try {
      if (editingId) {
        const { data } = await API.put(`/jobs/${editingId}`, form);
        setJobs(jobs.map((j) => (j._id === editingId ? data : j)));
      } else {
        const { data } = await API.post('/jobs', form);
        setJobs([data, ...jobs]);
      }
      resetForm();
    } catch (err) {
      console.error('Failed to save job:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (job, newStatus) => {
    try {
      const { data } = await API.put(`/jobs/${job._id}`, { status: newStatus });
      setJobs(jobs.map((j) => (j._id === job._id ? data : j)));
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleEdit = (job) => {
    setEditingId(job._id);
    setForm({
      company: job.company,
      position: job.position,
      applicationDate: job.applicationDate || '',
      interviewDate: job.interviewDate || '',
      status: job.status || 'Applied',
      notes: job.notes || '',
    });
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/jobs/${id}`);
      setJobs(jobs.filter((j) => j._id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  const filteredJobs =
    filter === 'All' ? jobs : jobs.filter((j) => j.status === filter);

  const badgeColor = (status) => {
    switch (status) {
      case 'Offer':
        return 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800';
      case 'Interview':
        return 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Applied':
        return 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800';
      case 'Rejected':
        return 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-teal-600" />
            Job Application Tracker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track companies, positions, application &amp; interview dates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filter === st
                  ? 'bg-teal-600 text-white'
                  : 'bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-teal-500'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add / Edit Job Form */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              {editingId ? 'Edit Application' : 'Add Job Application'}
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
              <label className="block text-xs font-semibold mb-1">Company Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Pathao, Brain Station 23"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Job Position</label>
              <input
                type="text"
                required
                placeholder="e.g. Junior Software Engineer"
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Application Date</label>
                <input
                  type="date"
                  value={form.applicationDate}
                  onChange={(e) => setForm({ ...form, applicationDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Interview Date</label>
                <input
                  type="date"
                  value={form.interviewDate}
                  onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Application Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              >
                <option value="Saved">Saved</option>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Notes (Optional)</label>
              <textarea
                rows={2}
                placeholder="Salary range, recruiter name, etc."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Job' : 'Add Job'}
            </button>
          </form>
        </div>

        {/* Job Applications List */}
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading applications...</div>
          ) : filteredJobs.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-dashed border-slate-300 dark:border-slate-700 text-center">
              <p className="font-semibold">No job applications found</p>
              <p className="text-xs text-slate-500 mt-1">
                Start tracking your applications from the form on the left!
              </p>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <div
                key={job._id}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-teal-600 dark:text-teal-400 font-semibold">
                    <Building2 className="w-3.5 h-3.5" />
                    {job.company}
                  </div>
                  <h4 className="font-bold text-base">{job.position}</h4>

                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    {job.applicationDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Applied: {job.applicationDate}
                      </span>
                    )}
                    {job.interviewDate && (
                      <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                        <Calendar className="w-3.5 h-3.5" /> Interview: {job.interviewDate}
                      </span>
                    )}
                  </div>

                  {job.notes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">{job.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={job.status}
                    onChange={(e) => handleStatusChange(job, e.target.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border focus:outline-none ${badgeColor(
                      job.status
                    )}`}
                  >
                    <option value="Saved">Saved</option>
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <button
                    onClick={() => handleEdit(job)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(job._id)}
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
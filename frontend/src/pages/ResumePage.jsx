import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Download,
  User,
  GraduationCap,
  Briefcase,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  Globe,
} from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ResumePage() {
  const { user } = useAuth();
  const resumeRef = useRef(null);

  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [resumeData, setResumeData] = useState(() => {
    const saved = localStorage.getItem('careertrack_resume');
    if (saved) return JSON.parse(saved);
    return {
      fullName: user?.name || '',
      title: user?.careerGoal || 'Software Engineer',
      email: user?.email || '',
      phone: '+880 1XXX-XXXXXX',
      location: 'Dhaka, Bangladesh',
      website: 'https://github.com/username',
      summary:
        user?.bio ||
        'Passionate and detail-oriented developer focused on building clean, scalable full-stack web applications.',
      educationDegree: 'B.Sc. in Computer Science & Engineering',
      educationSchool: 'Your University Name',
      educationYear: '2021 - 2025',
      expRole: 'Full-Stack Web Developer (Intern / Freelance)',
      expCompany: 'Self-Employed / Tech Lab',
      expDuration: '2024 - Present',
      expDetails:
        'Built responsive React & Node.js applications with MongoDB integration and RESTful APIs.',
    };
  });

  useEffect(() => {
    localStorage.setItem('careertrack_resume', JSON.stringify(resumeData));
  }, [resumeData]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [skillsRes, projectsRes] = await Promise.all([
          API.get('/skills'),
          API.get('/projects'),
        ]);
        setSkills(skillsRes.data);
        setProjects(projectsRes.data);
      } catch (err) {
        console.error('Failed to load resume data:', err);
      }
    };
    loadData();
  }, []);

  const handleExportPDF = () => {
    const content = resumeRef.current?.innerHTML;
    if (!content) return;

    const printWindow = window.open('', '_blank', 'width=900,height=1000');
    if (!printWindow) {
      window.print();
      return;
    }

    const styles = Array.from(
      document.querySelectorAll('style, link[rel="stylesheet"]')
    )
      .map((el) => el.outerHTML)
      .join('\n');

    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${resumeData.fullName || 'Resume'} - CareerTracker</title>
          ${styles}
          <style>
            @page { size: A4; margin: 12mm; }
            body { background: #ffffff !important; color: #0f172a !important; font-family: 'Inter', sans-serif; }
          </style>
        </head>
        <body class="bg-white text-slate-900 p-4">
          ${content}
          <script>
            setTimeout(() => { window.print(); }, 400);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-teal-600" />
            Resume Builder
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Auto-synced with your saved Skills ({skills.length}) &amp; Projects ({projects.length}).
          </p>
        </div>

        <button
          onClick={handleExportPDF}
          className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition w-fit"
        >
          <Download className="w-4 h-4" />
          Export / Save as PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Editor Panel */}
        <div className="lg:col-span-5 space-y-4 p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
          <h3 className="font-bold text-base flex items-center gap-2">
            <User className="w-4 h-4 text-teal-600" /> Personal Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Full Name"
              value={resumeData.fullName}
              onChange={(e) => setResumeData({ ...resumeData, fullName: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="text"
              placeholder="Target Role"
              value={resumeData.title}
              onChange={(e) => setResumeData({ ...resumeData, title: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              value={resumeData.email}
              onChange={(e) => setResumeData({ ...resumeData, email: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="text"
              placeholder="Phone"
              value={resumeData.phone}
              onChange={(e) => setResumeData({ ...resumeData, phone: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="text"
              placeholder="Location"
              value={resumeData.location}
              onChange={(e) => setResumeData({ ...resumeData, location: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="text"
              placeholder="GitHub / Portfolio URL"
              value={resumeData.website}
              onChange={(e) => setResumeData({ ...resumeData, website: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Professional Summary</label>
            <textarea
              rows={3}
              value={resumeData.summary}
              onChange={(e) => setResumeData({ ...resumeData, summary: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <h3 className="font-bold text-base flex items-center gap-2 pt-2">
            <GraduationCap className="w-4 h-4 text-teal-600" /> Education
          </h3>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Degree"
              value={resumeData.educationDegree}
              onChange={(e) => setResumeData({ ...resumeData, educationDegree: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="University / College"
                value={resumeData.educationSchool}
                onChange={(e) => setResumeData({ ...resumeData, educationSchool: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
              <input
                type="text"
                placeholder="Year"
                value={resumeData.educationYear}
                onChange={(e) => setResumeData({ ...resumeData, educationYear: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
          </div>

          <h3 className="font-bold text-base flex items-center gap-2 pt-2">
            <Briefcase className="w-4 h-4 text-teal-600" /> Experience
          </h3>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Role / Title"
              value={resumeData.expRole}
              onChange={(e) => setResumeData({ ...resumeData, expRole: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Company"
                value={resumeData.expCompany}
                onChange={(e) => setResumeData({ ...resumeData, expCompany: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
              <input
                type="text"
                placeholder="Duration"
                value={resumeData.expDuration}
                onChange={(e) => setResumeData({ ...resumeData, expDuration: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Key responsibilities..."
              value={resumeData.expDetails}
              onChange={(e) => setResumeData({ ...resumeData, expDetails: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-900/20 text-xs text-teal-700 dark:text-teal-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            Skills and Projects are pulled automatically from your CareerTracker database!
          </div>
        </div>

        {/* Right Live Resume Sheet */}
        <div className="lg:col-span-7">
          <div
            ref={resumeRef}
            className="bg-white text-slate-900 p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-sm space-y-6"
          >
            {/* Resume Header */}
            <div className="border-b-2 border-teal-600 pb-4">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                {resumeData.fullName || 'Your Name'}
              </h2>
              <p className="text-base font-semibold text-teal-700 mt-0.5">
                {resumeData.title}
              </p>

              <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-xs text-slate-600">
                {resumeData.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-teal-600" /> {resumeData.email}
                  </span>
                )}
                {resumeData.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-teal-600" /> {resumeData.phone}
                  </span>
                )}
                {resumeData.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" /> {resumeData.location}
                  </span>
                )}
                {resumeData.website && (
                  <span className="flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-teal-600" /> {resumeData.website}
                  </span>
                )}
              </div>
            </div>

            {/* Summary */}
            {resumeData.summary && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-1.5">
                  Professional Summary
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">{resumeData.summary}</p>
              </div>
            )}

            {/* Skills */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-2">
                Technical Skills
              </h3>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span
                      key={s._id}
                      className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 text-xs font-medium border border-slate-200"
                    >
                      {s.name} ({s.level})
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Add skills in Skill Tracker to show them here automatically.
                </p>
              )}
            </div>

            {/* Projects */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-2">
                Projects
              </h3>
              {projects.length > 0 ? (
                <div className="space-y-3">
                  {projects.slice(0, 4).map((p) => (
                    <div key={p._id}>
                      <div className="flex justify-between items-baseline gap-2">
                        <h4 className="font-bold text-sm text-slate-900">{p.title}</h4>
                        {p.techStack && (
                          <span className="text-[11px] font-medium text-teal-700">
                            {p.techStack}
                          </span>
                        )}
                      </div>
                      {p.description && (
                        <p className="text-xs text-slate-600 mt-0.5">{p.description}</p>
                      )}
                      {(p.githubUrl || p.liveUrl) && (
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {p.githubUrl && `GitHub: ${p.githubUrl}`}{' '}
                          {p.liveUrl && ` | Live: ${p.liveUrl}`}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Add projects in Project Tracker to include them in your resume.
                </p>
              )}
            </div>

            {/* Experience */}
            {resumeData.expRole && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-1.5">
                  Experience
                </h3>
                <div className="flex justify-between items-baseline">
                  <h4 className="font-bold text-sm text-slate-900">
                    {resumeData.expRole} — <span className="font-medium">{resumeData.expCompany}</span>
                  </h4>
                  <span className="text-xs text-slate-500">{resumeData.expDuration}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{resumeData.expDetails}</p>
              </div>
            )}

            {/* Education */}
            {resumeData.educationDegree && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-1.5">
                  Education
                </h3>
                <div className="flex justify-between items-baseline">
                  <h4 className="font-bold text-sm text-slate-900">{resumeData.educationDegree}</h4>
                  <span className="text-xs text-slate-500">{resumeData.educationYear}</span>
                </div>
                <p className="text-xs text-slate-600">{resumeData.educationSchool}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
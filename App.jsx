import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Briefcase, Plus, Search, Filter, Trash2, Edit3, Upload, FileText, Building2, Globe, MapPin, CheckCircle2, Clock, XCircle, Calendar, TrendingUp, Save, Sparkles, Heart, X, Eye, Download } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'wishlist', label: 'Wishlist', color: 'from-pink-300 to-pink-400', icon: Heart },
  { value: 'applied', label: 'Applied', color: 'from-fuchsia-400 to-pink-500', icon: CheckCircle2 },
  { value: 'screening', label: 'Screening', color: 'from-rose-400 to-pink-500', icon: Eye },
  { value: 'interview', label: 'Interview', color: 'from-pink-500 to-rose-600', icon: Clock },
  { value: 'offer', label: 'Offer', color: 'from-pink-600 to-fuchsia-700', icon: TrendingUp },
  { value: 'rejected', label: 'Rejected', color: 'from-rose-300 to-pink-300', icon: XCircle },
];

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance', 'Temporary'];

const COUNTRIES = ['Canada', 'United States', 'United Kingdom', 'Australia', 'Germany', 'India', 'Singapore', 'Netherlands', 'Ireland', 'New Zealand', 'France', 'Other'];

const STORAGE_KEY = 'job-tracker:applications';
const SAVE_INDICATOR_KEY = 'job-tracker:last-saved';

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [saveStatus, setSaveStatus] = useState('idle');
  const [lastSaved, setLastSaved] = useState(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setJobs(JSON.parse(saved));
      const ts = localStorage.getItem(SAVE_INDICATOR_KEY);
      if (ts) setLastSaved(new Date(JSON.parse(ts)));
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
        const now = new Date();
        localStorage.setItem(SAVE_INDICATOR_KEY, JSON.stringify(now.toISOString()));
        setLastSaved(now);
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 1800);
      } catch (e) {
        setSaveStatus('idle');
        if (e.name === 'QuotaExceededError') {
          alert('Storage limit reached. Try removing large resume files from older entries.');
        }
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [jobs, loading]);

  const stats = useMemo(() => {
    const total = jobs.length;
    const applied = jobs.filter(j => j.applied).length;
    const interviews = jobs.filter(j => j.status === 'interview').length;
    const offers = jobs.filter(j => j.status === 'offer').length;
    const responseRate = applied > 0 ? Math.round(((interviews + offers) / applied) * 100) : 0;
    const byStatus = STATUS_OPTIONS.map(s => ({
      ...s,
      count: jobs.filter(j => j.status === s.value).length,
    }));
    return { total, applied, interviews, offers, responseRate, byStatus };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs
      .filter(j => {
        if (filterStatus !== 'all' && j.status !== filterStatus) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          j.company?.toLowerCase().includes(q) ||
          j.role?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q) ||
          j.country?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [jobs, searchQuery, filterStatus]);

  const handleSave = (jobData) => {
    const now = new Date().toISOString();
    if (editingJob) {
      setJobs(prev => prev.map(j => (j.id === editingJob.id ? { ...j, ...jobData, updatedAt: now } : j)));
    } else {
      setJobs(prev => [
        ...prev,
        { ...jobData, id: `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, createdAt: now, updatedAt: now },
      ]);
    }
    setShowForm(false);
    setEditingJob(null);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this application? This cannot be undone.')) {
      setJobs(prev => prev.filter(j => j.id !== id));
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setShowForm(true);
  };

  const handleExport = () => {
    if (jobs.length === 0) {
      alert('No applications to export yet!');
      return;
    }
    const headers = ['Company', 'Role', 'Job Type', 'Country', 'Location', 'Status', 'Applied', 'Applied Date', 'Salary', 'Job URL', 'Notes'];
    const rows = jobs.map(j => [
      j.company || '', j.role || '', j.jobType || '', j.country || '', j.location || '',
      STATUS_OPTIONS.find(s => s.value === j.status)?.label || '',
      j.applied ? 'Yes' : 'No', j.appliedDate || '', j.salary || '', j.jobUrl || '',
      (j.notes || '').replace(/\n/g, ' ')
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `job-applications-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-rose-50 to-fuchsia-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin" />
          <p className="text-pink-600 italic text-lg">Loading your applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-fuchsia-100 relative overflow-hidden">
      <div className="absolute top-0 -left-32 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 bg-fuchsia-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />
      <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-rose-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-pink-300/50">
                <Briefcase className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-pink-600 via-fuchsia-600 to-rose-600 bg-clip-text text-transparent tracking-tight">
                  Job Tracker
                </h1>
                <p className="text-pink-700/70 text-sm font-medium">Your career journey, beautifully organized</p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <SaveIndicator status={saveStatus} lastSaved={lastSaved} />
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-3 bg-white/80 hover:bg-white text-pink-700 font-semibold rounded-2xl border border-pink-200 transition"
                title="Export to CSV"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <button
                onClick={() => { setEditingJob(null); setShowForm(true); }}
                className="group flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:from-pink-600 hover:to-fuchsia-700 text-white font-semibold rounded-2xl shadow-lg shadow-pink-400/40 hover:shadow-xl hover:shadow-pink-500/50 transition-all duration-200 hover:-translate-y-0.5"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                <span>Add Application</span>
              </button>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Applications" value={stats.total} icon={Briefcase} accent="from-pink-400 to-pink-500" />
          <StatCard label="Applied" value={stats.applied} icon={CheckCircle2} accent="from-fuchsia-400 to-fuchsia-600" />
          <StatCard label="Interviews" value={stats.interviews} icon={Clock} accent="from-rose-400 to-pink-600" />
          <StatCard label="Response Rate" value={`${stats.responseRate}%`} icon={TrendingUp} accent="from-pink-500 to-fuchsia-600" />
        </section>

        <section className="mb-8 p-6 bg-white/70 backdrop-blur-sm rounded-3xl border border-pink-200/50 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-pink-500" />
            <h2 className="text-sm font-semibold text-pink-900 uppercase tracking-wider">Pipeline</h2>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {stats.byStatus.map(s => {
              const Icon = s.icon;
              return (
                <button
                  key={s.value}
                  onClick={() => setFilterStatus(filterStatus === s.value ? 'all' : s.value)}
                  className={`p-3 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
                    filterStatus === s.value
                      ? 'bg-gradient-to-br ' + s.color + ' text-white border-transparent shadow-lg'
                      : 'bg-white/80 border-pink-200 text-pink-900 hover:border-pink-400'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1.5 mx-auto" />
                  <div className="text-2xl font-bold tabular-nums">{s.count}</div>
                  <div className={`text-xs font-medium ${filterStatus === s.value ? 'text-white/90' : 'text-pink-700'}`}>{s.label}</div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink-400" />
            <input
              type="text"
              placeholder="Search company, role, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/80 backdrop-blur-sm border border-pink-200 rounded-2xl text-pink-900 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink-400 pointer-events-none" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="pl-12 pr-10 py-3 bg-white/80 backdrop-blur-sm border border-pink-200 rounded-2xl text-pink-900 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent appearance-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </section>

        <section>
          {filteredJobs.length === 0 ? (
            <EmptyState hasJobs={jobs.length > 0} onAdd={() => setShowForm(true)} />
          ) : (
            <div className="grid gap-4">
              {filteredJobs.map(job => (
                <JobCard key={job.id} job={job} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 text-center text-sm text-pink-600/70">
          <p>Made with <Heart className="inline w-3 h-3 fill-pink-500 text-pink-500" /> · Your data is saved locally in your browser</p>
        </footer>
      </div>

      {showForm && (
        <JobForm
          job={editingJob}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingJob(null); }}
        />
      )}
    </div>
  );
}

function SaveIndicator({ status, lastSaved }) {
  let label = 'Auto-saved';
  let icon = <Save className="w-3.5 h-3.5" />;
  let color = 'text-pink-600 bg-pink-100';

  if (status === 'saving') {
    label = 'Saving...';
    icon = <div className="w-3 h-3 rounded-full border-2 border-pink-400 border-t-transparent animate-spin" />;
  } else if (status === 'saved') {
    label = 'Saved!';
    icon = <CheckCircle2 className="w-3.5 h-3.5" />;
    color = 'text-fuchsia-700 bg-fuchsia-100';
  } else if (lastSaved) {
    const diff = Math.floor((Date.now() - lastSaved.getTime()) / 1000);
    if (diff < 60) label = 'Saved just now';
    else if (diff < 3600) label = `Saved ${Math.floor(diff / 60)}m ago`;
    else label = `Saved ${lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  return (
    <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${color} transition-all`}>
      {icon}
      <span>{label}</span>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="relative p-5 bg-white/80 backdrop-blur-sm rounded-3xl border border-pink-200/50 shadow-sm hover:shadow-lg hover:shadow-pink-200/40 transition-all duration-300 hover:-translate-y-1 group overflow-hidden">
      <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${accent} opacity-10 group-hover:opacity-20 transition-opacity`} />
      <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${accent} flex items-center justify-center mb-3 shadow-md`}>
        <Icon className="w-5 h-5 text-white" strokeWidth={2.5} />
      </div>
      <div className="text-3xl font-bold text-pink-900 tabular-nums tracking-tight">{value}</div>
      <div className="text-xs text-pink-700/70 font-medium uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}

function JobCard({ job, onEdit, onDelete }) {
  const status = STATUS_OPTIONS.find(s => s.value === job.status) || STATUS_OPTIONS[0];
  const StatusIcon = status.icon;

  return (
    <div className="group p-5 bg-white/85 backdrop-blur-sm rounded-3xl border border-pink-200/50 shadow-sm hover:shadow-xl hover:shadow-pink-200/40 transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-100 to-fuchsia-100 flex items-center justify-center flex-shrink-0 border border-pink-200">
              <Building2 className="w-6 h-6 text-pink-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-pink-900 truncate">{job.role || 'Untitled Role'}</h3>
              <p className="text-pink-700 font-medium">{job.company || 'Unknown Company'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            {job.jobType && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-pink-700 rounded-lg border border-pink-200/50">
                <Briefcase className="w-3 h-3" />
                {job.jobType}
              </span>
            )}
            {job.location && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg border border-rose-200/50">
                <MapPin className="w-3 h-3" />
                {job.location}
              </span>
            )}
            {job.country && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-fuchsia-50 text-fuchsia-700 rounded-lg border border-fuchsia-200/50">
                <Globe className="w-3 h-3" />
                {job.country}
              </span>
            )}
            {job.appliedDate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-pink-700 rounded-lg border border-pink-200/50">
                <Calendar className="w-3 h-3" />
                {new Date(job.appliedDate).toLocaleDateString()}
              </span>
            )}
            {job.resumeName && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg border border-rose-200/50">
                <FileText className="w-3 h-3" />
                {job.resumeName.length > 20 ? job.resumeName.slice(0, 20) + '...' : job.resumeName}
              </span>
            )}
          </div>

          {job.notes && (
            <p className="mt-3 text-sm text-pink-800/80 italic line-clamp-2">{job.notes}</p>
          )}
        </div>

        <div className="flex sm:flex-col items-start gap-2">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r ${status.color} shadow-sm`}>
            <StatusIcon className="w-3.5 h-3.5" />
            {status.label}
          </div>
          {job.applied && (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-fuchsia-700 bg-fuchsia-100">
              <CheckCircle2 className="w-3 h-3" />
              Submitted
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-pink-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {job.resumeData && (
            <a
              href={job.resumeData}
              download={job.resumeName}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-pink-700 hover:text-pink-900 hover:bg-pink-50 rounded-lg transition"
            >
              <Download className="w-3.5 h-3.5" />
              Resume
            </a>
          )}
          {job.jobUrl && (
            <a
              href={job.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-pink-700 hover:text-pink-900 hover:bg-pink-50 rounded-lg transition"
            >
              <Eye className="w-3.5 h-3.5" />
              Job Post
            </a>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(job)}
            className="p-2 text-pink-600 hover:text-pink-800 hover:bg-pink-100 rounded-lg transition"
            aria-label="Edit"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(job.id)}
            className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded-lg transition"
            aria-label="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ hasJobs, onAdd }) {
  return (
    <div className="text-center py-16 px-6 bg-white/60 backdrop-blur-sm rounded-3xl border border-dashed border-pink-300">
      <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-pink-200 to-fuchsia-200 flex items-center justify-center">
        <Briefcase className="w-10 h-10 text-pink-600" />
      </div>
      <h3 className="text-xl font-bold text-pink-900 mb-2">
        {hasJobs ? 'No matches found' : 'Start your job hunt journey'}
      </h3>
      <p className="text-pink-700/80 mb-6 max-w-md mx-auto">
        {hasJobs
          ? "Try adjusting your search or filter to find what you're looking for."
          : 'Track every application, interview, and offer in one beautiful place. Add your first job to get started.'}
      </p>
      {!hasJobs && (
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white font-semibold rounded-2xl shadow-lg shadow-pink-400/40 hover:shadow-xl transition"
        >
          <Plus className="w-5 h-5" />
          Add First Application
        </button>
      )}
    </div>
  );
}

function JobForm({ job, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    company: job?.company || '',
    role: job?.role || '',
    jobType: job?.jobType || 'Full-time',
    country: job?.country || 'Canada',
    location: job?.location || '',
    status: job?.status || 'wishlist',
    applied: job?.applied || false,
    appliedDate: job?.appliedDate || '',
    jobUrl: job?.jobUrl || '',
    salary: job?.salary || '',
    notes: job?.notes || '',
    resumeName: job?.resumeName || '',
    resumeData: job?.resumeData || '',
  });

  const [uploadError, setUploadError] = useState('');

  const handleResumeUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    if (file.size > 3 * 1024 * 1024) {
      setUploadError('File too large. Please use a file under 3MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFormData(prev => ({
        ...prev,
        resumeName: file.name,
        resumeData: reader.result,
      }));
    };
    reader.onerror = () => setUploadError('Could not read file. Please try again.');
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!formData.company.trim() || !formData.role.trim()) {
      alert('Please enter at least a company and role.');
      return;
    }
    const finalData = { ...formData };
    if (finalData.applied && !finalData.appliedDate) {
      finalData.appliedDate = new Date().toISOString().split('T')[0];
    }
    onSave(finalData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-pink-950/40 backdrop-blur-sm overflow-y-auto" onClick={onCancel}>
      <div
        className="relative w-full max-w-2xl bg-gradient-to-br from-white to-pink-50 rounded-3xl shadow-2xl shadow-pink-500/30 border border-pink-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 bg-gradient-to-r from-pink-500 to-fuchsia-600 rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{job ? 'Edit Application' : 'New Application'}</h2>
              <p className="text-pink-100 text-sm">All changes auto-save</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-white hover:bg-white/20 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Company *">
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. Canada Life"
                className="form-input"
              />
            </Field>
            <Field label="Role *">
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="e.g. Business Analyst"
                className="form-input"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Job Type">
              <select
                value={formData.jobType}
                onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                className="form-input"
              >
                {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Country">
              <select
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="form-input"
              >
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Location / City">
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. London, ON"
                className="form-input"
              />
            </Field>
            <Field label="Salary / Compensation">
              <input
                type="text"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                placeholder="e.g. $75,000 CAD"
                className="form-input"
              />
            </Field>
          </div>

          <Field label="Job Posting URL">
            <input
              type="url"
              value={formData.jobUrl}
              onChange={(e) => setFormData({ ...formData, jobUrl: e.target.value })}
              placeholder="https://..."
              className="form-input"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Status">
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="form-input"
              >
                {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Application Date">
              <input
                type="date"
                value={formData.appliedDate}
                onChange={(e) => setFormData({ ...formData, appliedDate: e.target.value })}
                className="form-input"
              />
            </Field>
          </div>

          <Field label="Resume">
            <div className="flex items-center gap-3">
              <label className="flex-1 cursor-pointer">
                <div className="flex items-center gap-3 p-3 border-2 border-dashed border-pink-300 rounded-xl hover:border-pink-500 hover:bg-pink-50 transition">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-fuchsia-500 flex items-center justify-center flex-shrink-0">
                    <Upload className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-pink-900 truncate">
                      {formData.resumeName || 'Click to upload resume'}
                    </div>
                    <div className="text-xs text-pink-600">
                      {formData.resumeName ? 'Click to replace' : 'PDF, DOC, DOCX (max 3MB)'}
                    </div>
                  </div>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
              </label>
              {formData.resumeName && (
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, resumeName: '', resumeData: '' })}
                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {uploadError && <p className="mt-2 text-sm text-rose-600">{uploadError}</p>}
          </Field>

          <Field label="Notes">
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Interview prep, contact person, follow-ups..."
              rows={3}
              className="form-input resize-none"
            />
          </Field>

          <label className="flex items-center gap-3 p-4 bg-pink-50 rounded-2xl border border-pink-200 cursor-pointer hover:bg-pink-100 transition">
            <input
              type="checkbox"
              checked={formData.applied}
              onChange={(e) => setFormData({ ...formData, applied: e.target.checked })}
              className="w-5 h-5 rounded text-pink-600 focus:ring-pink-500 border-pink-300"
            />
            <div>
              <div className="font-semibold text-pink-900">Mark as Applied</div>
              <div className="text-xs text-pink-700">Application has been submitted</div>
            </div>
          </label>
        </div>

        <div className="sticky bottom-0 flex items-center justify-end gap-3 p-6 bg-gradient-to-t from-pink-50 to-transparent rounded-b-3xl border-t border-pink-100">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 text-pink-700 font-semibold hover:bg-pink-100 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:from-pink-600 hover:to-fuchsia-700 text-white font-semibold rounded-xl shadow-lg shadow-pink-400/40 transition"
          >
            {job ? 'Save Changes' : 'Add Application'}
          </button>
        </div>

        <style>{`
          .form-input {
            width: 100%;
            padding: 0.625rem 0.875rem;
            background: white;
            border: 1px solid rgb(251 207 232);
            border-radius: 0.75rem;
            color: rgb(131 24 67);
            font-size: 0.95rem;
            transition: all 0.15s;
          }
          .form-input:focus {
            outline: none;
            border-color: rgb(236 72 153);
            box-shadow: 0 0 0 3px rgb(251 207 232 / 0.5);
          }
          .form-input::placeholder {
            color: rgb(244 114 182);
          }
        `}</style>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-pink-900 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

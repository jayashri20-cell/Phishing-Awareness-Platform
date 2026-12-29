import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Building2,
  Briefcase,
  Save,
  ShieldCheck,
  Calendar,
  Settings,
  Link2,
  MailWarning,
  Trophy,
} from 'lucide-react';
import ErrorAlert from '../components/ui/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';

const ProfilePage = () => {
  const { user, activitySummary, updateProfile } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    organization: user?.organization || '',
    jobTitle: user?.jobTitle || '',
    bio: user?.bio || '',
  });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (profileForm.name.trim().length < 2) {
      setMsg({ type: 'error', text: 'Full name must be at least 2 characters.' });
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: profileForm.name.trim(),
        organization: profileForm.organization.trim(),
        jobTitle: profileForm.jobTitle.trim(),
        bio: profileForm.bio.trim(),
      });
      setMsg({ type: 'success', text: 'Profile details updated successfully.' });
    } catch (err) {
      setMsg({ type: 'error', text: extractApiError(err, 'Failed to update profile.') });
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <div className="page-header">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-teal-100/70 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-teal-600 text-xl font-extrabold text-white shadow-card">
              {initials}
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-navy-950">{user?.name}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-teal-700">
                <Mail className="h-3.5 w-3.5" />
                {user?.email}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Role: <strong className="text-navy-900">{user?.role || 'user'}</strong>
                </span>
                {user?.createdAt && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                    Member since{' '}
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Link to="/settings" className="btn-secondary shrink-0 py-2">
            <Settings className="h-4 w-4" />
            Security &amp; Password
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4">
          <Link to="/history" className="cyber-card-hover flex items-center justify-between p-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">URLs Analyzed</p>
              <p className="mt-1 text-2xl font-extrabold text-navy-950">{activitySummary?.urlCount ?? 0}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
              <Link2 className="h-5 w-5" />
            </div>
          </Link>

          <Link to="/history" className="cyber-card-hover flex items-center justify-between p-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Emails Scanned</p>
              <p className="mt-1 text-2xl font-extrabold text-navy-950">{activitySummary?.emailCount ?? 0}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-navy-100 bg-navy-50 text-navy-800">
              <MailWarning className="h-5 w-5" />
            </div>
          </Link>

          <Link to="/quiz-results" className="cyber-card-hover flex items-center justify-between p-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Quiz Attempts</p>
              <p className="mt-1 text-2xl font-extrabold text-navy-950">{activitySummary?.quizCount ?? 0}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
              <Trophy className="h-5 w-5" />
            </div>
          </Link>
        </div>

        <div className="cyber-card p-6 lg:col-span-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-navy-950">
            <User className="h-4 w-4 text-teal-600" />
            Edit Personal Details
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Keep your identity and role details accurate. Password and session controls live in{' '}
            <Link to="/settings" className="font-bold text-teal-700 hover:text-navy-900">
              Settings
            </Link>
            .
          </p>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <ErrorAlert
              message={msg.text}
              variant={msg.type === 'success' ? 'success' : 'error'}
              onDismiss={() => setMsg({ type: '', text: '' })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="cyber-label">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  className="cyber-input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="prof-email-ro" className="cyber-label">
                  Email Address (Read-only)
                </label>
                <input
                  id="prof-email-ro"
                  type="email"
                  disabled
                  className="cyber-input"
                  value={user?.email || ''}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-org" className="cyber-label">
                  <Building2 className="mr-1 inline h-3 w-3" />
                  Organization
                </label>
                <input
                  id="prof-org"
                  type="text"
                  className="cyber-input"
                  placeholder="University / Company"
                  value={profileForm.organization}
                  onChange={(e) => setProfileForm((f) => ({ ...f, organization: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="prof-title" className="cyber-label">
                  <Briefcase className="mr-1 inline h-3 w-3" />
                  Job Title / Role
                </label>
                <input
                  id="prof-title"
                  type="text"
                  className="cyber-input"
                  placeholder="Student / Security Analyst"
                  value={profileForm.jobTitle}
                  onChange={(e) => setProfileForm((f) => ({ ...f, jobTitle: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-bio" className="cyber-label">
                Short Bio
              </label>
              <textarea
                id="prof-bio"
                rows={4}
                maxLength={300}
                className="cyber-input resize-none"
                placeholder="Tell us about your cybersecurity learning goals..."
                value={profileForm.bio}
                onChange={(e) => setProfileForm((f) => ({ ...f, bio: e.target.value }))}
              />
              <p className="mt-1 text-right text-[11px] text-slate-500">
                {profileForm.bio.length} / 300
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button type="submit" disabled={saving} className="btn-primary px-6">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;

import React, { useState } from 'react';
import {
  User,
  Sliders,
  Palette,
  Bell,
  Shield,
  Sun,
  Moon,
  Download,
  RotateCcw,
  Check,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { format } from 'date-fns';
import { useTaskly } from '../context/TasklyContext';
import type { DateFormatOption, TaskPriority } from '../types';
import {
  Card,
  Button,
  Input,
  Textarea,
  Select,
  Switch,
  Avatar,
} from '../components/ui';

type SettingsTab = 'profile' | 'account' | 'appearance' | 'notifications' | 'privacy';

const TABS: Array<{ id: SettingsTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'profile', label: 'Profile Settings', icon: User },
  { id: 'account', label: 'Account Preferences', icon: Sliders },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy & Data', icon: Shield },
];

export const SettingsPage: React.FC = () => {
  const {
    state,
    updateProfile,
    updateSettings,
    updateNotificationPrefs,
    updatePrivacyPrefs,
    exportDataJson,
    resetDemoData,
    showToast,
    session,
    requestLogout,
  } = useTaskly();

  const [tab, setTab] = useState<SettingsTab>('profile');
  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [role, setRole] = useState(state.profile.role);
  const [workspace, setWorkspace] = useState(state.profile.workspace);
  const [bio, setBio] = useState(state.profile.bio);
  const [timezone, setTimezone] = useState(state.profile.timezone);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, email, role, workspace, bio, timezone });
  };

  const todayPreview = format(new Date(), state.settings.dateFormat);

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      <div>
        <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
          Settings
        </h2>
        <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
          Customize your profile, Midnight Blue appearance, defaults, and privacy controls.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
        {/* Left Settings Nav */}
        <Card className="p-2 space-y-1">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--primary-light)] text-[#2563EB] dark:text-[#60A5FA]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </Card>

        {/* Right Panel */}
        <div className="md:col-span-3 space-y-4">
          {tab === 'profile' && (
            <Card className="p-6">
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="flex items-center gap-4 border-b border-[var(--border-color)] pb-5">
                  <Avatar initials={state.profile.initials} size="xl" />
                  <div>
                    <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                      {state.profile.name}
                    </h3>
                    <p className="text-[13px] text-[var(--text-secondary)]">
                      {state.profile.role} · {state.profile.plan}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                      Full Name
                    </label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                      Role
                    </label>
                    <Input value={role} onChange={(e) => setRole(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                      Workspace Name
                    </label>
                    <Input value={workspace} onChange={(e) => setWorkspace(e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                    Bio
                  </label>
                  <Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-color)]">
                  <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                    <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                    <span>
                      {session?.provider === 'google'
                        ? 'Signed in with verified Google account'
                        : 'Signed in with local PBKDF2-hashed account'}
                      {session?.expiresAt
                        ? ` · expires ${format(new Date(session.expiresAt), 'MMM d, h:mm a')}`
                        : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={requestLogout}
                      className="text-[#EF4444] hover:text-[#EF4444] hover:bg-[var(--danger-bg)] border-[#EF4444]/30"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </Button>
                    <Button type="submit">Save Profile</Button>
                  </div>
                </div>
              </form>
            </Card>
          )}

          {tab === 'account' && (
            <Card className="p-6 space-y-5">
              <div>
                <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                  Account & Task Defaults
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  Set defaults applied automatically when creating new tasks or displaying dates.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                    Default Task Priority
                  </label>
                  <Select
                    value={state.settings.defaultPriority}
                    onChange={(e) => {
                      updateSettings({ defaultPriority: e.target.value as TaskPriority });
                      showToast('Default task priority updated', 'success');
                    }}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </Select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                    Date Format
                  </label>
                  <Select
                    value={state.settings.dateFormat}
                    onChange={(e) => {
                      updateSettings({ dateFormat: e.target.value as DateFormatOption });
                      showToast('Date format updated', 'success');
                    }}
                  >
                    <option value="MMM d, yyyy">MMM d, yyyy (Dec 27, 2026)</option>
                    <option value="dd/MM/yyyy">DD/MM/YYYY (27/12/2026)</option>
                    <option value="MM/dd/yyyy">MM/DD/YYYY (12/27/2026)</option>
                    <option value="yyyy-MM-dd">YYYY-MM-DD (2026-12-27)</option>
                  </Select>
                  <p className="mt-1.5 text-[11.5px] text-[var(--text-muted)]">
                    Live preview: <span className="font-semibold text-[var(--text-primary)]">{todayPreview}</span>
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                    Timezone
                  </label>
                  <Select
                    value={timezone}
                    onChange={(e) => {
                      setTimezone(e.target.value);
                      updateProfile({ timezone: e.target.value });
                    }}
                  >
                    <option value="Asia/Kolkata (GMT+5:30)">Asia/Kolkata (GMT+5:30)</option>
                    <option value="America/New_York (EST)">America/New_York (EST)</option>
                    <option value="America/Los_Angeles (PST)">America/Los_Angeles (PST)</option>
                    <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                    <option value="Europe/Berlin (CET)">Europe/Berlin (CET)</option>
                    <option value="UTC">UTC</option>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4">
                <div>
                  <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    Start week on Monday
                  </p>
                  <p className="text-[12px] text-[var(--text-muted)]">
                    Applies to Calendar monthly and weekly layouts.
                  </p>
                </div>
                <Switch
                  checked={state.settings.weekStartsOnMonday}
                  onChange={(checked) => updateSettings({ weekStartsOnMonday: checked })}
                  ariaLabel="Start week on Monday"
                />
              </div>
            </Card>
          )}

          {tab === 'appearance' && (
            <Card className="p-6 space-y-6">
              <div>
                <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                  Theme & Appearance
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  Switch between clean Light mode and deep navy Midnight Blue Dark mode.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: 'light' as const,
                    title: 'Light Mode',
                    desc: 'Crisp slate surfaces (#F8FAFC) with crisp cobalt blue accents.',
                    icon: Sun,
                    previewBg: '#F8FAFC',
                    previewCard: '#FFFFFF',
                    previewLine: '#E2E8F0',
                  },
                  {
                    id: 'dark' as const,
                    title: 'Midnight Blue Dark',
                    desc: 'Deep navy background (#0B1120) built for low-eye-strain focus.',
                    icon: Moon,
                    previewBg: '#0B1120',
                    previewCard: '#172033',
                    previewLine: '#293548',
                  },
                ].map((opt) => {
                  const active = state.settings.theme === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => updateSettings({ theme: opt.id })}
                      className={`relative flex flex-col rounded-[12px] border p-4 text-left transition-all ${
                        active
                          ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                          : 'border-[var(--border-color)] hover:border-[var(--text-muted)]'
                      }`}
                    >
                      {active && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      {/* Mini theme preview */}
                      <div
                        className="mb-3 h-20 w-full rounded-[8px] border p-2.5 flex gap-2"
                        style={{ backgroundColor: opt.previewBg, borderColor: opt.previewLine }}
                      >
                        <div
                          className="w-8 rounded-[4px]"
                          style={{ backgroundColor: opt.previewCard, border: `1px solid ${opt.previewLine}` }}
                        />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-2.5 w-14 rounded-full bg-[#2563EB]" />
                          <div
                            className="h-8 rounded-[4px]"
                            style={{ backgroundColor: opt.previewCard, border: `1px solid ${opt.previewLine}` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-[#2563EB]" />
                        <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                          {opt.title}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] text-[var(--text-secondary)]">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4">
                <div>
                  <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    Compact Task Density
                  </p>
                  <p className="text-[12px] text-[var(--text-muted)]">
                    Tighten vertical padding in task lists for higher information density.
                  </p>
                </div>
                <Switch
                  checked={state.settings.compactDensity}
                  onChange={(checked) => updateSettings({ compactDensity: checked })}
                  ariaLabel="Compact Task Density"
                />
              </div>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card className="p-6 space-y-4">
              <div className="border-b border-[var(--border-color)] pb-4">
                <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                  Notification Preferences
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  Control when and how Taskly alerts you about deadlines and updates.
                </p>
              </div>
              {[
                {
                  key: 'dueReminders' as const,
                  title: 'Due Date Reminders',
                  desc: 'Receive timely nudges before scheduled task deadlines arrive.',
                },
                {
                  key: 'dailyDigest' as const,
                  title: 'Morning Daily Digest',
                  desc: 'Summary of Today’s priorities and carried-over tasks.',
                },
                {
                  key: 'projectUpdates' as const,
                  title: 'Project Milestone Alerts',
                  desc: 'Notifications when projects hit major progress milestones.',
                },
                {
                  key: 'overdueEscalation' as const,
                  title: 'Overdue Task Highlighting',
                  desc: 'Keep overdue items surfaced in Dashboard and Today banners.',
                },
                {
                  key: 'browserAlerts' as const,
                  title: 'Desktop Browser Notifications',
                  desc: 'Allow subtle native notifications while Taskly is open.',
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-2"
                >
                  <div>
                    <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)]">{item.desc}</p>
                  </div>
                  <Switch
                    checked={state.settings.notifications[item.key]}
                    onChange={(checked) => updateNotificationPrefs({ [item.key]: checked })}
                    ariaLabel={item.title}
                  />
                </div>
              ))}
            </Card>
          )}

          {tab === 'privacy' && (
            <Card className="p-6 space-y-5">
              <div className="border-b border-[var(--border-color)] pb-4">
                <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                  Privacy & Workspace Data
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  All tasks and projects are stored securely in your browser&apos;s local storage.
                </p>
              </div>

              {[
                {
                  key: 'twoFactorEnabled' as const,
                  title: 'Two-Factor Authentication (2FA)',
                  desc: 'Protect your workspace account with an extra verification step.',
                },
                {
                  key: 'shareActivity' as const,
                  title: 'Activity Feed Visibility',
                  desc: 'Show task completion updates inside Recent Activity logs.',
                },
                {
                  key: 'analyticsTelemetry' as const,
                  title: 'Anonymous Usage Diagnostics',
                  desc: 'Help improve Taskly performance without sharing task content.',
                },
                {
                  key: 'publicProfile' as const,
                  title: 'Public Workspace Profile',
                  desc: 'Allow collaborators to discover your role via direct link.',
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-1.5"
                >
                  <div>
                    <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)]">{item.desc}</p>
                  </div>
                  <Switch
                    checked={state.settings.privacy[item.key]}
                    onChange={(checked) => updatePrivacyPrefs({ [item.key]: checked })}
                    ariaLabel={item.title}
                  />
                </div>
              ))}

              <div className="border-t border-[var(--border-color)] pt-5 flex flex-wrap items-center gap-3">
                <Button variant="outline" onClick={exportDataJson}>
                  <Download className="h-4 w-4" />
                  Export Workspace JSON
                </Button>
                <Button
                  variant="outline"
                  onClick={resetDemoData}
                  className="text-[#EF4444] hover:text-[#EF4444] hover:bg-[var(--danger-bg)] border-[#EF4444]/30"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo Data
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

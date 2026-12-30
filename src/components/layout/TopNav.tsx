import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  Menu,
  ChevronRight,
  CheckCheck,
  Folder,
  CheckSquare,
  Settings,
  LogOut,
  User,
  X,
} from 'lucide-react';
import type { PageId } from '../../types';
import { useTaskly } from '../../context/TasklyContext';
import { Avatar, Button, PriorityBadge } from '../ui';
import { formatRelativeTime } from '../../utils/date';

const PAGE_META: Record<PageId, { title: string; breadcrumb: string }> = {
  dashboard: { title: 'Dashboard', breadcrumb: 'Overview' },
  tasks: { title: 'My Tasks', breadcrumb: 'Workspace' },
  inbox: { title: 'Inbox', breadcrumb: 'Capture & Triage' },
  today: { title: 'Today', breadcrumb: 'Daily Focus' },
  upcoming: { title: 'Upcoming', breadcrumb: 'Schedule & Timeline' },
  calendar: { title: 'Calendar', breadcrumb: 'Planning' },
  projects: { title: 'Projects', breadcrumb: 'Initiatives' },
  analytics: { title: 'Analytics', breadcrumb: 'Insights' },
  settings: { title: 'Settings', breadcrumb: 'Preferences' },
};

interface TopNavProps {
  onOpenMobileMenu: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onOpenMobileMenu }) => {
  const {
    state,
    activePage,
    setActivePage,
    openCreateTaskModal,
    openEditTaskModal,
    toggleTheme,
    searchQuery,
    setSearchQuery,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    setSelectedProjectFilter,
    requestLogout,
    session,
  } = useTaskly();

  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const meta = PAGE_META[activePage];

  // Close popovers on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Keyboard shortcuts: Ctrl+K focuses search, Shift+N opens Quick Add
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setUserOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { tasks: [], projects: [] };
    return {
      tasks: state.tasks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
            t.category.toLowerCase().includes(q)
        )
        .slice(0, 6),
      projects: state.projects
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [searchQuery, state.tasks, state.projects]);

  const hasQuery = searchQuery.trim().length > 0;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/95 backdrop-blur-sm px-4 sm:px-6">
      {/* Left: Mobile toggle + Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="md:hidden rounded-[9px] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)] leading-none">
            <span>Taskly</span>
            <ChevronRight className="h-3 w-3" />
            <span>{meta.breadcrumb}</span>
          </div>
          <h1 className="truncate text-[17px] sm:text-[18px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight mt-0.5">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Center / Right: Search + Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden sm:block">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              ref={searchInputRef}
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search tasks, projects..."
              className="h-9 w-[210px] lg:w-[270px] rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-elevated)]/65 pl-9 pr-14 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all focus:w-[250px] lg:focus:w-[320px] focus:border-[#2563EB] focus:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
            {hasQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
                Ctrl K
              </kbd>
            )}
          </div>

          {searchOpen && hasQuery && (
            <div className="absolute right-0 mt-2 w-[340px] rounded-[12px] border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)] overflow-hidden animate-slide-up z-40">
              {searchResults.tasks.length === 0 && searchResults.projects.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">No results found</p>
                  <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                    Try searching a different keyword or tag.
                  </p>
                </div>
              ) : (
                <div className="max-h-[360px] overflow-y-auto p-2 space-y-2">
                  {searchResults.tasks.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Tasks
                      </p>
                      {searchResults.tasks.map((task) => (
                        <button
                          key={task.id}
                          onClick={() => {
                            openEditTaskModal(task);
                            setSearchOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left hover:bg-[var(--bg-elevated)] transition-colors"
                        >
                          <CheckSquare className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                          <span className="flex-1 truncate text-[13px] font-medium text-[var(--text-primary)]">
                            {task.title}
                          </span>
                          <PriorityBadge priority={task.priority} compact />
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.projects.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Projects
                      </p>
                      {searchResults.projects.map((proj) => (
                        <button
                          key={proj.id}
                          onClick={() => {
                            setSelectedProjectFilter(proj.id);
                            setActivePage('tasks');
                            setSearchOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left hover:bg-[var(--bg-elevated)] transition-colors"
                        >
                          <Folder className="h-4 w-4 shrink-0" style={{ color: proj.color }} />
                          <span className="flex-1 truncate text-[13px] font-medium text-[var(--text-primary)]">
                            {proj.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Add Task Button */}
        <Button
          size="sm"
          onClick={() => openCreateTaskModal()}
          className="h-9 px-3 sm:px-3.5"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Quick Add</span>
        </Button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setUserOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Bell className="h-[17px] w-[17px]" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-[var(--bg-card)]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[320px] sm:w-[350px] rounded-[12px] border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)] animate-slide-up z-40 overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                    Notifications
                  </h3>
                  {unreadNotificationsCount > 0 && (
                    <span className="rounded-full bg-[var(--primary-light)] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                      {unreadNotificationsCount} new
                    </span>
                  )}
                </div>
                {unreadNotificationsCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all
                  </button>
                )}
              </div>
              <div className="max-h-[320px] overflow-y-auto divide-y divide-[var(--border-color)]">
                {state.notifications.map((n) => {
                  const dotColors = {
                    danger: '#EF4444',
                    warning: '#F59E0B',
                    info: '#3B82F6',
                    success: '#16A34A',
                  };
                  return (
                    <button
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.targetPage) setActivePage(n.targetPage);
                        setNotifOpen(false);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-elevated)] ${
                        n.read ? 'opacity-70' : 'bg-[var(--primary-light)]/20'
                      }`}
                    >
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotColors[n.type] }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-[var(--text-primary)]">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                          {n.description}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                          {formatRelativeTime(n.timestamp)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Light / Dark Theme Switcher */}
        <button
          onClick={toggleTheme}
          title={
            state.settings.theme === 'dark'
              ? 'Switch to Light Mode'
              : 'Switch to Dark Mode'
          }
          aria-label="Toggle theme"
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
        >
          {state.settings.theme === 'dark' ? (
            <Sun className="h-[17px] w-[17px] text-[#60A5FA]" />
          ) : (
            <Moon className="h-[17px] w-[17px]" />
          )}
        </button>

        {/* User Avatar Dropdown */}
        <div ref={userRef} className="relative">
          <button
            onClick={() => {
              setUserOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="Account menu"
            className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50"
          >
            <Avatar initials={state.profile.initials} size="md" />
          </button>

          {userOpen && (
            <div className="absolute right-0 mt-2 w-[230px] rounded-[12px] border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)] animate-slide-up z-40 overflow-hidden p-1.5">
              <div className="border-b border-[var(--border-color)] px-3 py-2.5 mb-1">
                <p className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                  {state.profile.name}
                </p>
                <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                  {state.profile.email}
                </p>
                {session && (
                  <p className="mt-1 inline-flex items-center rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[10px] font-semibold text-[#16A34A]">
                    {session.provider === 'google' ? 'Google Verified' : 'Local Verified Session'}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setActivePage('settings');
                  setUserOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
              >
                <User className="h-4 w-4" />
                Profile & Account
              </button>
              <button
                onClick={() => {
                  setActivePage('settings');
                  setUserOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Settings className="h-4 w-4" />
                Preferences
              </button>
              <button
                onClick={() => {
                  toggleTheme();
                  setUserOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
              >
                {state.settings.theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                {state.settings.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <div className="my-1 border-t border-[var(--border-color)]" />
              <button
                onClick={() => {
                  setUserOpen(false);
                  requestLogout();
                }}
                className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-[13px] text-[#EF4444] hover:bg-[var(--danger-bg)] transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

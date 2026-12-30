import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Inbox,
  Sun,
  CalendarClock,
  CalendarDays,
  FolderKanban,
  BarChart3,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import type { PageId } from '../../types';
import { useTaskly } from '../../context/TasklyContext';
import { BrandLogo } from '../BrandLogo';
import { Avatar } from '../ui';
import { isTaskDueToday } from '../../utils/date';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    state,
    activePage,
    setActivePage,
    setSelectedProjectFilter,
    setTasksStatusFilterPreset,
    requestLogout,
  } = useTaskly();

  const inboxCount = state.tasks.filter(
    (t) => t.projectId === null && t.status !== 'completed'
  ).length;
  const todayCount = state.tasks.filter(
    (t) => isTaskDueToday(t) && t.status !== 'completed'
  ).length;

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (page !== 'tasks') {
      setSelectedProjectFilter(null);
      setTasksStatusFilterPreset(null);
    }
    onCloseMobile();
  };

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const isNarrow = !isMobileDrawer && collapsed;
    return (
      <div className="flex h-full flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border-color)]">
        {/* Brand header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[var(--border-color)] ${
            isNarrow ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center focus:outline-none"
            aria-label="Go to Taskly Dashboard"
          >
            <BrandLogo compact={isNarrow} showTagline={!isNarrow} />
          </button>

          {isMobileDrawer ? (
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-[8px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isNarrow && (
              <button
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="hidden lg:inline-flex rounded-[8px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {!isNarrow && (
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Workspace
            </p>
          )}
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const badgeCount =
              item.id === 'inbox' ? inboxCount : item.id === 'today' ? todayCount : 0;

            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                title={isNarrow ? item.label : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-[13.5px] font-medium transition-all duration-150 ${
                  isNarrow ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-[var(--primary-light)] text-[#2563EB] dark:text-[#60A5FA]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#2563EB]" />
                )}
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#2563EB] dark:text-[#60A5FA]'
                      : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                  }`}
                />
                {!isNarrow && <span className="flex-1 text-left truncate">{item.label}</span>}
                {!isNarrow && badgeCount > 0 && (
                  <span
                    className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
                {isNarrow && badgeCount > 0 && (
                  <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-[#2563EB]" />
                )}
              </button>
            );
          })}

          {isNarrow && (
            <div className="pt-3 flex justify-center">
              <button
                onClick={onToggleCollapse}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="rounded-[8px] p-2 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Quick Project Shortcuts when expanded */}
          {!isNarrow && state.projects.length > 0 && (
            <div className="pt-5">
              <div className="flex items-center justify-between px-2.5 pb-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Projects
                </p>
                <button
                  onClick={() => handleNavigate('projects')}
                  className="text-[11px] font-medium text-[#2563EB] hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="space-y-0.5">
                {state.projects.slice(0, 4).map((proj) => {
                  const activeCount = state.tasks.filter(
                    (t) => t.projectId === proj.id && t.status !== 'completed'
                  ).length;
                  return (
                    <button
                      key={proj.id}
                      onClick={() => {
                        setSelectedProjectFilter(proj.id);
                        setTasksStatusFilterPreset('all');
                        setActivePage('tasks');
                        onCloseMobile();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: proj.color }}
                      />
                      <span className="flex-1 truncate text-left">{proj.name}</span>
                      <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                        {activeCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        {/* Bottom user profile & logout */}
        <div className="shrink-0 border-t border-[var(--border-color)] p-3">
          {isNarrow ? (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => handleNavigate('settings')}
                title={`${state.profile.name} (${state.profile.plan})`}
                className="rounded-full"
              >
                <Avatar initials={state.profile.initials} size="sm" />
              </button>
              <button
                onClick={() => {
                  onCloseMobile();
                  requestLogout();
                }}
                title="Logout"
                aria-label="Logout"
                className="rounded-[8px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[#EF4444] transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                onClick={() => handleNavigate('settings')}
                className="flex w-full items-center gap-2.5 rounded-[10px] p-2 hover:bg-[var(--bg-elevated)] transition-colors text-left"
              >
                <Avatar initials={state.profile.initials} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                    {state.profile.name}
                  </p>
                  <p className="truncate text-[11.5px] text-[var(--text-muted)]">
                    {state.profile.email}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--primary-light)] px-2 py-0.5 text-[10.5px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                  Pro
                </span>
              </button>
              <div className="flex items-center justify-between px-2 pt-0.5">
                <span className="text-[11px] text-[var(--text-muted)] truncate">
                  {state.profile.workspace}
                </span>
                <button
                  onClick={() => {
                    onCloseMobile();
                    requestLogout();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--danger-bg)] hover:text-[#EF4444] transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-200 ease-out h-screen sticky top-0 z-30 ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1120]/50 backdrop-blur-[1px] animate-fade-in"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[268px] max-w-[82vw] h-full shadow-[var(--shadow-lg)] animate-slide-in-left">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};

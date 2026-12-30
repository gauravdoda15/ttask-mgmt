import React, { useState, useMemo, useEffect } from 'react';
import {
  List,
  Kanban,
  CalendarDays,
  Plus,
  ArrowUpDown,
  X,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  format,
  addMonths,
  subMonths,
} from 'date-fns';
import { useTaskly } from '../context/TasklyContext';
import type { TaskFilterOption, TaskSortOption, TaskViewMode } from '../types';
import { Button, Select, EmptyState, Card, PRIORITY_CONFIG } from '../components/ui';
import { TaskRowCard } from '../components/tasks/TaskCard';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { isTaskOverdue } from '../utils/date';

const FILTERS: Array<{ id: TaskFilterOption; label: string }> = [
  { id: 'all', label: 'All Tasks' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
];

export const MyTasksPage: React.FC = () => {
  const {
    state,
    selectedProjectFilter,
    setSelectedProjectFilter,
    tasksStatusFilterPreset,
    setTasksStatusFilterPreset,
    openCreateTaskModal,
    openEditTaskModal,
    getProjectById,
  } = useTaskly();

  const [viewMode, setViewMode] = useState<TaskViewMode>('list');
  const [filter, setFilter] = useState<TaskFilterOption>(tasksStatusFilterPreset ?? 'all');
  const [sortBy, setSortBy] = useState<TaskSortOption>('due_date');
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  useEffect(() => {
    if (tasksStatusFilterPreset) {
      setFilter(tasksStatusFilterPreset);
      setTasksStatusFilterPreset(null);
    }
  }, [tasksStatusFilterPreset, setTasksStatusFilterPreset]);

  const filteredTasks = useMemo(() => {
    const list = state.tasks.filter((task) => {
      if (selectedProjectFilter && task.projectId !== selectedProjectFilter) {
        return false;
      }
      if (filter === 'pending') return task.status === 'todo' || task.status === 'review';
      if (filter === 'in_progress') return task.status === 'in_progress';
      if (filter === 'completed') return task.status === 'completed';
      if (filter === 'overdue') return isTaskOverdue(task);
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
      if (sortBy === 'created_at') return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'priority') {
        return PRIORITY_CONFIG[b.priority].rank - PRIORITY_CONFIG[a.priority].rank;
      }
      // due_date default (unscheduled at end)
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
    return sorted;
  }, [state.tasks, filter, sortBy, selectedProjectFilter]);

  const activeProject = getProjectById(selectedProjectFilter);

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(calendarMonth), {
      weekStartsOn: state.settings.weekStartsOnMonday ? 1 : 0,
    });
    const end = endOfWeek(endOfMonth(calendarMonth), {
      weekStartsOn: state.settings.weekStartsOnMonday ? 1 : 0,
    });
    return eachDayOfInterval({ start, end });
  }, [calendarMonth, state.settings.weekStartsOnMonday]);

  const weekHeaders = state.settings.weekStartsOnMonday
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
              My Tasks
            </h2>
            <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--text-secondary)] tabular-nums">
              {filteredTasks.length}
            </span>
            {activeProject && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeProject.color }}
                />
                {activeProject.name}
                <button
                  onClick={() => setSelectedProjectFilter(null)}
                  className="ml-0.5 hover:opacity-75"
                  aria-label="Clear project filter"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Organize, filter, and drag tasks across List, Kanban Board, and Calendar views.
          </p>
        </div>

        {/* View switcher + Add button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] p-1">
            {[
              { id: 'list' as const, label: 'List', icon: List },
              { id: 'kanban' as const, label: 'Board', icon: Kanban },
              { id: 'calendar' as const, label: 'Calendar', icon: CalendarDays },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => setViewMode(mode.id)}
                  className={`inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {mode.label}
                </button>
              );
            })}
          </div>
          <Button
            size="sm"
            onClick={() => openCreateTaskModal({ projectId: selectedProjectFilter ?? undefined })}
            className="h-9.5"
          >
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Filters & Sort Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'bg-[#172554] text-white dark:bg-[#2563EB]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Select
            aria-label="Filter by project"
            value={selectedProjectFilter ?? ''}
            onChange={(e) => setSelectedProjectFilter(e.target.value || null)}
            className="h-8.5 text-[12.5px] w-auto min-w-[140px]"
          >
            <option value="">All Projects</option>
            {state.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <Select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
              className="h-8.5 pl-8 text-[12.5px] w-auto min-w-[155px]"
            >
              <option value="due_date">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="created_at">Sort: Recently Created</option>
              <option value="alphabetical">Sort: Alphabetical</option>
            </Select>
          </div>
        </div>
      </div>

      {/* View Content */}
      {viewMode === 'list' && (
        <div className="space-y-2.5">
          {filteredTasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-5 w-5" />}
              title="No matching tasks"
              description="Adjust your active filters or create a new task to get started."
              actionLabel="Add Task"
              onAction={() => openCreateTaskModal()}
            />
          ) : (
            filteredTasks.map((task) => <TaskRowCard key={task.id} task={task} />)
          )}
        </div>
      )}

      {viewMode === 'kanban' && <KanbanBoard tasks={filteredTasks} />}

      {viewMode === 'calendar' && (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
              {format(calendarMonth, 'MMMM yyyy')}
            </h3>
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" onClick={() => setCalendarMonth(new Date())}>
                Today
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCalendarMonth((m) => subMonths(m, 1))}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCalendarMonth((m) => addMonths(m, 1))}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-[var(--border-color)] bg-[var(--bg-elevated)]/50">
            {weekHeaders.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {monthDays.map((day) => {
              const iso = format(day, 'yyyy-MM-dd');
              const dayTasks = filteredTasks.filter((t) => t.dueDate === iso);
              const inMonth = isSameMonth(day, calendarMonth);
              const today = isToday(day);
              return (
                <div
                  key={iso}
                  onClick={() => openCreateTaskModal({ dueDate: iso })}
                  className={`min-h-[96px] border-b border-r border-[var(--border-color)] p-1.5 sm:p-2 transition-colors hover:bg-[var(--bg-elevated)]/50 cursor-pointer ${
                    inMonth ? '' : 'opacity-45 bg-[var(--bg-elevated)]/20'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium tabular-nums ${
                        today
                          ? 'bg-[#2563EB] text-white font-semibold'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {format(day, 'd')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditTaskModal(task);
                        }}
                        className="flex items-center gap-1 rounded-[5px] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] truncate hover:bg-[var(--primary-light)]"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: PRIORITY_CONFIG[task.priority].dot }}
                        />
                        <span className="truncate">{task.title}</span>
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <p className="px-1 text-[10.5px] font-medium text-[var(--text-muted)]">
                        +{dayTasks.length - 2} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import {
  Inbox,
  Plus,
  Calendar,
  Trash2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useTaskly } from '../context/TasklyContext';
import type { TaskPriority } from '../types';
import {
  Card,
  Button,
  Input,
  Select,
  PriorityBadge,
  TaskCheckbox,
  EmptyState,
} from '../components/ui';
import { formatRelativeTime, offsetISO, todayISO } from '../utils/date';

export const InboxPage: React.FC = () => {
  const {
    state,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    openEditTaskModal,
    showToast,
  } = useTaskly();

  const [tab, setTab] = useState<'all' | 'new' | 'unassigned'>('all');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>(state.settings.defaultPriority);

  const inboxTasks = useMemo(() => {
    const base = state.tasks.filter((t) => t.projectId === null && t.status !== 'completed');
    if (tab === 'new') return base.filter((t) => t.isInboxNew);
    if (tab === 'unassigned') return base.filter((t) => !t.dueDate);
    return base;
  }, [state.tasks, tab]);

  const counts = useMemo(() => {
    const base = state.tasks.filter((t) => t.projectId === null && t.status !== 'completed');
    return {
      all: base.length,
      new: base.filter((t) => t.isInboxNew).length,
      unassigned: base.filter((t) => !t.dueDate).length,
    };
  }, [state.tasks]);

  const handleQuickCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask({
      title: quickTitle.trim(),
      description: '',
      dueDate: '',
      priority: quickPriority,
      status: 'todo',
      projectId: null,
      category: 'Personal',
      tags: [],
      subtasks: [],
      isInboxNew: true,
    });
    setQuickTitle('');
  };

  return (
    <div className="space-y-5 max-w-4xl animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
            Inbox
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Quickly capture thoughts and triage unassigned tasks into projects and schedules.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] p-1 self-start">
          {[
            { id: 'all' as const, label: 'All Inbox', count: counts.all },
            { id: 'new' as const, label: 'New', count: counts.new },
            { id: 'unassigned' as const, label: 'Unscheduled', count: counts.unassigned },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                tab === t.id
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
              <span
                className={`rounded-full px-1.5 text-[11px] tabular-nums ${
                  tab === t.id ? 'bg-white/20 text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Capture Bar */}
      <Card className="p-3.5">
        <form onSubmit={handleQuickCapture} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Sparkles className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#2563EB]" />
            <Input
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Capture a new task to your Inbox and press Enter..."
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Select
              aria-label="Task priority"
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
              className="w-[120px]"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
            <Button type="submit" disabled={!quickTitle.trim()}>
              <Plus className="h-4 w-4" />
              Capture
            </Button>
          </div>
        </form>
      </Card>

      {/* Inbox List with Inline Triage */}
      {inboxTasks.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-5 w-5" />}
          title="Inbox Zero achieved"
          description="All incoming tasks have been organized into projects or completed."
        />
      ) : (
        <div className="space-y-2.5">
          {inboxTasks.map((task) => (
            <Card
              key={task.id}
              className="p-4 transition-all duration-150 hover:border-[#2563EB]/40"
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div
                  className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer"
                  onClick={() => openEditTaskModal(task)}
                >
                  <div className="mt-0.5">
                    <TaskCheckbox
                      checked={task.status === 'completed'}
                      priority={task.priority}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskComplete(task.id);
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-[14px] font-medium text-[var(--text-primary)]">
                        {task.title}
                      </h4>
                      {task.isInboxNew && (
                        <span className="rounded-full bg-[var(--primary-light)] px-2 py-0.5 text-[10.5px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                          New
                        </span>
                      )}
                      <PriorityBadge priority={task.priority} compact />
                    </div>
                    {task.description && (
                      <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)] line-clamp-1">
                        {task.description}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11.5px] text-[var(--text-muted)]">
                      Captured {formatRelativeTime(task.createdAt)} · {task.category}
                    </p>
                  </div>
                </div>

                {/* Quick Triage Controls */}
                <div className="flex flex-wrap items-center gap-2 pl-7 lg:pl-0 shrink-0">
                  <Select
                    aria-label="Assign to project"
                    value=""
                    onChange={(e) => {
                      const pid = e.target.value;
                      if (!pid) return;
                      updateTask(
                        task.id,
                        { projectId: pid, isInboxNew: false },
                        `Organized "${task.title}" into a project`
                      );
                      showToast('Task assigned to project', 'success');
                    }}
                    className="h-8 text-[12px] w-[155px]"
                  >
                    <option value="">Assign project...</option>
                    {state.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </Select>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      updateTask(task.id, { dueDate: todayISO(), isInboxNew: false });
                      showToast('Scheduled for Today', 'info');
                    }}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Today
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      updateTask(task.id, { dueDate: offsetISO(1), isInboxNew: false });
                      showToast('Scheduled for Tomorrow', 'info');
                    }}
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    Tmrw
                  </Button>

                  <button
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete inbox task"
                    className="rounded-[8px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[#EF4444] transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

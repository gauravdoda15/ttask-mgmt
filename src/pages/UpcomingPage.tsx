import React, { useState, useMemo } from 'react';
import { CalendarClock, AlertTriangle, Plus, RotateCcw } from 'lucide-react';
import { useTaskly } from '../context/TasklyContext';
import { Button, EmptyState } from '../components/ui';
import { TaskRowCard } from '../components/tasks/TaskCard';
import {
  isTaskOverdue,
  isTaskInNextDays,
  getDayLabel,
  todayISO,
} from '../utils/date';
import type { Task } from '../types';

type HorizonTab = 'all' | 'overdue' | '7days' | '30days';

export const UpcomingPage: React.FC = () => {
  const { state, openCreateTaskModal, updateTask, showToast } = useTaskly();
  const [horizon, setHorizon] = useState<HorizonTab>('all');

  const overdueTasks = useMemo(
    () =>
      state.tasks
        .filter((t) => isTaskOverdue(t))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [state.tasks]
  );

  const next7Tasks = useMemo(
    () => state.tasks.filter((t) => t.status !== 'completed' && isTaskInNextDays(t, 7)),
    [state.tasks]
  );

  const next30Tasks = useMemo(
    () => state.tasks.filter((t) => t.status !== 'completed' && isTaskInNextDays(t, 30)),
    [state.tasks]
  );

  const groupedByDate = useMemo(() => {
    const source =
      horizon === '7days'
        ? next7Tasks
        : horizon === '30days'
        ? next30Tasks
        : horizon === 'overdue'
        ? []
        : next30Tasks;

    const map = new Map<string, Task[]>();
    source
      .slice()
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .forEach((task) => {
        const list = map.get(task.dueDate) ?? [];
        list.push(task);
        map.set(task.dueDate, list);
      });
    return Array.from(map.entries());
  }, [horizon, next7Tasks, next30Tasks]);

  const showOverdue = horizon === 'all' || horizon === 'overdue';

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
            Upcoming Timeline
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Plan ahead with tasks grouped chronologically by deadline.
          </p>
        </div>
        <Button onClick={() => openCreateTaskModal({ dueDate: todayISO() })}>
          <Plus className="h-4 w-4" />
          Schedule Task
        </Button>
      </div>

      {/* Horizon Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all' as const, label: 'All Upcoming', count: overdueTasks.length + next30Tasks.length },
          { id: 'overdue' as const, label: 'Overdue', count: overdueTasks.length, danger: true },
          { id: '7days' as const, label: 'Next 7 Days', count: next7Tasks.length },
          { id: '30days' as const, label: 'Next 30 Days', count: next30Tasks.length },
        ].map((tab) => {
          const active = horizon === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setHorizon(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                active
                  ? tab.danger
                    ? 'bg-[#EF4444] text-white'
                    : 'bg-[#2563EB] text-white'
                  : 'border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none ${
                  active
                    ? 'bg-white/25 text-white'
                    : tab.danger && tab.count > 0
                    ? 'bg-[var(--danger-bg)] text-[#EF4444]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Overdue Section */}
      {showOverdue && overdueTasks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-[#EF4444]/30 pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
              <h3 className="text-[14.5px] font-semibold text-[#EF4444]">
                Overdue ({overdueTasks.length})
              </h3>
            </div>
            <button
              onClick={() => {
                overdueTasks.forEach((t) => updateTask(t.id, { dueDate: todayISO() }));
                showToast('Rescheduled overdue tasks to Today', 'success');
              }}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#2563EB] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reschedule all to Today
            </button>
          </div>
          <div className="space-y-2.5">
            {overdueTasks.map((task) => (
              <TaskRowCard key={task.id} task={task} />
            ))}
          </div>
        </section>
      )}

      {/* Chronological Date Groups */}
      {horizon === 'overdue' && overdueTasks.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-5 w-5" />}
          title="No overdue tasks"
          description="Great job staying ahead of your deadlines."
        />
      ) : groupedByDate.length === 0 && horizon !== 'overdue' ? (
        <EmptyState
          icon={<CalendarClock className="h-5 w-5" />}
          title="Nothing scheduled in this window"
          description="Add a task with a due date to populate your planning timeline."
          actionLabel="Schedule Task"
          onAction={() => openCreateTaskModal({ dueDate: todayISO() })}
        />
      ) : (
        <div className="space-y-6">
          {groupedByDate.map(([dateStr, items]) => (
            <section key={dateStr} className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                  <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                    {getDayLabel(dateStr, state.settings.dateFormat)}
                  </h3>
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                    {items.length}
                  </span>
                </div>
                <button
                  onClick={() => openCreateTaskModal({ dueDate: dateStr })}
                  className="inline-flex items-center gap-1 rounded-[7px] px-2 py-1 text-[12px] font-medium text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[#2563EB] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
              <div className="space-y-2.5">
                {items.map((task) => (
                  <TaskRowCard key={task.id} task={task} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

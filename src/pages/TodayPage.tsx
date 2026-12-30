import React, { useMemo } from 'react';
import { format } from 'date-fns';
import { Sun, Plus, CheckCircle2, Flame, Clock, AlertCircle } from 'lucide-react';
import { useTaskly } from '../context/TasklyContext';
import { Card, Button, ProgressBar, EmptyState } from '../components/ui';
import { TaskRowCard } from '../components/tasks/TaskCard';
import { isTaskDueToday, isTaskOverdue, todayISO } from '../utils/date';

export const TodayPage: React.FC = () => {
  const { state, openCreateTaskModal, updateTask, showToast } = useTaskly();

  const { pending, highPriority, regular, completed, overdue } = useMemo(() => {
    const todays = state.tasks.filter((t) => isTaskDueToday(t));
    const pendingList = todays.filter((t) => t.status !== 'completed');
    const high = pendingList.filter(
      (t) => t.priority === 'urgent' || t.priority === 'high'
    );
    const reg = pendingList.filter(
      (t) => t.priority !== 'urgent' && t.priority !== 'high'
    );
    const comp = todays.filter((t) => t.status === 'completed');
    const ov = state.tasks.filter((t) => isTaskOverdue(t));
    return {
      pending: pendingList,
      highPriority: high,
      regular: reg,
      completed: comp,
      overdue: ov,
    };
  }, [state.tasks]);

  const totalToday = pending.length + completed.length;
  const pct = totalToday > 0 ? Math.round((completed.length / totalToday) * 100) : 0;

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#2563EB] dark:text-[#60A5FA]">
            <Sun className="h-4 w-4" />
            <span>{format(new Date(), 'EEEE, MMMM d, yyyy')}</span>
          </div>
          <h2 className="mt-1 text-[22px] font-semibold tracking-tight text-[var(--text-primary)]">
            Today&apos;s Focus
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Stay anchored on the tasks that move today forward.
          </p>
        </div>
        <Button onClick={() => openCreateTaskModal({ dueDate: todayISO() })}>
          <Plus className="h-4 w-4" />
          Add for Today
        </Button>
      </div>

      {/* Daily Progress Overview Card */}
      <Card className="p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">
              Daily Completion Indicator
            </p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                {pct}%
              </span>
              <span className="text-[13px] text-[var(--text-muted)]">
                {completed.length} of {totalToday} tasks completed today
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[10px] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-center">
              <p className="text-[11px] font-medium text-[var(--text-muted)] flex items-center justify-center gap-1">
                <Clock className="h-3 w-3" /> Pending
              </p>
              <p className="mt-1 text-[17px] font-semibold text-[var(--text-primary)] tabular-nums">
                {pending.length}
              </p>
            </div>
            <div className="rounded-[10px] bg-[var(--warning-bg)]/70 px-3.5 py-2.5 text-center">
              <p className="text-[11px] font-medium text-[#D97706] flex items-center justify-center gap-1">
                <Flame className="h-3 w-3" /> High Priority
              </p>
              <p className="mt-1 text-[17px] font-semibold text-[#D97706] tabular-nums">
                {highPriority.length}
              </p>
            </div>
            <div className="rounded-[10px] bg-[var(--success-bg)]/70 px-3.5 py-2.5 text-center">
              <p className="text-[11px] font-medium text-[#16A34A] flex items-center justify-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Done
              </p>
              <p className="mt-1 text-[17px] font-semibold text-[#16A34A] tabular-nums">
                {completed.length}
              </p>
            </div>
          </div>
        </div>
        <ProgressBar value={pct} color={pct === 100 ? '#16A34A' : '#2563EB'} height={8} />
      </Card>

      {/* Overdue Alert Banner if any */}
      {overdue.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[12px] border border-[#EF4444]/30 bg-[var(--danger-bg)]/60 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4.5 w-4.5 text-[#EF4444] shrink-0" />
            <p className="text-[13px] font-medium text-[var(--text-primary)]">
              You have <span className="font-semibold text-[#EF4444]">{overdue.length} overdue</span>{' '}
              tasks carried over from earlier dates.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              overdue.forEach((t) => updateTask(t.id, { dueDate: todayISO() }));
              showToast(`Moved ${overdue.length} overdue tasks to Today`, 'info');
            }}
          >
            Reschedule All to Today
          </Button>
        </div>
      )}

      {/* High Priority Section */}
      {highPriority.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#F59E0B]" />
            <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              High Priority
            </h3>
            <span className="rounded-full bg-[var(--warning-bg)] px-2 py-0.5 text-[11px] font-semibold text-[#D97706] tabular-nums">
              {highPriority.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {highPriority.map((task) => (
              <TaskRowCard key={task.id} task={task} />
            ))}
          </div>
        </section>
      )}

      {/* Remaining Today Section */}
      <section className="space-y-2.5">
        <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
          Scheduled for Today
        </h3>
        {regular.length === 0 && highPriority.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-5 w-5" />}
            title="You are all caught up"
            description="No pending tasks remain on today's agenda. Add a priority or enjoy the breathing room."
            actionLabel="Add Task"
            onAction={() => openCreateTaskModal({ dueDate: todayISO() })}
          />
        ) : regular.length === 0 ? (
          <p className="text-[13px] text-[var(--text-muted)] px-1">
            Only high-priority tasks remain above.
          </p>
        ) : (
          <div className="space-y-2.5">
            {regular.map((task) => (
              <TaskRowCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </section>

      {/* Completed Today */}
      {completed.length > 0 && (
        <section className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
            <h3 className="text-[14.5px] font-semibold text-[var(--text-secondary)]">
              Completed Today
            </h3>
            <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
              {completed.length}
            </span>
          </div>
          <div className="space-y-2 opacity-80">
            {completed.map((task) => (
              <TaskRowCard key={task.id} task={task} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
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
  addWeeks,
  subWeeks,
  addDays,
  subDays,
} from 'date-fns';
import { useTaskly } from '../context/TasklyContext';
import { Card, Button, PRIORITY_CONFIG, PriorityBadge, TaskCheckbox } from '../components/ui';

type CalendarView = 'month' | 'week' | 'day';

export const CalendarPage: React.FC = () => {
  const {
    state,
    openCreateTaskModal,
    openEditTaskModal,
    toggleTaskComplete,
    getProjectById,
  } = useTaskly();

  const [view, setView] = useState<CalendarView>('month');
  const [cursorDate, setCursorDate] = useState(new Date());

  const weekStart = state.settings.weekStartsOnMonday ? 1 : 0;

  const navigatePrev = () => {
    if (view === 'month') setCursorDate((d) => subMonths(d, 1));
    else if (view === 'week') setCursorDate((d) => subWeeks(d, 1));
    else setCursorDate((d) => subDays(d, 1));
  };

  const navigateNext = () => {
    if (view === 'month') setCursorDate((d) => addMonths(d, 1));
    else if (view === 'week') setCursorDate((d) => addWeeks(d, 1));
    else setCursorDate((d) => addDays(d, 1));
  };

  const headerTitle = useMemo(() => {
    if (view === 'month') return format(cursorDate, 'MMMM yyyy');
    if (view === 'week') {
      const s = startOfWeek(cursorDate, { weekStartsOn: weekStart });
      const e = endOfWeek(cursorDate, { weekStartsOn: weekStart });
      return `${format(s, 'MMM d')} – ${format(e, 'MMM d, yyyy')}`;
    }
    return format(cursorDate, 'EEEE, MMMM d, yyyy');
  }, [cursorDate, view, weekStart]);

  const monthDays = useMemo(() => {
    const s = startOfWeek(startOfMonth(cursorDate), { weekStartsOn: weekStart });
    const e = endOfWeek(endOfMonth(cursorDate), { weekStartsOn: weekStart });
    return eachDayOfInterval({ start: s, end: e });
  }, [cursorDate, weekStart]);

  const weekDays = useMemo(() => {
    const s = startOfWeek(cursorDate, { weekStartsOn: weekStart });
    const e = endOfWeek(cursorDate, { weekStartsOn: weekStart });
    return eachDayOfInterval({ start: s, end: e });
  }, [cursorDate, weekStart]);

  const weekHeaders = weekStart === 1
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const activeDayIso = format(cursorDate, 'yyyy-MM-dd');
  const activeDayTasks = state.tasks.filter((t) => t.dueDate === activeDayIso);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" onClick={navigatePrev} aria-label="Previous">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCursorDate(new Date())}>
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={navigateNext} aria-label="Next">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
            {headerTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View mode pills */}
          <div className="inline-flex rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] p-1">
            {[
              { id: 'month' as const, label: 'Month' },
              { id: 'week' as const, label: 'Week' },
              { id: 'day' as const, label: 'Day' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  view === item.id
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            onClick={() => openCreateTaskModal({ dueDate: activeDayIso })}
            className="h-9.5"
          >
            <Plus className="h-4 w-4" />
            Add Event
          </Button>
        </div>
      </div>

      {/* Priority Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--text-secondary)]">
        <span className="font-medium text-[var(--text-muted)]">Priority indicators:</span>
        {(['urgent', 'high', 'medium', 'low'] as const).map((p) => (
          <span key={p} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: PRIORITY_CONFIG[p].dot }}
            />
            {PRIORITY_CONFIG[p].label}
          </span>
        ))}
        <span className="ml-auto hidden sm:inline text-[var(--text-muted)]">
          Click any date to quickly add a task
        </span>
      </div>

      {/* MONTHLY VIEW */}
      {view === 'month' && (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[var(--border-color)] bg-[var(--bg-elevated)]/60">
            {weekHeaders.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthDays.map((day) => {
              const iso = format(day, 'yyyy-MM-dd');
              const dayTasks = state.tasks.filter((t) => t.dueDate === iso);
              const inMonth = isSameMonth(day, cursorDate);
              const today = isToday(day);
              return (
                <div
                  key={iso}
                  onClick={() => openCreateTaskModal({ dueDate: iso })}
                  className={`group min-h-[104px] sm:min-h-[120px] border-b border-r border-[var(--border-color)] p-1.5 sm:p-2 transition-colors hover:bg-[var(--bg-elevated)]/55 cursor-pointer ${
                    inMonth ? '' : 'opacity-45 bg-[var(--bg-elevated)]/25'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className={`inline-flex h-6.5 w-6.5 items-center justify-center rounded-full text-[12px] font-medium tabular-nums ${
                        today
                          ? 'bg-[#2563EB] text-white font-semibold'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {format(day, 'd')}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openCreateTaskModal({ dueDate: iso });
                      }}
                      aria-label={`Add task on ${iso}`}
                      className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-[var(--text-muted)] hover:text-[#2563EB] transition-opacity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map((task) => {
                      const dot = PRIORITY_CONFIG[task.priority].dot;
                      return (
                        <div
                          key={task.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditTaskModal(task);
                          }}
                          className={`flex items-center gap-1.5 rounded-[6px] border-l-2 bg-[var(--bg-elevated)]/90 px-1.5 py-1 text-[11px] font-medium truncate hover:bg-[var(--primary-light)] transition-colors ${
                            task.status === 'completed'
                              ? 'line-through text-[var(--text-muted)] opacity-65'
                              : 'text-[var(--text-primary)]'
                          }`}
                          style={{ borderLeftColor: dot }}
                        >
                          <span className="truncate">{task.title}</span>
                        </div>
                      );
                    })}
                    {dayTasks.length > 3 && (
                      <p className="px-1 text-[10.5px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        +{dayTasks.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* WEEKLY VIEW */}
      {view === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const iso = format(day, 'yyyy-MM-dd');
            const dayTasks = state.tasks.filter((t) => t.dueDate === iso);
            const today = isToday(day);
            return (
              <Card
                key={iso}
                className={`flex flex-col min-h-[300px] overflow-hidden ${
                  today ? 'border-[#2563EB] ring-1 ring-[#2563EB]/25' : ''
                }`}
              >
                <div
                  className={`flex items-center justify-between border-b border-[var(--border-color)] px-3 py-2.5 ${
                    today ? 'bg-[var(--primary-light)]/50' : 'bg-[var(--bg-elevated)]/40'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {format(day, 'EEE')}
                    </p>
                    <p
                      className={`text-[17px] font-semibold tabular-nums leading-tight ${
                        today ? 'text-[#2563EB] dark:text-[#60A5FA]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {format(day, 'd')}
                    </p>
                  </div>
                  <button
                    onClick={() => openCreateTaskModal({ dueDate: iso })}
                    className="rounded-[7px] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[#2563EB]"
                    aria-label={`Add task on ${iso}`}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 p-2.5 space-y-2">
                  {dayTasks.length === 0 ? (
                    <button
                      onClick={() => openCreateTaskModal({ dueDate: iso })}
                      className="w-full rounded-[8px] border border-dashed border-[var(--border-color)] py-6 text-[11.5px] text-[var(--text-muted)] hover:border-[#2563EB]/40 hover:text-[#2563EB] transition-colors"
                    >
                      + Add task
                    </button>
                  ) : (
                    dayTasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => openEditTaskModal(task)}
                        className="rounded-[9px] border border-[var(--border-color)] border-l-[3px] bg-[var(--bg-card)] p-2.5 shadow-[var(--shadow-xs)] hover:border-[#2563EB]/40 cursor-pointer transition-colors"
                        style={{ borderLeftColor: PRIORITY_CONFIG[task.priority].dot }}
                      >
                        <p
                          className={`text-[12.5px] font-medium leading-snug ${
                            task.status === 'completed'
                              ? 'line-through text-[var(--text-muted)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.dueTime && (
                          <p className="mt-1 text-[11px] text-[var(--text-muted)] tabular-nums">
                            {task.dueTime}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* DAILY VIEW */}
      {view === 'day' && (
        <Card className="p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[var(--primary-light)] text-[#2563EB]">
                <CalendarIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  {format(cursorDate, 'EEEE, MMMM d')}
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  {activeDayTasks.length} scheduled task{activeDayTasks.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => openCreateTaskModal({ dueDate: activeDayIso })}
            >
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          </div>

          {activeDayTasks.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-[14px] font-medium text-[var(--text-primary)]">
                No tasks scheduled for this day
              </p>
              <p className="mt-1 text-[12.5px] text-[var(--text-muted)]">
                Click Add Task above to plan your schedule.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeDayTasks.map((task) => {
                const proj = getProjectById(task.projectId);
                return (
                  <div
                    key={task.id}
                    onClick={() => openEditTaskModal(task)}
                    className="flex items-center gap-4 rounded-[11px] border border-[var(--border-color)] p-3.5 hover:bg-[var(--bg-elevated)]/55 cursor-pointer transition-colors"
                  >
                    <span className="w-14 shrink-0 text-[12px] font-semibold text-[var(--text-muted)] tabular-nums">
                      {task.dueTime || 'Anytime'}
                    </span>
                    <TaskCheckbox
                      checked={task.status === 'completed'}
                      priority={task.priority}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskComplete(task.id);
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[14px] font-medium ${
                          task.status === 'completed'
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-[12px] text-[var(--text-muted)]">
                        {proj ? proj.name : 'Inbox'} · {task.category}
                      </p>
                    </div>
                    <PriorityBadge priority={task.priority} compact />
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

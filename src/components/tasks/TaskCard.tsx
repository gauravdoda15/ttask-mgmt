import React from 'react';
import { Calendar, CheckSquare, Trash2, Edit3, Folder } from 'lucide-react';
import type { Task } from '../../types';
import { useTaskly } from '../../context/TasklyContext';
import { PriorityBadge, StatusBadge, TaskCheckbox } from '../ui';
import { formatDueDate, isTaskOverdue } from '../../utils/date';

interface TaskRowCardProps {
  task: Task;
  showStatus?: boolean;
  compact?: boolean;
}

export const TaskRowCard: React.FC<TaskRowCardProps> = ({
  task,
  showStatus = true,
  compact = false,
}) => {
  const {
    state,
    getProjectById,
    toggleTaskComplete,
    openEditTaskModal,
    deleteTask,
  } = useTaskly();

  const project = getProjectById(task.projectId);
  const overdue = isTaskOverdue(task);
  const done = task.status === 'completed';
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

  return (
    <div
      onClick={() => openEditTaskModal(task)}
      className={`group task-row-pad flex flex-col sm:flex-row sm:items-center gap-3 rounded-[12px] border border-[var(--border-color)] bg-[var(--bg-card)] px-4 ${
        compact ? 'py-2.5' : 'py-3.5'
      } transition-all duration-150 hover:border-[#2563EB]/40 hover:shadow-[var(--shadow-sm)] cursor-pointer`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div className="mt-0.5">
          <TaskCheckbox
            checked={done}
            priority={task.priority}
            onClick={(e) => {
              e.stopPropagation();
              toggleTaskComplete(task.id);
            }}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4
              className={`text-[14px] font-medium leading-snug ${
                done
                  ? 'line-through text-[var(--text-muted)]'
                  : 'text-[var(--text-primary)]'
              }`}
            >
              {task.title}
            </h4>
            {task.subtasks.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
                <CheckSquare className="h-3 w-3 text-[var(--text-muted)]" />
                {completedSubtasks}/{task.subtasks.length}
              </span>
            )}
          </div>
          {!compact && task.description && (
            <p className="mt-0.5 line-clamp-1 text-[12.5px] text-[var(--text-secondary)]">
              {task.description}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px]">
            {project ? (
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: project.color }}
                />
                {project.name}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                <Folder className="h-3 w-3" />
                Inbox
              </span>
            )}
            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  overdue ? 'text-[#EF4444]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Calendar className="h-3 w-3" />
                {formatDueDate(task.dueDate, state.settings.dateFormat)}
                {task.dueTime ? ` · ${task.dueTime}` : ''}
              </span>
            )}
            {task.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right badges & quick actions */}
      <div className="flex items-center justify-between sm:justify-end gap-2 pl-7 sm:pl-0 shrink-0">
        <div className="flex items-center gap-1.5">
          <PriorityBadge priority={task.priority} compact />
          {showStatus && <StatusBadge status={task.status} compact />}
        </div>
        <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openEditTaskModal(task);
            }}
            aria-label="Edit task"
            className="rounded-[7px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[#2563EB] transition-colors"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              deleteTask(task.id);
            }}
            aria-label="Delete task"
            className="rounded-[7px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[#EF4444] transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

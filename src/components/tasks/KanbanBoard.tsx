import React, { useState } from 'react';
import { Calendar, CheckSquare, Plus, GripVertical, ArrowRight } from 'lucide-react';
import type { Task, TaskStatus } from '../../types';
import { useTaskly } from '../../context/TasklyContext';
import { PriorityBadge } from '../ui';
import { formatDueDate, isTaskOverdue } from '../../utils/date';

interface KanbanColumnDef {
  id: TaskStatus;
  title: string;
  accent: string;
}

const COLUMNS: KanbanColumnDef[] = [
  { id: 'todo', title: 'To Do', accent: '#94A3B8' },
  { id: 'in_progress', title: 'In Progress', accent: '#3B82F6' },
  { id: 'review', title: 'Review', accent: '#F59E0B' },
  { id: 'completed', title: 'Completed', accent: '#16A34A' },
];

interface KanbanBoardProps {
  tasks: Task[];
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ tasks }) => {
  const {
    state,
    getProjectById,
    moveTaskStatus,
    openCreateTaskModal,
    openEditTaskModal,
  } = useTaskly();

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [activeDropCol, setActiveDropCol] = useState<TaskStatus | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setActiveDropCol(null);
  };

  const handleDragOver = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDropCol !== colId) setActiveDropCol(colId);
  };

  const handleDrop = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      moveTaskStatus(taskId, colId);
    }
    setDraggedTaskId(null);
    setActiveDropCol(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);
        const isOver = activeDropCol === col.id;
        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={() => setActiveDropCol(null)}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`flex flex-col rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-elevated)]/55 p-3 min-h-[280px] transition-colors duration-150 ${
              isOver ? 'drop-column-active' : ''
            }`}
          >
            {/* Column header */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: col.accent }}
                />
                <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  {col.title}
                </h3>
                <span className="rounded-full bg-[var(--bg-card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)] border border-[var(--border-color)] tabular-nums">
                  {colTasks.length}
                </span>
              </div>
              <button
                onClick={() => openCreateTaskModal({ status: col.id })}
                title={`Add task to ${col.title}`}
                aria-label={`Add task to ${col.title}`}
                className="rounded-[7px] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[#2563EB] transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-2.5 flex-1">
              {colTasks.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-[10px] border border-dashed border-[var(--border-color)] px-3 py-8 text-center">
                  <p className="text-[12px] text-[var(--text-muted)]">
                    Drop tasks here or click +
                  </p>
                </div>
              ) : (
                colTasks.map((task) => {
                  const project = getProjectById(task.projectId);
                  const overdue = isTaskOverdue(task);
                  const completedSub = task.subtasks.filter((s) => s.completed).length;
                  const isDragging = draggedTaskId === task.id;
                  const nextColIdx = COLUMNS.findIndex((c) => c.id === col.id) + 1;
                  const nextCol = COLUMNS[nextColIdx];

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => openEditTaskModal(task)}
                      className={`group rounded-[11px] border border-[var(--border-color)] bg-[var(--bg-card)] p-3.5 shadow-[var(--shadow-xs)] transition-all duration-150 hover:border-[#2563EB]/45 hover:shadow-[var(--shadow-sm)] cursor-grab active:cursor-grabbing ${
                        isDragging ? 'dragging-card' : ''
                      }`}
                    >
                      {/* Top row: Priority badge & drag cue */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <PriorityBadge priority={task.priority} compact />
                        <div className="flex items-center gap-1">
                          {nextCol && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveTaskStatus(task.id, nextCol.id);
                              }}
                              title={`Move to ${nextCol.title}`}
                              aria-label={`Move to ${nextCol.title}`}
                              className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 rounded p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[#2563EB] transition-all"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <GripVertical className="h-3.5 w-3.5 text-[var(--text-muted)]/60" />
                        </div>
                      </div>

                      {/* Title */}
                      <h4
                        className={`text-[13.5px] font-medium leading-snug ${
                          task.status === 'completed'
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </h4>

                      {/* Project */}
                      {project && (
                        <div className="mt-2 flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--text-secondary)]">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: project.color }}
                          />
                          <span className="truncate">{project.name}</span>
                        </div>
                      )}

                      {/* Tags */}
                      {task.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {task.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--text-secondary)]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer: Due date & subtasks */}
                      <div className="mt-3 flex items-center justify-between border-t border-[var(--border-color)] pt-2.5 text-[11.5px]">
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            overdue ? 'text-[#EF4444]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          <Calendar className="h-3 w-3" />
                          {task.dueDate
                            ? formatDueDate(task.dueDate, state.settings.dateFormat)
                            : 'Unscheduled'}
                        </span>
                        {task.subtasks.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[var(--text-muted)] tabular-nums">
                            <CheckSquare className="h-3 w-3" />
                            {completedSub}/{task.subtasks.length}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

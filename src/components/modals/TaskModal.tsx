import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  X,
  Calendar,
  Flag,
  Folder,
  Tag,
  CheckSquare,
  ListChecks,
} from 'lucide-react';
import { useTaskly } from '../../context/TasklyContext';
import type { TaskCategory, TaskPriority, TaskStatus, Subtask } from '../../types';
import { Modal, Button, Input, Textarea, Select } from '../ui';
import { generateId } from '../../utils/date';

export const TaskModal: React.FC = () => {
  const {
    taskModal,
    closeTaskModal,
    addTask,
    updateTask,
    deleteTask,
    state,
    categories,
    showToast,
  } = useTaskly();

  const { isOpen, editingTask, defaults } = taskModal;
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [projectId, setProjectId] = useState<string>('');
  const [category, setCategory] = useState<TaskCategory>('Product');
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setTagDraft('');
    setSubtaskDraft('');
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime ?? '');
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setProjectId(editingTask.projectId ?? '');
      setCategory(editingTask.category);
      setTags(editingTask.tags);
      setSubtasks(editingTask.subtasks);
    } else {
      setTitle('');
      setDescription('');
      setDueDate(defaults?.dueDate ?? '');
      setDueTime('');
      setPriority(defaults?.priority ?? state.settings.defaultPriority);
      setStatus(defaults?.status ?? 'todo');
      setProjectId(defaults?.projectId ?? '');
      setCategory('Product');
      setTags([]);
      setSubtasks([]);
    }
    window.setTimeout(() => titleInputRef.current?.focus(), 60);
  }, [isOpen, editingTask, defaults, state.settings.defaultPriority]);

  const handleAddTag = () => {
    const clean = tagDraft.trim().toLowerCase().replace(/^#/, '');
    if (!clean) return;
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setTagDraft('');
  };

  const handleAddSubtask = () => {
    const clean = subtaskDraft.trim();
    if (!clean) return;
    setSubtasks((prev) => [...prev, { id: generateId('st'), title: clean, completed: false }]);
    setSubtaskDraft('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      dueDate,
      dueTime: dueTime || undefined,
      priority,
      status,
      projectId: projectId || null,
      category,
      tags,
      subtasks,
      isInboxNew: editingTask ? editingTask.isInboxNew : !projectId,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload, `Updated "${payload.title}"`);
      showToast('Task updated', 'success');
    } else {
      addTask(payload);
    }
    closeTaskModal();
  };

  const handleDelete = () => {
    if (!editingTask) return;
    deleteTask(editingTask.id);
    closeTaskModal();
  };

  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeTaskModal}
      title={editingTask ? 'Edit Task' : 'Create New Task'}
      subtitle={
        editingTask
          ? 'Update task details, subtasks, or project assignment.'
          : 'Capture your next priority with clear dates, tags, and subtasks.'
      }
      maxWidth="max-w-[600px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
            Task Title <span className="text-[#EF4444]">*</span>
          </label>
          <Input
            ref={titleInputRef}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Prepare sprint review presentation"
            className="text-[14px] font-medium"
          />
          {error && <p className="mt-1 text-[12px] text-[#EF4444]">{error}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
            Description
          </label>
          <Textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, links, or acceptance criteria..."
          />
        </div>

        {/* Grid Row 1: Due Date, Time, Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
              <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              Due Date
            </label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
              Time (optional)
            </label>
            <Input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
              <Flag className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              Priority
            </label>
            <Select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>
        </div>

        {/* Grid Row 2: Status, Project, Category */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
              <CheckSquare className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              Status
            </label>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="completed">Completed</option>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
              <Folder className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              Project
            </label>
            <Select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              <option value="">Inbox (Unassigned)</option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
              Category
            </label>
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
            <Tag className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            Tags
          </label>
          <div className="flex gap-2">
            <Input
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Add tag and press Enter (e.g., design)"
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={handleAddTag}>
              Add
            </Button>
          </div>
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA]"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    className="rounded-full p-0.5 hover:bg-[#2563EB]/15"
                    aria-label={`Remove tag ${tag}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Subtasks */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
              <ListChecks className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              Subtasks
            </label>
            {subtasks.length > 0 && (
              <span className="text-[11.5px] text-[var(--text-muted)] tabular-nums">
                {completedSubtasks}/{subtasks.length} done
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              value={subtaskDraft}
              onChange={(e) => setSubtaskDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Break this task into smaller steps..."
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={handleAddSubtask}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {subtasks.length > 0 && (
            <div className="mt-2 space-y-1.5 rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-elevated)]/50 p-2">
              {subtasks.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 hover:bg-[var(--bg-card)] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={st.completed}
                    onChange={() =>
                      setSubtasks((prev) =>
                        prev.map((item) =>
                          item.id === st.id ? { ...item, completed: !item.completed } : item
                        )
                      )
                    }
                    className="h-4 w-4 rounded accent-[#2563EB] cursor-pointer"
                  />
                  <span
                    className={`flex-1 text-[13px] ${
                      st.completed
                        ? 'line-through text-[var(--text-muted)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {st.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubtasks((prev) => prev.filter((item) => item.id !== st.id))}
                    className="text-[var(--text-muted)] hover:text-[#EF4444] p-0.5 rounded"
                    aria-label="Delete subtask"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-4 mt-2">
          <div>
            {editingTask && (
              <Button type="button" variant="ghost" size="sm" onClick={handleDelete} className="text-[#EF4444] hover:text-[#EF4444] hover:bg-[var(--danger-bg)]">
                <Trash2 className="h-4 w-4" />
                Delete Task
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={closeTaskModal}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingTask ? 'Save Changes' : 'Save Task'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

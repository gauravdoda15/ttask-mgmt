import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { useTaskly } from '../../context/TasklyContext';
import { PROJECT_COLORS } from '../../data/seedData';
import { offsetISO } from '../../utils/date';
import { Modal, Button, Input, Textarea } from '../ui';

export const ProjectModal: React.FC = () => {
  const { projectModal, closeProjectModal, addProject, updateProject, deleteProject } = useTaskly();
  const { isOpen, editingProject } = projectModal;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [deadline, setDeadline] = useState(offsetISO(14));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingProject) {
      setName(editingProject.name);
      setDescription(editingProject.description);
      setColor(editingProject.color);
      setDeadline(editingProject.deadline);
    } else {
      setName('');
      setDescription('');
      setColor(PROJECT_COLORS[0]);
      setDeadline(offsetISO(21));
    }
  }, [isOpen, editingProject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a project name.');
      return;
    }
    const payload = {
      name: name.trim(),
      description: description.trim() || 'Focused workspace initiative tracked in Taskly.',
      color,
      deadline,
    };
    if (editingProject) {
      updateProject(editingProject.id, payload);
    } else {
      addProject(payload);
    }
    closeProjectModal();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeProjectModal}
      title={editingProject ? 'Edit Project' : 'Create New Project'}
      subtitle="Group related tasks, track deadlines, and monitor completion progress."
      maxWidth="max-w-[480px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
            Project Name <span className="text-[#EF4444]">*</span>
          </label>
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Q2 Website Refresh"
            autoFocus
          />
          {error && <p className="mt-1 text-[12px] text-[#EF4444]">{error}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
            Description
          </label>
          <Textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Briefly summarize goals and key deliverables..."
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
            Target Deadline
          </label>
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-2 block text-[12.5px] font-medium text-[var(--text-secondary)]">
            Project Colour
          </label>
          <div className="flex flex-wrap gap-2.5">
            {PROJECT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColor(hex)}
                aria-label={`Select color ${hex}`}
                className={`h-8 w-8 rounded-full transition-all duration-150 ${
                  color === hex
                    ? 'scale-110 ring-2 ring-offset-2 ring-offset-[var(--bg-card)]'
                    : 'opacity-85 hover:opacity-100 hover:scale-105'
                }`}
                style={{
                  backgroundColor: hex,
                  boxShadow: color === hex ? `0 0 0 2px ${hex}40` : undefined,
                }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4 mt-2">
          <div>
            {editingProject && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  deleteProject(editingProject.id);
                  closeProjectModal();
                }}
                className="text-[#EF4444] hover:text-[#EF4444] hover:bg-[var(--danger-bg)]"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={closeProjectModal}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingProject ? 'Save Changes' : 'Create Project'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

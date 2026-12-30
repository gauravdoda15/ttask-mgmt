import React from 'react';
import {
  Plus,
  Calendar,
  CheckSquare,
  Edit3,
  ArrowRight,
  FolderKanban,
} from 'lucide-react';
import { useTaskly } from '../context/TasklyContext';
import { Card, Button, ProgressBar, EmptyState } from '../components/ui';
import { formatExactDate } from '../utils/date';

export const ProjectsPage: React.FC = () => {
  const {
    state,
    openCreateProjectModal,
    openEditProjectModal,
    openCreateTaskModal,
    setSelectedProjectFilter,
    setTasksStatusFilterPreset,
    setActivePage,
  } = useTaskly();

  const totalProjects = state.projects.length;
  const totalProjectTasks = state.tasks.filter((t) => t.projectId !== null).length;
  const completedProjectTasks = state.tasks.filter(
    (t) => t.projectId !== null && t.status === 'completed'
  ).length;
  const avgCompletion =
    totalProjectTasks > 0
      ? Math.round((completedProjectTasks / totalProjectTasks) * 100)
      : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
            Projects
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Manage initiatives, monitor completion milestones, and stay ahead of deadlines.
          </p>
        </div>
        <Button onClick={openCreateProjectModal}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">Active Projects</p>
            <p className="mt-1 text-[24px] font-semibold text-[var(--text-primary)] tabular-nums">
              {totalProjects}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--primary-light)] text-[#2563EB]">
            <FolderKanban className="h-5 w-5" />
          </div>
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">Tracked Tasks</p>
            <p className="mt-1 text-[24px] font-semibold text-[var(--text-primary)] tabular-nums">
              {totalProjectTasks}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
            <CheckSquare className="h-5 w-5" />
          </div>
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">Overall Progress</p>
            <p className="mt-1 text-[24px] font-semibold text-[#16A34A] tabular-nums">
              {avgCompletion}%
            </p>
          </div>
          <div className="w-24">
            <ProgressBar value={avgCompletion} color="#16A34A" height={7} />
          </div>
        </Card>
      </div>

      {/* Project Cards Grid */}
      {state.projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No projects yet"
          description="Create your first project to organize tasks, milestones, and target deadlines."
          actionLabel="Create Project"
          onAction={openCreateProjectModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.projects.map((project) => {
            const projTasks = state.tasks.filter((t) => t.projectId === project.id);
            const completed = projTasks.filter((t) => t.status === 'completed').length;
            const total = projTasks.length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <Card
                key={project.id}
                className="group flex flex-col p-5 transition-all duration-150 hover:border-[#2563EB]/45 hover:shadow-[var(--shadow-sm)]"
              >
                {/* Top bar */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-white font-semibold text-[15px] shadow-xs"
                      style={{ backgroundColor: project.color }}
                    >
                      {project.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-semibold text-[var(--text-primary)]">
                        {project.name}
                      </h3>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-[var(--text-muted)]">
                        <Calendar className="h-3 w-3" />
                        Due {formatExactDate(project.deadline, state.settings.dateFormat)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => openEditProjectModal(project)}
                    aria-label={`Edit ${project.name}`}
                    className="rounded-[8px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>

                {/* Description */}
                <p className="mt-3 text-[13px] leading-relaxed text-[var(--text-secondary)] line-clamp-2 flex-1">
                  {project.description}
                </p>

                {/* Progress */}
                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-[var(--text-secondary)] tabular-nums">
                      {completed}/{total} tasks completed
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <ProgressBar value={pct} color={project.color} height={7} />
                </div>

                {/* Footer actions */}
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-color)] pt-3.5">
                  <button
                    onClick={() => openCreateTaskModal({ projectId: project.id })}
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[#2563EB] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Task
                  </button>
                  <button
                    onClick={() => {
                      setSelectedProjectFilter(project.id);
                      setTasksStatusFilterPreset('all');
                      setActivePage('tasks');
                    }}
                    className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    Open Tasks
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}

          {/* Create New Project dashed tile */}
          <button
            onClick={openCreateProjectModal}
            className="flex min-h-[210px] flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-[var(--border-color)] bg-[var(--bg-card)]/40 p-6 text-center transition-all hover:border-[#2563EB] hover:bg-[var(--primary-light)]/25"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[#2563EB]">
              <Plus className="h-5 w-5" />
            </div>
            <p className="text-[14px] font-semibold text-[var(--text-primary)]">
              Create new project
            </p>
            <p className="text-[12px] text-[var(--text-muted)]">
              Organize tasks with colors and deadlines
            </p>
          </button>
        </div>
      )}
    </div>
  );
};

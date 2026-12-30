import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type {
  TasklyState,
  Task,
  Project,
  TaskStatus,
  TaskPriority,
  PageId,
  ToastItem,
  UserProfile,
  UserSettings,
  TaskCategory,
} from '../types';
import { createSeedState } from '../data/seedData';
import { generateId } from '../utils/date';
import {
  clearFailedAttempts,
  clearSession,
  createSession,
  deriveInitials,
  findUserByEmail,
  getLockoutStatus,
  hashPassword,
  isValidEmail,
  isValidName,
  loadValidSession,
  normalizeEmail,
  recordFailedAttempt,
  upsertUser,
  validatePasswordPolicy,
  verifyPassword,
  type AuthAlert,
  type AuthSession,
  type AuthUser,
  type GoogleJwtPayload,
} from '../utils/auth';

const STORAGE_KEY = 'taskly_workspace_v1';

interface TaskModalState {
  isOpen: boolean;
  editingTask: Task | null;
  defaults?: {
    dueDate?: string;
    projectId?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    isInboxNew?: boolean;
  };
}

interface ProjectModalState {
  isOpen: boolean;
  editingProject: Project | null;
}

interface TasklyContextValue {
  state: TasklyState;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedProjectFilter: string | null;
  setSelectedProjectFilter: (projectId: string | null) => void;
  tasksStatusFilterPreset: 'all' | 'pending' | 'in_progress' | 'completed' | 'overdue' | null;
  setTasksStatusFilterPreset: (filter: 'all' | 'pending' | 'in_progress' | 'completed' | 'overdue' | null) => void;

  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => Task;
  updateTask: (id: string, patch: Partial<Task>, activityNote?: string) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  moveTaskStatus: (id: string, status: TaskStatus) => void;

  // Project actions
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // Profile & Settings
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  updateNotificationPrefs: (patch: Partial<UserSettings['notifications']>) => void;
  updatePrivacyPrefs: (patch: Partial<UserSettings['privacy']>) => void;
  toggleTheme: () => void;
  resetDemoData: () => void;
  exportDataJson: () => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  unreadNotificationsCount: number;

  // Modals
  taskModal: TaskModalState;
  openCreateTaskModal: (defaults?: TaskModalState['defaults']) => void;
  openEditTaskModal: (task: Task) => void;
  closeTaskModal: () => void;

  projectModal: ProjectModalState;
  openCreateProjectModal: () => void;
  openEditProjectModal: (project: Project) => void;
  closeProjectModal: () => void;

  // Global search
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Toasts
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  // Authentication
  session: AuthSession | null;
  isAuthenticated: boolean;
  authAlert: AuthAlert | null;
  clearAuthAlert: () => void;
  setAuthAlert: (alert: AuthAlert | null) => void;
  signInWithPassword: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<{ ok: boolean; error?: string; lockedSeconds?: number }>;
  signUpWithPassword: (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    rememberMe?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  signInWithGoogle: (payload: GoogleJwtPayload, rememberMe?: boolean) => void;
  logoutModalOpen: boolean;
  requestLogout: () => void;
  closeLogoutModal: () => void;
  logout: (reason?: 'manual' | 'expired') => void;

  // Helpers
  getProjectById: (id: string | null) => Project | undefined;
  categories: TaskCategory[];
}

const CATEGORIES: TaskCategory[] = [
  'Product',
  'Engineering',
  'Design',
  'Marketing',
  'Operations',
  'Planning',
  'Research',
  'Personal',
];

function loadInitialState(): TasklyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TasklyState;
      if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.projects) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt storage
  }
  return createSeedState();
}

const TasklyContext = createContext<TasklyContextValue | null>(null);

export const TasklyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<TasklyState>(loadInitialState);
  const [session, setSession] = useState<AuthSession | null>(loadValidSession);
  const isAuthenticated = session !== null;
  const [authAlert, setAuthAlert] = useState<AuthAlert | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string | null>(null);
  const [tasksStatusFilterPreset, setTasksStatusFilterPreset] = useState<
    'all' | 'pending' | 'in_progress' | 'completed' | 'overdue' | null
  >(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [taskModal, setTaskModal] = useState<TaskModalState>({
    isOpen: false,
    editingTask: null,
  });

  const [projectModal, setProjectModal] = useState<ProjectModalState>({
    isOpen: false,
    editingProject: null,
  });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply theme & density classes to root html
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (state.settings.compactDensity) {
      root.classList.add('density-compact');
    } else {
      root.classList.remove('density-compact');
    }
  }, [state.settings.theme, state.settings.compactDensity]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const getProjectById = useCallback(
    (id: string | null) => (id ? state.projects.find((p) => p.id === id) : undefined),
    [state.projects]
  );

  const addTask = useCallback(
    (taskInput: Omit<Task, 'id' | 'createdAt'>): Task => {
      const newTask: Task = {
        ...taskInput,
        id: generateId('task'),
        createdAt: new Date().toISOString(),
        completedAt: taskInput.status === 'completed' ? new Date().toISOString() : undefined,
      };
      setState((prev) => {
        const project = prev.projects.find((p) => p.id === newTask.projectId);
        return {
          ...prev,
          tasks: [newTask, ...prev.tasks],
          activities: [
            {
              id: generateId('act'),
              type: 'created',
              message: `Created "${newTask.title}"`,
              meta: project ? project.name : 'Inbox',
              timestamp: new Date().toISOString(),
            },
            ...prev.activities.slice(0, 19),
          ],
        };
      });
      showToast('Task created', 'success');
      return newTask;
    },
    [showToast]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>, activityNote?: string) => {
      setState((prev) => {
        const existing = prev.tasks.find((t) => t.id === id);
        if (!existing) return prev;
        const nextStatus = patch.status ?? existing.status;
        const completedAt =
          nextStatus === 'completed'
            ? existing.completedAt ?? new Date().toISOString()
            : undefined;
        const updatedTask: Task = { ...existing, ...patch, completedAt };
        const project = prev.projects.find((p) => p.id === updatedTask.projectId);
        const activities = activityNote
          ? [
              {
                id: generateId('act'),
                type: 'updated' as const,
                message: activityNote,
                meta: project ? project.name : 'Inbox',
                timestamp: new Date().toISOString(),
              },
              ...prev.activities.slice(0, 19),
            ]
          : prev.activities;

        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === id ? updatedTask : t)),
          activities,
        };
      });
    },
    []
  );

  const deleteTask = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target) return prev;
        return {
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== id),
          activities: [
            {
              id: generateId('act'),
              type: 'updated',
              message: `Removed "${target.title}"`,
              meta: 'Task Manager',
              timestamp: new Date().toISOString(),
            },
            ...prev.activities.slice(0, 19),
          ],
        };
      });
      showToast('Task deleted', 'info');
    },
    [showToast]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      let becameCompleted = false;
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target) return prev;
        becameCompleted = target.status !== 'completed';
        const nextStatus: TaskStatus = becameCompleted ? 'completed' : 'todo';
        const project = prev.projects.find((p) => p.id === target.projectId);
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: nextStatus,
                  completedAt: becameCompleted ? new Date().toISOString() : undefined,
                }
              : t
          ),
          activities: [
            {
              id: generateId('act'),
              type: becameCompleted ? 'completed' : 'moved',
              message: becameCompleted
                ? `Completed "${target.title}"`
                : `Reopened "${target.title}"`,
              meta: project ? project.name : 'Inbox',
              timestamp: new Date().toISOString(),
            },
            ...prev.activities.slice(0, 19),
          ],
        };
      });
      showToast(becameCompleted ? 'Task marked completed' : 'Task reopened', becameCompleted ? 'success' : 'info');
    },
    [showToast]
  );

  const moveTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      const labelMap: Record<TaskStatus, string> = {
        todo: 'To Do',
        in_progress: 'In Progress',
        review: 'Review',
        completed: 'Completed',
      };
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target || target.status === status) return prev;
        const project = prev.projects.find((p) => p.id === target.projectId);
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status,
                  completedAt: status === 'completed' ? new Date().toISOString() : undefined,
                }
              : t
          ),
          activities: [
            {
              id: generateId('act'),
              type: status === 'completed' ? 'completed' : 'moved',
              message:
                status === 'completed'
                  ? `Completed "${target.title}"`
                  : `Moved "${target.title}" to ${labelMap[status]}`,
              meta: project ? project.name : 'Inbox',
              timestamp: new Date().toISOString(),
            },
            ...prev.activities.slice(0, 19),
          ],
        };
      });
      showToast(`Moved to ${labelMap[status]}`, status === 'completed' ? 'success' : 'info');
    },
    [showToast]
  );

  const addProject = useCallback(
    (projectInput: Omit<Project, 'id' | 'createdAt'>): Project => {
      const newProject: Project = {
        ...projectInput,
        id: generateId('proj'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        projects: [newProject, ...prev.projects],
        activities: [
          {
            id: generateId('act'),
            type: 'project_created',
            message: `Created project "${newProject.name}"`,
            meta: 'Projects',
            timestamp: new Date().toISOString(),
          },
          ...prev.activities.slice(0, 19),
        ],
      }));
      showToast('Project created', 'success');
      return newProject;
    },
    [showToast]
  );

  const updateProject = useCallback(
    (id: string, patch: Partial<Project>) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
      showToast('Project updated', 'success');
    },
    [showToast]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        tasks: prev.tasks.map((t) => (t.projectId === id ? { ...t, projectId: null } : t)),
      }));
      showToast('Project removed; tasks moved to Inbox', 'info');
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => {
        const nextName = patch.name ?? prev.profile.name;
        const initials = nextName
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase())
          .join('') || prev.profile.initials;
        return {
          ...prev,
          profile: { ...prev.profile, ...patch, initials },
        };
      });
      showToast('Profile saved', 'success');
    },
    [showToast]
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updateNotificationPrefs = useCallback((patch: Partial<UserSettings['notifications']>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        notifications: { ...prev.settings.notifications, ...patch },
      },
    }));
  }, []);

  const updatePrivacyPrefs = useCallback((patch: Partial<UserSettings['privacy']>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        privacy: { ...prev.settings.privacy, ...patch },
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState((prev) => ({ ...fresh, settings: { ...fresh.settings, theme: prev.settings.theme } }));
    showToast('Demo data restored', 'info');
  }, [showToast]);

  const exportDataJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskly-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Workspace data exported', 'success');
  }, [state, showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked read', 'info');
  }, [showToast]);

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const openCreateTaskModal = useCallback((defaults?: TaskModalState['defaults']) => {
    setTaskModal({ isOpen: true, editingTask: null, defaults });
  }, []);

  const openEditTaskModal = useCallback((task: Task) => {
    setTaskModal({ isOpen: true, editingTask: task });
  }, []);

  const closeTaskModal = useCallback(() => {
    setTaskModal({ isOpen: false, editingTask: null });
  }, []);

  const openCreateProjectModal = useCallback(() => {
    setProjectModal({ isOpen: true, editingProject: null });
  }, []);

  const openEditProjectModal = useCallback((project: Project) => {
    setProjectModal({ isOpen: true, editingProject: project });
  }, []);

  const closeProjectModal = useCallback(() => {
    setProjectModal({ isOpen: false, editingProject: null });
  }, []);

  const clearAuthAlert = useCallback(() => setAuthAlert(null), []);
  const requestLogout = useCallback(() => setLogoutModalOpen(true), []);
  const closeLogoutModal = useCallback(() => setLogoutModalOpen(false), []);

  const logout = useCallback(
    (reason: 'manual' | 'expired' = 'manual') => {
      try {
        window.google?.accounts?.id?.disableAutoSelect();
      } catch {
        // ignore if GIS not loaded
      }
      clearSession();
      setLogoutModalOpen(false);
      setSession(null);
      setActivePage('dashboard');
      setSelectedProjectFilter(null);
      setTasksStatusFilterPreset(null);
      setSearchQuery('');
      setTaskModal({ isOpen: false, editingTask: null });
      setProjectModal({ isOpen: false, editingProject: null });

      if (reason === 'expired') {
        setAuthAlert({
          type: 'warning',
          title: 'Session expired',
          message: 'Your session timed out for security. Please sign in again to continue.',
        });
        showToast('Session expired — please sign in again', 'warning');
      } else {
        setAuthAlert({
          type: 'success',
          title: 'Signed out successfully',
          message: 'Your session has been securely ended. Local workspace data remains saved.',
        });
        showToast('Signed out successfully', 'info');
      }
    },
    [showToast]
  );

  // Auto-logout if the active session expires
  useEffect(() => {
    if (!session) return;
    const checkExpiry = () => {
      if (Date.now() >= session.expiresAt) {
        logout('expired');
      }
    };
    const interval = window.setInterval(checkExpiry, 30_000);
    return () => window.clearInterval(interval);
  }, [session, logout]);

  const applyUserProfileFromSession = useCallback((user: AuthUser) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: user.name,
        email: normalizeEmail(user.email),
        initials: user.initials || deriveInitials(user.name, user.email),
      },
    }));
  }, []);

  const signInWithPassword = useCallback(
    async (
      email: string,
      password: string,
      rememberMe = true
    ): Promise<{ ok: boolean; error?: string; lockedSeconds?: number }> => {
      const cleanEmail = normalizeEmail(email);
      if (!isValidEmail(cleanEmail)) {
        const msg = 'Please enter a valid email address.';
        setAuthAlert({ type: 'danger', title: 'Invalid email', message: msg });
        return { ok: false, error: msg };
      }

      const lockStatus = getLockoutStatus(cleanEmail);
      if (lockStatus.locked) {
        const msg = `Too many failed attempts. Account temporarily locked for ${lockStatus.remainingSeconds}s.`;
        setAuthAlert({ type: 'danger', title: 'Sign-in locked', message: msg });
        return { ok: false, error: msg, lockedSeconds: lockStatus.remainingSeconds };
      }

      if (!password) {
        const msg = 'Please enter your password.';
        setAuthAlert({ type: 'danger', title: 'Password required', message: msg });
        return { ok: false, error: msg };
      }

      const user = findUserByEmail(cleanEmail);
      if (!user) {
        const attempt = recordFailedAttempt(cleanEmail);
        const msg = attempt.locked
          ? `Too many failed attempts. Try again in ${attempt.remainingSeconds}s.`
          : `No local account found for ${cleanEmail}. Switch to "Create Account" to register. (${attempt.attemptsLeft} attempt${attempt.attemptsLeft === 1 ? '' : 's'} remaining)`;
        setAuthAlert({ type: 'danger', title: 'Sign-in failed', message: msg });
        return {
          ok: false,
          error: msg,
          lockedSeconds: attempt.locked ? attempt.remainingSeconds : undefined,
        };
      }

      if (user.provider === 'google' && (!user.passwordHash || !user.passwordSalt)) {
        const msg = 'This account is linked to Google Sign-In. Please continue with Google.';
        setAuthAlert({ type: 'warning', title: 'Use Google Sign-In', message: msg });
        return { ok: false, error: msg };
      }

      if (!user.passwordHash || !user.passwordSalt) {
        const msg = 'Account credentials are incomplete. Please create a new account.';
        setAuthAlert({ type: 'danger', title: 'Sign-in failed', message: msg });
        return { ok: false, error: msg };
      }

      let matched = false;
      try {
        matched = await verifyPassword(password, user.passwordHash, user.passwordSalt);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to verify password securely.';
        setAuthAlert({ type: 'danger', title: 'Verification error', message: msg });
        return { ok: false, error: msg };
      }

      if (!matched) {
        const attempt = recordFailedAttempt(cleanEmail);
        const msg = attempt.locked
          ? `Too many failed attempts. Sign-in locked for ${attempt.remainingSeconds}s.`
          : `Incorrect password. ${attempt.attemptsLeft} attempt${attempt.attemptsLeft === 1 ? '' : 's'} remaining before temporary lockout.`;
        setAuthAlert({ type: 'danger', title: 'Authentication failed', message: msg });
        return {
          ok: false,
          error: msg,
          lockedSeconds: attempt.locked ? attempt.remainingSeconds : undefined,
        };
      }

      clearFailedAttempts(cleanEmail);
      const nextSession = createSession(user, rememberMe);
      applyUserProfileFromSession(user);
      setSession(nextSession);
      setAuthAlert(null);
      const firstName = user.name.split(' ')[0] || 'there';
      showToast(`Signed in as ${firstName} (verified)`, 'success');
      return { ok: true };
    },
    [applyUserProfileFromSession, showToast]
  );

  const signUpWithPassword = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      confirmPassword: string,
      rememberMe = true
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanName = name.trim();
      const cleanEmail = normalizeEmail(email);

      if (!isValidName(cleanName)) {
        const msg = 'Please enter your full name (2–80 characters).';
        setAuthAlert({ type: 'danger', title: 'Invalid name', message: msg });
        return { ok: false, error: msg };
      }
      if (!isValidEmail(cleanEmail)) {
        const msg = 'Please enter a valid email address.';
        setAuthAlert({ type: 'danger', title: 'Invalid email', message: msg });
        return { ok: false, error: msg };
      }
      const policy = validatePasswordPolicy(password);
      if (!policy.isValid) {
        const missing = policy.rules.filter((r) => !r.passed).map((r) => r.label.toLowerCase());
        const msg = `Password must include: ${missing.join(', ')}.`;
        setAuthAlert({ type: 'danger', title: 'Weak password', message: msg });
        return { ok: false, error: msg };
      }
      if (password !== confirmPassword) {
        const msg = 'Password and confirmation do not match.';
        setAuthAlert({ type: 'danger', title: 'Password mismatch', message: msg });
        return { ok: false, error: msg };
      }
      if (findUserByEmail(cleanEmail)) {
        const msg = 'An account with this email already exists. Please sign in instead.';
        setAuthAlert({ type: 'warning', title: 'Account already exists', message: msg });
        return { ok: false, error: msg };
      }

      try {
        const { hash, salt } = await hashPassword(password);
        const newUser: AuthUser = {
          id: generateId('usr'),
          name: cleanName,
          email: cleanEmail,
          initials: deriveInitials(cleanName, cleanEmail),
          provider: 'password',
          emailVerified: false, // honest: no email server configured
          passwordHash: hash,
          passwordSalt: salt,
          createdAt: new Date().toISOString(),
        };
        upsertUser(newUser);
        clearFailedAttempts(cleanEmail);
        const nextSession = createSession(newUser, rememberMe);
        applyUserProfileFromSession(newUser);
        setSession(nextSession);
        setAuthAlert(null);
        showToast(`Account created & signed in as ${cleanName.split(' ')[0]}`, 'success');
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not create account securely.';
        setAuthAlert({ type: 'danger', title: 'Registration error', message: msg });
        return { ok: false, error: msg };
      }
    },
    [applyUserProfileFromSession, showToast]
  );

  const signInWithGoogle = useCallback(
    (payload: GoogleJwtPayload, rememberMe = true) => {
      const cleanEmail = normalizeEmail(payload.email);
      const displayName =
        payload.name?.trim() ||
        [payload.given_name, payload.family_name].filter(Boolean).join(' ').trim() ||
        cleanEmail.split('@')[0];

      const existing = findUserByEmail(cleanEmail);
      const user: AuthUser = {
        id: existing?.id ?? `google_${payload.sub}`,
        name: displayName,
        email: cleanEmail,
        initials: deriveInitials(displayName, cleanEmail),
        provider: 'google',
        emailVerified: payload.email_verified === true,
        googleSub: payload.sub,
        picture: payload.picture,
        passwordHash: existing?.passwordHash,
        passwordSalt: existing?.passwordSalt,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };

      upsertUser(user);
      clearFailedAttempts(cleanEmail);
      const nextSession = createSession(user, rememberMe);
      applyUserProfileFromSession(user);
      setSession(nextSession);
      setAuthAlert(null);
      showToast(`Google account verified — welcome, ${displayName.split(' ')[0]}!`, 'success');
    },
    [applyUserProfileFromSession, showToast]
  );

  const value: TasklyContextValue = {
    state,
    activePage,
    setActivePage,
    selectedProjectFilter,
    setSelectedProjectFilter,
    tasksStatusFilterPreset,
    setTasksStatusFilterPreset,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    moveTaskStatus,
    addProject,
    updateProject,
    deleteProject,
    updateProfile,
    updateSettings,
    updateNotificationPrefs,
    updatePrivacyPrefs,
    toggleTheme,
    resetDemoData,
    exportDataJson,
    markNotificationRead,
    markAllNotificationsRead,
    unreadNotificationsCount,
    taskModal,
    openCreateTaskModal,
    openEditTaskModal,
    closeTaskModal,
    projectModal,
    openCreateProjectModal,
    openEditProjectModal,
    closeProjectModal,
    searchQuery,
    setSearchQuery,
    toasts,
    showToast,
    dismissToast,
    session,
    isAuthenticated,
    authAlert,
    clearAuthAlert,
    setAuthAlert,
    signInWithPassword,
    signUpWithPassword,
    signInWithGoogle,
    logoutModalOpen,
    requestLogout,
    closeLogoutModal,
    logout,
    getProjectById,
    categories: CATEGORIES,
  };

  return <TasklyContext.Provider value={value}>{children}</TasklyContext.Provider>;
};

export function useTaskly(): TasklyContextValue {
  const ctx = useContext(TasklyContext);
  if (!ctx) throw new Error('useTaskly must be used inside TasklyProvider');
  return ctx;
}

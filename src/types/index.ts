export type PageId =
  | 'dashboard'
  | 'tasks'
  | 'inbox'
  | 'today'
  | 'upcoming'
  | 'calendar'
  | 'projects'
  | 'analytics'
  | 'settings';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';

export type TaskCategory =
  | 'Product'
  | 'Engineering'
  | 'Design'
  | 'Marketing'
  | 'Operations'
  | 'Personal'
  | 'Planning'
  | 'Research';

export type ThemeMode = 'light' | 'dark';

export type DateFormatOption = 'MMM d, yyyy' | 'dd/MM/yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd';

export type TaskViewMode = 'list' | 'kanban' | 'calendar';

export type TaskFilterOption = 'all' | 'pending' | 'in_progress' | 'completed' | 'overdue';

export type TaskSortOption = 'due_date' | 'priority' | 'created_at' | 'alphabetical';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD or ''
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  status: TaskStatus;
  projectId: string | null; // null means Inbox / unassigned
  category: TaskCategory;
  tags: string[];
  subtasks: Subtask[];
  isInboxNew?: boolean;
  createdAt: string; // ISO string
  completedAt?: string; // ISO string
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  deadline: string; // YYYY-MM-DD
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  type: 'completed' | 'created' | 'updated' | 'moved' | 'project_created';
  message: string;
  timestamp: string; // ISO string
  meta?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string; // ISO string
  read: boolean;
  type: 'info' | 'warning' | 'success' | 'danger';
  targetPage?: PageId;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  workspace: string;
  bio: string;
  timezone: string;
  plan: string;
  initials: string;
}

export interface UserSettings {
  theme: ThemeMode;
  compactDensity: boolean;
  defaultPriority: TaskPriority;
  dateFormat: DateFormatOption;
  weekStartsOnMonday: boolean;
  notifications: {
    dueReminders: boolean;
    dailyDigest: boolean;
    projectUpdates: boolean;
    browserAlerts: boolean;
    overdueEscalation: boolean;
  };
  privacy: {
    shareActivity: boolean;
    analyticsTelemetry: boolean;
    publicProfile: boolean;
    twoFactorEnabled: boolean;
  };
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'danger';
}

export interface TasklyState {
  tasks: Task[];
  projects: Project[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  profile: UserProfile;
  settings: UserSettings;
}

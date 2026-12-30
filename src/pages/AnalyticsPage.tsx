import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { TrendingUp, CheckCircle2, Target, Layers } from 'lucide-react';
import { useTaskly } from '../context/TasklyContext';
import { Card, ProgressBar } from '../components/ui';
import { isTaskOverdue } from '../utils/date';

export const AnalyticsPage: React.FC = () => {
  const { state } = useTaskly();
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const isDark = state.settings.theme === 'dark';

  const metrics = useMemo(() => {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.status === 'completed').length;
    const pending = total - completed;
    const overdue = state.tasks.filter((t) => isTaskOverdue(t)).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const onTimeRate =
      pending + completed > 0
        ? Math.max(0, Math.round(((total - overdue) / total) * 100))
        : 100;
    return { total, completed, pending, overdue, completionRate, onTimeRate };
  }, [state.tasks]);

  const weeklyData = useMemo(
    () =>
      [
        { label: 'Mon', completed: 4, pending: 3 },
        { label: 'Tue', completed: 6, pending: 2 },
        { label: 'Wed', completed: 5, pending: 4 },
        { label: 'Thu', completed: 7, pending: 3 },
        { label: 'Fri', completed: 6, pending: 2 },
        { label: 'Sat', completed: 3, pending: 2 },
        { label: 'Sun', completed: 4, pending: 1 },
      ],
    []
  );

  const monthlyData = useMemo(
    () =>
      [
        { label: 'Wk 1', completed: 19, pending: 8 },
        { label: 'Wk 2', completed: 24, pending: 9 },
        { label: 'Wk 3', completed: 21, pending: 6 },
        { label: 'Wk 4', completed: 28, pending: 7 },
      ],
    []
  );

  const trendData = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => {
        const d = subDays(new Date(), 13 - i);
        const curve = [3, 5, 4, 6, 7, 5, 8, 6, 9, 7, 10, 8, 9, 11];
        return {
          date: format(d, 'MMM d'),
          score: curve[i],
        };
      }),
    []
  );

  const priorityData = useMemo(() => {
    const counts = {
      Urgent: state.tasks.filter((t) => t.priority === 'urgent').length,
      High: state.tasks.filter((t) => t.priority === 'high').length,
      Medium: state.tasks.filter((t) => t.priority === 'medium').length,
      Low: state.tasks.filter((t) => t.priority === 'low').length,
    };
    return [
      { name: 'Urgent', value: counts.Urgent, color: '#EF4444' },
      { name: 'High', value: counts.High, color: '#F59E0B' },
      { name: 'Medium', value: counts.Medium, color: '#2563EB' },
      { name: 'Low', value: counts.Low, color: '#94A3B8' },
    ];
  }, [state.tasks]);

  const projectProgress = useMemo(
    () =>
      state.projects.map((p) => {
        const list = state.tasks.filter((t) => t.projectId === p.id);
        const done = list.filter((t) => t.status === 'completed').length;
        const pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
        return {
          id: p.id,
          name: p.name,
          color: p.color,
          completed: done,
          total: list.length,
          pct,
        };
      }),
    [state.projects, state.tasks]
  );

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#293548' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderColor: isDark ? '#293548' : '#E2E8F0',
    borderRadius: 10,
    fontSize: 12,
    color: isDark ? '#F8FAFC' : '#0F172A',
  };

  const activeBarData = period === 'weekly' ? weeklyData : monthlyData;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
            Productivity Analytics
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Track velocity, priority balance, completion rates, and project momentum.
          </p>
        </div>

        <div className="inline-flex rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] p-1 self-start">
          {(['weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-[7px] px-3.5 py-1.5 text-[12.5px] font-medium capitalize transition-colors ${
                period === p
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Completion Rate',
            value: `${metrics.completionRate}%`,
            sub: `${metrics.completed} of ${metrics.total} tasks`,
            icon: CheckCircle2,
            color: '#16A34A',
            bg: 'var(--success-bg)',
          },
          {
            label: 'On-Time Rate',
            value: `${metrics.onTimeRate}%`,
            sub: `${metrics.overdue} overdue currently`,
            icon: Target,
            color: '#2563EB',
            bg: 'var(--primary-light)',
          },
          {
            label: 'Velocity Score',
            value: '8.4',
            sub: '+14% vs prior period',
            icon: TrendingUp,
            color: '#3B82F6',
            bg: 'var(--info-bg)',
          },
          {
            label: 'Active Projects',
            value: state.projects.length,
            sub: 'Tracked milestones',
            icon: Layers,
            color: '#F59E0B',
            bg: 'var(--warning-bg)',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                    {card.label}
                  </p>
                  <p className="mt-2 text-[26px] font-semibold text-[var(--text-primary)] tabular-nums leading-none">
                    {card.value}
                  </p>
                  <p className="mt-2 text-[11.5px] text-[var(--text-muted)]">{card.sub}</p>
                </div>
                <div
                  className="flex h-9.5 w-9.5 items-center justify-center rounded-[10px]"
                  style={{ backgroundColor: card.bg, color: card.color }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Completed vs Pending */}
        <Card className="lg:col-span-2 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                {period === 'weekly' ? 'Weekly' : 'Monthly'} Productivity — Completed vs Pending
              </h3>
              <p className="text-[12.5px] text-[var(--text-secondary)]">
                Side-by-side output comparison
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />
                Pending
              </span>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeBarData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 12 }} width={30} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="completed" name="Completed" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="pending" name="Pending" fill="#F59E0B" fillOpacity={0.85} radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Priority Distribution */}
        <Card className="p-5 flex flex-col">
          <div className="mb-2">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Priority Distribution
            </h3>
            <p className="text-[12.5px] text-[var(--text-secondary)]">
              Breakdown across all {metrics.total} tasks
            </p>
          </div>
          <div className="h-[190px] w-full my-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={74}
                  paddingAngle={3}
                  stroke="none"
                >
                  {priorityData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-color)]">
            {priorityData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-[12px] px-1">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Charts Row: Productivity Trends + Project Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="mb-4">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Productivity Trends
            </h3>
            <p className="text-[12.5px] text-[var(--text-secondary)]">
              Rolling 14-day focus & completion momentum
            </p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="tasklyBlueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 11 }} interval={2} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 12 }} width={28} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Tasks Completed Index"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#tasklyBlueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Project Progress
            </h3>
            <p className="text-[12.5px] text-[var(--text-secondary)]">
              Completion percentages across active projects
            </p>
          </div>
          <div className="space-y-4 flex-1">
            {projectProgress.map((proj) => (
              <div key={proj.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-2 font-medium text-[var(--text-primary)] truncate">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: proj.color }}
                    />
                    <span className="truncate">{proj.name}</span>
                  </span>
                  <span className="shrink-0 text-[12px] font-semibold text-[var(--text-secondary)] tabular-nums">
                    {proj.completed}/{proj.total} · {proj.pct}%
                  </span>
                </div>
                <ProgressBar value={proj.pct} color={proj.color} height={7} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Sun,
  FolderKanban,
  Menu,
} from 'lucide-react';
import type { PageId } from '../../types';
import { useTaskly } from '../../context/TasklyContext';

interface MobileBottomNavProps {
  onOpenMore: () => void;
}

const ITEMS: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenMore }) => {
  const { activePage, setActivePage } = useTaskly();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 md:hidden border-t border-[var(--border-color)] bg-[var(--bg-sidebar)]/95 backdrop-blur-md">
      <div className="grid grid-cols-5 h-15">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors ${
                active ? 'text-[#2563EB] dark:text-[#60A5FA]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={onOpenMore}
          className="flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium text-[var(--text-muted)]"
        >
          <Menu className="h-[19px] w-[19px]" />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
};

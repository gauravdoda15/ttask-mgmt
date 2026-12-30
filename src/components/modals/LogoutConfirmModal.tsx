import React from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { Modal, Button } from '../ui';
import { useTaskly } from '../../context/TasklyContext';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const { session } = useTaskly();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sign out of Taskly?"
      subtitle="Your current session will end and you will be returned to the sign-in screen."
      maxWidth="max-w-[430px]"
    >
      <div className="space-y-5">
        {session && (
          <div className="flex items-center gap-3 rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-elevated)]/60 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#172554] text-[12px] font-semibold text-white">
              {session.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                {session.name}
              </p>
              <p className="truncate text-[12px] text-[var(--text-muted)]">{session.email}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[10.5px] font-semibold text-[#16A34A]">
              <ShieldCheck className="h-3 w-3" />
              {session.provider === 'google' ? 'Google' : 'Verified'}
            </span>
          </div>
        )}

        <p className="text-[12.5px] text-[var(--text-secondary)]">
          All tasks, projects, and preferences remain saved locally in this browser.
        </p>

        <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-color)] pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onClose();
              onConfirm();
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    </Modal>
  );
};

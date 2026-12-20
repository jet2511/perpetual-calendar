import { Cloud } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { SyncStatus } from '../../lib/sync/types';

interface AuthButtonProps {
  user: User | null;
  syncStatus: SyncStatus;
  onClick: () => void;
}

const DOT_CLASS: Record<SyncStatus, string> = {
  none: 'bg-[var(--text-secondary)]/50',
  syncing: 'bg-amber-500 animate-pulse',
  synced: 'bg-emerald-500',
  error: 'bg-[var(--accent-vermilion)]',
};

export function AuthButton({ user, syncStatus, onClick }: AuthButtonProps) {
  const initial = (user?.displayName || user?.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={user ? 'Tài khoản và đồng bộ đám mây' : 'Đăng nhập đồng bộ Google'}
      title={user ? user.displayName || user.email || 'Tài khoản' : 'Đăng nhập Google'}
      className="relative flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-2.5 text-[var(--text-secondary)] transition-[border-color,color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:text-[var(--text-primary)] active:scale-95 cursor-pointer"
    >
      {user ? (
        <>
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-vermilion)] text-xs font-semibold text-[var(--text-on-accent)]">
              {initial}
            </span>
          )}
          <span
            aria-hidden="true"
            className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full ring-2 ring-[var(--bg-paper)] ${DOT_CLASS[syncStatus]}`}
          />
        </>
      ) : (
        <Cloud className="h-4 w-4" />
      )}
    </button>
  );
}

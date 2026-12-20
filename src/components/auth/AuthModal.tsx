import { useEffect, useRef } from 'react';
import { Cloud, CloudOff, Loader2, LogOut, RefreshCw, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { SyncStatus } from '../../lib/sync/types';

interface AuthModalProps {
  user: User | null;
  configured: boolean;
  loading: boolean;
  error: string | null;
  syncStatus: SyncStatus;
  lastSyncedAt: Date | null;
  onClose: () => void;
  onSignInGoogle: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onSyncNow: () => void;
  onClearError: () => void;
}

const SYNC_LABEL: Record<SyncStatus, string> = {
  none: 'Chưa kết nối',
  syncing: 'Đang đồng bộ...',
  synced: 'Đã đồng bộ',
  error: 'Lỗi đồng bộ',
};

const SYNC_BADGE_CLASS: Record<SyncStatus, string> = {
  none: 'bg-[var(--bg-muted)] text-[var(--text-secondary)]',
  syncing: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  synced: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  error: 'bg-[var(--accent-vermilion)]/15 text-[var(--accent-vermilion)]',
};

export function AuthModal({
  user,
  configured,
  loading,
  error,
  syncStatus,
  lastSyncedAt,
  onClose,
  onSignInGoogle,
  onSignOut,
  onSyncNow,
  onClearError,
}: AuthModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogPanelRef.current) {
        const focusables = dialogPanelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleGoogleSignIn = async () => {
    const ok = await onSignInGoogle();
    if (ok) onClose();
  };

  const handleSignOut = async () => {
    await onSignOut();
    onClose();
  };

  const initial = (user?.displayName || user?.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogPanelRef}
        className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id="auth-modal-title" className="font-display text-lg font-bold">
            {user ? 'Tài khoản & Đồng bộ' : 'Đăng nhập đám mây'}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ tài khoản"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start justify-between gap-2 rounded-xl border border-[var(--accent-vermilion)]/30 bg-[var(--accent-vermilion)]/10 px-3 py-2.5 text-xs text-[var(--accent-vermilion)]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={onClearError}
              aria-label="Ẩn thông báo lỗi"
              className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {!user ? (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Đăng nhập Google để đồng bộ <strong>Sự Kiện Âm lịch</strong>,{' '}
              <strong>Ghi Chú</strong> và giao diện giữa máy tính và điện thoại.
            </p>

            {!configured ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-3 text-xs text-[var(--text-secondary)]">
                <CloudOff className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bronze)]" />
                <span>
                  Chưa cấu hình biến môi trường Firebase (<code>VITE_FIREBASE_*</code>). Ứng dụng
                  vẫn hoạt động offline bình thường trên thiết bị này.
                </span>
              </div>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--accent-vermilion)] px-4 py-2.5 text-sm font-semibold text-[var(--text-on-accent)] shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Cloud className="h-4 w-4" />
                )}
                <span>Tiếp tục với Google</span>
              </button>
            )}

            <p className="text-center text-xs text-[var(--text-secondary)]">
              Dữ liệu hiện có trên thiết bị sẽ được tự động gộp an toàn khi đăng nhập.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-vermilion)] text-base font-bold text-[var(--text-on-accent)]">
                  {initial}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {user.displayName || 'Người dùng Google'}
                </p>
                <p className="truncate text-xs text-[var(--text-secondary)]">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs" aria-live="polite">
              <span className="text-[var(--text-secondary)]">Trạng thái đồng bộ</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${SYNC_BADGE_CLASS[syncStatus]}`}
              >
                {syncStatus === 'syncing' && <Loader2 className="h-3 w-3 animate-spin" />}
                {SYNC_LABEL[syncStatus]}
              </span>
            </div>

            {lastSyncedAt && (
              <p className="text-xs text-[var(--text-secondary)]">
                Lần cuối: {lastSyncedAt.toLocaleTimeString('vi-VN')}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncStatus === 'syncing'}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-bronze)] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                <span>Đồng bộ ngay</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-vermilion)]/35 bg-[var(--accent-vermilion)]/10 px-3 py-2 text-sm font-medium text-[var(--accent-vermilion)] transition-colors hover:bg-[var(--accent-vermilion)]/15 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Đăng xuất</span>
              </button>
            </div>

            <p className="text-center text-xs text-[var(--text-secondary)]">
              Khi đăng xuất, dữ liệu cục bộ trên thiết bị này vẫn được giữ nguyên.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

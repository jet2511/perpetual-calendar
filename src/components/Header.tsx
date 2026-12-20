import { Calendar, ArrowLeftRight, Bell, Moon, Sun, Compass, Sparkles } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { SyncStatus } from '../lib/sync/types';
import { AuthButton } from './auth/AuthButton';

export type AppTab = 'calendar' | 'auspicious' | 'converter' | 'events';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  eventCount: number;
  user: User | null;
  syncStatus: SyncStatus;
  onOpenAuth: () => void;
}

const TABS: { id: AppTab; label: string; icon: typeof Calendar }[] = [
  { id: 'calendar', label: 'Lịch Vạn Niên', icon: Calendar },
  { id: 'auspicious', label: 'Xem Ngày', icon: Sparkles },
  { id: 'converter', label: 'Đổi Ngày', icon: ArrowLeftRight },
  { id: 'events', label: 'Sự Kiện', icon: Bell },
];

export function Header({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  eventCount,
  user,
  syncStatus,
  onOpenAuth,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent-bronze)]/50 bg-[var(--accent-vermilion)] text-[#faf6ef] shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight sm:text-xl">
              Lịch Vạn Niên
            </h1>
            <p className="hidden text-xs text-[var(--text-secondary)] sm:block">
              Chuẩn Âm lịch Việt Nam (UTC+7)
            </p>
          </div>
        </div>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 rounded-xl bg-[var(--bg-muted)] p-1 md:grid md:grid-cols-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[40px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.id === 'events' && eventCount > 0 && (
                  <span className="tabular-nums rounded-full bg-[var(--accent-vermilion)]/15 px-2 py-0.5 text-xs font-semibold text-[var(--accent-vermilion)]">
                    {eventCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <AuthButton user={user} syncStatus={syncStatus} onClick={onOpenAuth} />
          <button
            onClick={onToggleTheme}
            aria-label="Đổi giao diện sáng/tối"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-secondary)] transition-[border-color,color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:text-[var(--text-primary)] active:scale-95 cursor-pointer"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}

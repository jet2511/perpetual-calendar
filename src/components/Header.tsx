import { Calendar, ArrowLeftRight, Bell, Moon, Sun } from 'lucide-react';

export type AppTab = 'calendar' | 'converter' | 'events';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  eventCount: number;
}

const TABS: { id: AppTab; label: string; icon: typeof Calendar }[] = [
  { id: 'calendar', label: 'Lịch Vạn Niên', icon: Calendar },
  { id: 'converter', label: 'Đổi Ngày', icon: ArrowLeftRight },
  { id: 'events', label: 'Sự Kiện', icon: Bell },
];

export function Header({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  eventCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--accent-bronze)]/50 bg-[var(--accent-vermilion)] text-[#faf6ef] font-serif-display text-lg font-bold shadow-sm">
            陰
          </div>
          <div>
            <h1 className="font-serif-display text-lg font-bold tracking-tight sm:text-xl">
              Lịch Vạn Niên
            </h1>
            <p className="hidden text-xs text-[var(--text-secondary)] sm:block">
              Chuẩn Âm lịch Việt Nam (UTC+7)
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 rounded-xl bg-[var(--bg-muted)] p-1 md:flex">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.id === 'events' && eventCount > 0 && (
                  <span className="rounded-full bg-[var(--accent-vermilion)]/15 px-1.5 py-0.5 text-xs font-semibold text-[var(--accent-vermilion)]">
                    {eventCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          onClick={onToggleTheme}
          aria-label="Đổi giao diện sáng/tối"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}

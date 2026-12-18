import { Calendar, ArrowLeftRight, Bell, Sparkles } from 'lucide-react';
import { AppTab } from './Header';

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  eventCount: number;
}

export function BottomNav({ activeTab, onTabChange, eventCount }: BottomNavProps) {
  const items: { id: AppTab; label: string; icon: typeof Calendar }[] = [
    { id: 'calendar', label: 'Lịch', icon: Calendar },
    { id: 'auspicious', label: 'Xem ngày', icon: Sparkles },
    { id: 'converter', label: 'Đổi ngày', icon: ArrowLeftRight },
    { id: 'events', label: 'Sự kiện', icon: Bell },
  ];

  return (
    <nav
      aria-label="Điều hướng di động"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            aria-current={active ? 'page' : undefined}
            className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-[color,transform] duration-150 active:scale-95 ${
              active ? 'text-[var(--accent-vermilion)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            <span className="relative">
              <Icon className="h-5 w-5" />
              {item.id === 'events' && eventCount > 0 && (
                <span className="tabular-nums absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent-vermilion)] px-1 text-[11px] font-bold leading-none text-white">
                  {eventCount}
                </span>
              )}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

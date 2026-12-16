import { Calendar, ArrowLeftRight, Bell } from 'lucide-react';
import { AppTab } from './Header';

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  eventCount: number;
}

export function BottomNav({ activeTab, onTabChange, eventCount }: BottomNavProps) {
  const items: { id: AppTab; label: string; icon: typeof Calendar }[] = [
    { id: 'calendar', label: 'Lịch', icon: Calendar },
    { id: 'converter', label: 'Đổi ngày', icon: ArrowLeftRight },
    { id: 'events', label: 'Sự kiện', icon: Bell },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors duration-150 ${
              active ? 'text-[var(--accent-vermilion)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
            {item.id === 'events' && eventCount > 0 && (
              <span className="tabular-nums absolute top-1.5 right-[26%] rounded-full bg-[var(--accent-vermilion)] px-1.5 text-[10px] font-bold text-white">
                {eventCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

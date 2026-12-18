import { useCallback, useEffect, useMemo, useState } from 'react';
import { EventOccurrence } from '../lib/events/types';
import { toIsoDate } from '../lib/lunar';
import {
  getDueReminders,
  loadNotificationSettings,
  saveNotificationSettings,
} from '../lib/notifications/reminder';

export function useReminders(upcomingOccurrences: EventOccurrence[]) {
  const [settings, setSettings] = useState(() => loadNotificationSettings());
  const [dismissedBanner, setDismissedBanner] = useState(false);

  const dueReminders = useMemo(
    () => getDueReminders(upcomingOccurrences),
    [upcomingOccurrences]
  );

  const isSupported = typeof window !== 'undefined' && 'Notification' in window;
  const permission = isSupported ? Notification.permission : 'denied';

  useEffect(() => {
    saveNotificationSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!settings.enabled || !isSupported || Notification.permission !== 'granted') return;
    if (dueReminders.length === 0) return;

    const todayIso = toIsoDate(new Date());
    if (settings.lastNotifiedIso === todayIso) return;

    const first = dueReminders[0];
    const body =
      dueReminders.length === 1
        ? `${first.event.title} (${first.daysUntil === 0 ? 'Hôm nay' : `còn ${first.daysUntil} ngày`})`
        : `Có ${dueReminders.length} sự kiện sắp đến hạn (gần nhất: ${first.event.title}).`;

    const notify = async () => {
      try {
        new Notification('Nhắc nhở Lịch Vạn Niên', {
          body,
          icon: '/icon.svg',
        });
        setSettings((prev) => ({ ...prev, lastNotifiedIso: todayIso }));
      } catch {
        // Fallback for mobile PWA environments requiring ServiceWorkerRegistration.showNotification
        if ('serviceWorker' in navigator) {
          try {
            const reg = await navigator.serviceWorker.ready;
            await reg.showNotification('Nhắc nhở Lịch Vạn Niên', {
              body,
              icon: '/icon.svg',
            });
            setSettings((prev) => ({ ...prev, lastNotifiedIso: todayIso }));
          } catch {
            // Ignore environments where notifications are blocked at OS/browser level
          }
        }
      }
    };
    void notify();
  }, [settings.enabled, settings.lastNotifiedIso, dueReminders, isSupported]);

  const dismissBanner = useCallback(() => {
    setDismissedBanner(true);
  }, []);

  const toggleNotifications = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (!isSupported) {
      return { ok: false, message: 'Trình duyệt không hỗ trợ thông báo đẩy.' };
    }
    let currentPerm = Notification.permission;
    if (settings.enabled && currentPerm === 'granted') {
      setSettings((prev) => ({ ...prev, enabled: false }));
      return { ok: true, message: 'Đã tắt thông báo trình duyệt.' };
    }
    if (currentPerm === 'default') {
      currentPerm = await Notification.requestPermission();
    }
    if (currentPerm !== 'granted') {
      setSettings((prev) => (prev.enabled ? { ...prev, enabled: false } : prev));
      return {
        ok: false,
        message: 'Trình duyệt chưa cấp quyền thông báo. Bạn vẫn sẽ thấy nhắc nhở trong ứng dụng.',
      };
    }
    setSettings((prev) => ({ ...prev, enabled: true }));
    return { ok: true, message: 'Đã bật thông báo nhắc sự kiện.' };
  }, [isSupported, settings.enabled]);

  return {
    dueReminders,
    notificationsEnabled: settings.enabled && permission === 'granted',
    isNotificationSupported: isSupported,
    dismissedBanner,
    dismissBanner,
    toggleNotifications,
  };
}

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { api } from "@/lib/api";
import { getToken, roleFromPath } from "@/lib/session";

export interface Notification {
  id: string;
  type: "success" | "warning" | "info" | "error";
  title: string;
  message: string;
  fromUser: string;
  targetRole: string;
  toUser: string;
  isRead: boolean;
  priority: "normal" | "urgent" | "emergency";
  createdAt: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string | number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const role = roleFromPath(useLocation().pathname);
  const active = !!role && role !== "patient";

  const fetchNotifications = useCallback(async () => {
    if (!active || !role || !getToken(role)) return setNotifications([]);
    try {
      setNotifications(await api.getNotifications());
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  }, [active, role]);

  // Ask again every 15 seconds while a staff portal is open.
  useEffect(() => {
    fetchNotifications();
    if (!active) return;
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [active, fetchNotifications]);

  const markAsRead = useCallback(async (id: string | number) => {
    setNotifications((prev) => prev.map((n) => (String(n.id) === String(id) ? { ...n, isRead: true } : n)));
    await api.markNotificationRead(id).catch(fetchNotifications);
  }, [fetchNotifications]);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await api.markAllNotificationsRead().catch(fetchNotifications);
  }, [fetchNotifications]);

  const clearAll = useCallback(async () => {
    setNotifications([]);
    await api.clearNotifications().catch(fetchNotifications);
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, fetchNotifications, clearAll }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}

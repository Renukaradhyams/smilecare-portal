import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface Notification {
  id: string;
  type: "success" | "warning" | "info" | "error";
  title: string;
  message: string;
  from: string;
  timestamp: Date;
  read: boolean;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (n: Omit<Notification, "id" | "timestamp" | "read">) => void;
  markAsRead: (id: string) => void;
  markAllRead: () => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

const initialNotifications: Notification[] = [
  { id: "n1", type: "info", title: "New Appointment", message: "Rahul Mehta booked for Braces Consultation at 09:30 AM", from: "Receptionist", timestamp: new Date(Date.now() - 300000), read: false },
  { id: "n2", type: "success", title: "Treatment Completed", message: "Dr. Anita Desai completed Dental Implant for Amit Singh", from: "Doctor", timestamp: new Date(Date.now() - 600000), read: false },
  { id: "n3", type: "warning", title: "Appointment Rescheduled", message: "Sneha Patel's appointment moved to 02:30 PM", from: "Receptionist", timestamp: new Date(Date.now() - 1200000), read: true },
  { id: "n4", type: "info", title: "New Patient Registered", message: "Priya Verma has been added to the system", from: "Staff", timestamp: new Date(Date.now() - 1800000), read: true },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

  const addNotification = useCallback((n: Omit<Notification, "id" | "timestamp" | "read">) => {
    setNotifications((prev) => [
      { ...n, id: `n-${Date.now()}`, timestamp: new Date(), read: false },
      ...prev,
    ]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => setNotifications([]), []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, markAllRead, clearAll }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}

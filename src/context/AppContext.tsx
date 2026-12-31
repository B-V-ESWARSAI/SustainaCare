import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AlertRecord,
  Device,
  ExportRecord,
  UserRecord,
  UserRole,
} from '../types/sustainacare';
import {
  INITIAL_ALERTS,
  INITIAL_DEVICES,
  INITIAL_EXPORTS,
} from '../data/mockData';
import { DEMO_USERS, ROLE_MATRIX } from '../data/rbac';

export type ThemeMode = 'light' | 'dark';
export type GlobalSimState =
  | 'normal'
  | 'loading'
  | 'backend-unavailable'
  | 'maintenance'
  | 'empty-devices';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

interface AppContextValue {
  user: UserRecord | null;
  sessionExpired: boolean;
  setSessionExpired: (expired: boolean) => void;
  loginWithEmail: (email: string) => boolean;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  devices: Device[];
  authorizedDevices: Device[];
  alerts: AlertRecord[];
  authorizedAlerts: AlertRecord[];
  acknowledgeAlert: (alertId: string, note: string) => void;
  markAlertViewed: (alertId: string) => void;
  exportsList: ExportRecord[];
  addExportRecord: (record: Omit<ExportRecord, 'id' | 'requestedAt'>) => void;
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  simState: GlobalSimState;
  setSimState: (s: GlobalSimState) => void;
  lastSyncTime: string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserRecord | null>(DEMO_USERS.clinical);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [devices] = useState<Device[]>(INITIAL_DEVICES);
  const [alerts, setAlerts] = useState<AlertRecord[]>(INITIAL_ALERTS);
  const [exportsList, setExportsList] = useState<ExportRecord[]>(INITIAL_EXPORTS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [simState, setSimState] = useState<GlobalSimState>('normal');
  const [lastSyncTime] = useState('2026-12-15 21:03:50 IST');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const showToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loginAsRole = (role: UserRole) => {
    setUser(DEMO_USERS[role]);
    setSessionExpired(false);
    showToast({
      type: 'success',
      title: 'Signed in',
      message: `Authorized as ${ROLE_MATRIX[role].label}.`,
    });
  };

  const loginWithEmail = (email: string): boolean => {
    const normalized = email.trim().toLowerCase();
    const matched = Object.values(DEMO_USERS).find(
      (u) => u.email.toLowerCase() === normalized
    );
    if (matched) {
      setUser(matched);
      setSessionExpired(false);
      showToast({
        type: 'success',
        title: 'Authentication verified',
        message: `Welcome, ${matched.name} (${ROLE_MATRIX[matched.role].shortLabel}).`,
      });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setSessionExpired(false);
  };

  const authorizedDevices = React.useMemo(() => {
    if (!user || simState === 'empty-devices') return [];
    return devices.filter((d) => user.assignedDeviceIds.includes(d.id));
  }, [user, devices, simState]);

  const authorizedAlerts = React.useMemo(() => {
    if (!user) return [];
    return alerts.filter((a) => {
      const deviceMatch = user.assignedDeviceIds.includes(a.deviceId);
      if (!deviceMatch) return false;
      if (user.role === 'technical') return a.isTechnical;
      return true;
    });
  }, [user, alerts]);

  const markAlertViewed = (alertId: string) => {
    if (!user) return;
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id !== alertId) return a;
        if (a.lifecycleState === 'Delivered' || a.lifecycleState === 'Generated') {
          return {
            ...a,
            lifecycleState: 'Viewed',
            viewedBy: user.name,
            viewedAt: '2026-12-15 21:04:10 IST',
          };
        }
        return a;
      })
    );
  };

  const acknowledgeAlert = (alertId: string, note: string) => {
    if (!user) return;
    if (!ROLE_MATRIX[user.role].permissions.acknowledgeAlerts) {
      showToast({
        type: 'error',
        title: 'Permission denied',
        message: 'Your role is not authorized to acknowledge alerts.',
      });
      return;
    }
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              lifecycleState: 'Acknowledged',
              acknowledgedBy: user.name,
              acknowledgedAt: '2026-12-15 21:04:15 IST',
              acknowledgementNote: note || 'Acknowledged via SustainaCare Web Console.',
            }
          : a
      )
    );
    showToast({
      type: 'success',
      title: 'Alert acknowledged',
      message: `${alertId} marked Acknowledged. Underlying device fault (if any) remains tracked until resolved.`,
    });
  };

  const addExportRecord = (record: Omit<ExportRecord, 'id' | 'requestedAt'>) => {
    const newRec: ExportRecord = {
      ...record,
      id: `EXP-${Math.floor(302 + Math.random() * 90)}`,
      requestedAt: '2026-12-15 21:04:20 IST',
    };
    setExportsList((prev) => [newRec, ...prev]);
    showToast({
      type: 'success',
      title: 'Export generated',
      message: `${record.reportType} (${record.format}) is ready for download.`,
    });
  };

  return (
    <AppContext.Provider
      value={{
        user,
        sessionExpired,
        setSessionExpired,
        loginWithEmail,
        loginAsRole,
        logout,
        theme,
        toggleTheme,
        devices,
        authorizedDevices,
        alerts,
        authorizedAlerts,
        acknowledgeAlert,
        markAlertViewed,
        exportsList,
        addExportRecord,
        toasts,
        showToast,
        dismissToast,
        simState,
        setSimState,
        lastSyncTime,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

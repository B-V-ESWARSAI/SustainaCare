import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AlertItem,
  AuthUser,
  DeviceRecord,
  FacilityRecord,
  FamilyPatientLink,
  FamilySharingScope,
  ManagedUserRecord,
  PatientDeviceAssociation,
  PatientRecord,
  PatientStaffAssignment,
  RoleId,
} from '../../types/domain';
import { mockAuthService, type OAuthProvider } from '../../services/auth/authService';
import {
  DEMO_ALERTS,
  DEMO_DEVICE_ASSOCIATIONS,
  DEMO_DEVICES,
  DEMO_FACILITIES,
  DEMO_FAMILY_LINKS,
  DEMO_MANAGED_USERS,
  DEMO_PATIENTS,
  DEMO_PERSONAS,
  DEMO_STAFF_ASSIGNMENTS,
} from '../../services/device/mockDataset';
import { hasPermission } from '../../permissions/access-control';
import {
  type AuditLogEntry,
  createAuditEntry,
  INITIAL_AUDIT_LOGS,
} from '../../services/audit/auditService';

export type ThemeMode = 'light' | 'dark';
export type DemoViewState = 'normal' | 'loading' | 'offline' | 'error' | 'empty';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  sessionExpired: boolean;
  setSessionExpired: (v: boolean) => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signInWithOAuth: (provider: OAuthProvider) => Promise<string | null>;
  switchDemoRole: (role: RoleId) => void;
  signOut: () => Promise<void>;
  theme: ThemeMode;
  toggleTheme: () => void;
  demoState: DemoViewState;
  setDemoState: (s: DemoViewState) => void;
  toasts: ToastItem[];
  pushToast: (t: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  managedUsers: ManagedUserRecord[];
  setManagedUsers: React.Dispatch<React.SetStateAction<ManagedUserRecord[]>>;
  facilities: FacilityRecord[];
  setFacilities: React.Dispatch<React.SetStateAction<FacilityRecord[]>>;
  patients: PatientRecord[];
  setPatients: React.Dispatch<React.SetStateAction<PatientRecord[]>>;
  devices: DeviceRecord[];
  setDevices: React.Dispatch<React.SetStateAction<DeviceRecord[]>>;
  staffAssignments: PatientStaffAssignment[];
  setStaffAssignments: React.Dispatch<React.SetStateAction<PatientStaffAssignment[]>>;
  deviceAssociations: PatientDeviceAssociation[];
  setDeviceAssociations: React.Dispatch<React.SetStateAction<PatientDeviceAssociation[]>>;
  familyLinks: FamilyPatientLink[];
  toggleFamilyLinkStatus: (linkId: string) => void;
  updateFamilyScopes: (linkId: string, scopes: FamilySharingScope) => void;
  alerts: AlertItem[];
  acknowledgeAlert: (alertId: string) => void;
  auditLogs: AuditLogEntry[];
  recordAudit: (
    params: Omit<AuditLogEntry, 'id' | 'timestamp' | 'userId' | 'userName' | 'role'>
  ) => void;
  unreadNotificationsCount: number;
  selectedIds: {
    facilityId: string | null;
    patientId: string | null;
    deviceId: string | null;
  };
  setSelectedIds: React.Dispatch<
    React.SetStateAction<{
      facilityId: string | null;
      patientId: string | null;
      deviceId: string | null;
    }>
  >;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{
  initialUser?: AuthUser | null;
  initialFamilyLinks?: FamilyPatientLink[];
  children: React.ReactNode;
}> = ({
  initialUser = null,
  initialFamilyLinks = DEMO_FAMILY_LINKS,
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [demoState, setDemoState] = useState<DemoViewState>('normal');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [managedUsers, setManagedUsers] = useState<ManagedUserRecord[]>(DEMO_MANAGED_USERS);
  const [facilities, setFacilities] = useState<FacilityRecord[]>(DEMO_FACILITIES);
  const [patients, setPatients] = useState<PatientRecord[]>(DEMO_PATIENTS);
  const [devices, setDevices] = useState<DeviceRecord[]>(DEMO_DEVICES);
  const [staffAssignments, setStaffAssignments] =
    useState<PatientStaffAssignment[]>(DEMO_STAFF_ASSIGNMENTS);
  const [deviceAssociations, setDeviceAssociations] =
    useState<PatientDeviceAssociation[]>(DEMO_DEVICE_ASSOCIATIONS);
  const [familyLinks, setFamilyLinks] = useState<FamilyPatientLink[]>(initialFamilyLinks);
  const [alerts, setAlerts] = useState<AlertItem[]>(DEMO_ALERTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [selectedIds, setSelectedIds] = useState<{
    facilityId: string | null;
    patientId: string | null;
    deviceId: string | null;
  }>({ facilityId: null, patientId: null, deviceId: null });

  const recordAudit = (
    params: Omit<AuditLogEntry, 'id' | 'timestamp' | 'userId' | 'userName' | 'role'>
  ) => {
    setAuditLogs((prev) => [createAuditEntry(user, params), ...prev]);
  };

  const unreadNotificationsCount = alerts.filter((a) => a.status === 'Active').length;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  const pushToast = (t: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const signIn = async (email: string, password: string): Promise<string | null> => {
    const res = await mockAuthService.signIn({ email, password });
    if (!res.ok || !res.data) {
      return res.error?.message ?? 'Authentication failed.';
    }
    setUser(res.data);
    setSessionExpired(false);
    pushToast({
      type: 'success',
      title: 'Signed in (Demo)',
      message: `Authenticated as ${res.data.name}.`,
    });
    return null;
  };

  const signInWithOAuth = async (provider: OAuthProvider): Promise<string | null> => {
    const res = await mockAuthService.signInWithOAuth(provider);
    if (!res.ok || !res.data) {
      return res.error?.message ?? 'OAuth authentication failed.';
    }
    setUser(res.data);
    setSessionExpired(false);
    pushToast({
      type: 'info',
      title: `Simulated ${provider === 'google' ? 'Google' : 'Outlook'} OAuth (Demo)`,
      message: `Signed in as ${res.data.name}. Configure backend OIDC for production.`,
    });
    return null;
  };

  const switchDemoRole = (role: RoleId) => {
    const persona = DEMO_PERSONAS[role] ?? DEMO_PERSONAS.unknown;
    setUser(persona);
    setSessionExpired(false);
  };

  const signOut = async () => {
    await mockAuthService.signOut();
    setUser(null);
    setSessionExpired(false);
  };

  const toggleFamilyLinkStatus = (linkId: string) => {
    if (!hasPermission(user, 'family.access.manage')) {
      pushToast({
        type: 'error',
        title: 'Permission Denied',
        message: 'You are not authorized to modify family sharing links.',
      });
      return;
    }
    setFamilyLinks((prev) =>
      prev.map((l) =>
        l.id === linkId ? { ...l, status: l.status === 'Active' ? 'Revoked' : 'Active' } : l
      )
    );
    pushToast({
      type: 'success',
      title: 'Family Access Updated',
      message: 'Family sharing status updated and logged for audit.',
    });
  };

  const updateFamilyScopes = (linkId: string, scopes: FamilySharingScope) => {
    if (!hasPermission(user, 'family.access.manage')) return;
    setFamilyLinks((prev) =>
      prev.map((l) => (l.id === linkId ? { ...l, sharedScopes: scopes } : l))
    );
  };

  const acknowledgeAlert = (alertId: string) => {
    if (!user || !hasPermission(user, 'alerts.acknowledge')) {
      pushToast({
        type: 'error',
        title: 'Permission Denied',
        message: 'Your role is not authorized to acknowledge clinical alerts.',
      });
      return;
    }
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              status: 'Acknowledged',
              acknowledgedBy: user.name,
              acknowledgedAt: '2026-12-29 16:52:00 IST',
              // Important rule: acknowledging does NOT mark the underlying issue resolved
            }
          : a
      )
    );
    pushToast({
      type: 'success',
      title: 'Alert Acknowledged',
      message: `${alertId} marked Acknowledged. Underlying clinical/device condition remains tracked.`,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        sessionExpired,
        setSessionExpired,
        signIn,
        signInWithOAuth,
        switchDemoRole,
        signOut,
        theme,
        toggleTheme,
        demoState,
        setDemoState,
        toasts,
        pushToast,
        dismissToast,
        managedUsers,
        setManagedUsers,
        facilities,
        setFacilities,
        patients,
        setPatients,
        devices,
        setDevices,
        staffAssignments,
        setStaffAssignments,
        deviceAssociations,
        setDeviceAssociations,
        familyLinks,
        toggleFamilyLinkStatus,
        updateFamilyScopes,
        alerts,
        acknowledgeAlert,
        auditLogs,
        recordAudit,
        unreadNotificationsCount,
        selectedIds,
        setSelectedIds,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

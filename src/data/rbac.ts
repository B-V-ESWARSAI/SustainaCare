import type { Device, UserRecord, UserRole } from '../types/sustainacare';

export interface RoleDefinition {
  role: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  dashboardMode: string;
  permissions: {
    dashboard: boolean;
    deviceMonitoring: boolean;
    healthMonitoring: boolean;
    alerts: boolean;
    acknowledgeAlerts: boolean;
    history: boolean;
    reports: boolean;
    exportHealth: boolean;
    userManagement: boolean;
    deviceAssignments: boolean;
    diagnostics: boolean;
    systemLogs: boolean;
    viewPatientNames: boolean;
  };
}

export const ROLE_MATRIX: Record<UserRole, RoleDefinition> = {
  admin: {
    role: 'admin',
    label: 'Hospital Administrator',
    shortLabel: 'Admin',
    description: 'Monitors hospital-wide devices, system status, user roles, and device assignments.',
    dashboardMode: 'Hospital Operations Overview',
    permissions: {
      dashboard: true,
      deviceMonitoring: true,
      healthMonitoring: true,
      alerts: true,
      acknowledgeAlerts: true,
      history: true,
      reports: true,
      exportHealth: true,
      userManagement: true,
      deviceAssignments: true,
      diagnostics: true,
      systemLogs: true,
      viewPatientNames: true,
    },
  },
  clinical: {
    role: 'clinical',
    label: 'Clinical Staff',
    shortLabel: 'Clinical',
    description: 'Monitors assigned patients, vitals telemetry, and responds to clinical alerts.',
    dashboardMode: 'Clinical Patient Monitoring',
    permissions: {
      dashboard: true,
      deviceMonitoring: true,
      healthMonitoring: true,
      alerts: true,
      acknowledgeAlerts: true,
      history: true,
      reports: true,
      exportHealth: true,
      userManagement: false,
      deviceAssignments: false,
      diagnostics: false,
      systemLogs: false,
      viewPatientNames: true,
    },
  },
  caregiver: {
    role: 'caregiver',
    label: 'Caregiver / Family',
    shortLabel: 'Caregiver',
    description: 'Monitors assigned family/patient devices, health readings, and receives alerts.',
    dashboardMode: 'Caregiver Monitoring View',
    permissions: {
      dashboard: true,
      deviceMonitoring: true,
      healthMonitoring: true,
      alerts: true,
      acknowledgeAlerts: true,
      history: true,
      reports: true,
      exportHealth: false,
      userManagement: false,
      deviceAssignments: false,
      diagnostics: false,
      systemLogs: false,
      viewPatientNames: true,
    },
  },
  technical: {
    role: 'technical',
    label: 'Technical Support',
    shortLabel: 'Tech Support',
    description: 'Inspects connectivity, firmware, diagnostics, and system logs. No automatic patient health or alert-ack access.',
    dashboardMode: 'Technical & Connectivity View',
    permissions: {
      dashboard: true,
      deviceMonitoring: true,
      healthMonitoring: false,
      alerts: true,
      acknowledgeAlerts: false,
      history: true,
      reports: true,
      exportHealth: false,
      userManagement: false,
      deviceAssignments: false,
      diagnostics: true,
      systemLogs: true,
      viewPatientNames: false,
    },
  },
};

export const DEMO_USERS: Record<UserRole, UserRecord> = {
  admin: {
    id: 'USR-101',
    name: 'Dr. Meera Nair',
    email: 'admin@sustainacare.org',
    role: 'admin',
    status: 'Active',
    department: 'Hospital Operations & Biomedical Governance',
    assignedDeviceIds: ['SC-BED-001', 'SC-BED-002', 'SC-BED-003', 'SC-BED-004', 'SC-BED-005'],
    lastLogin: '2026-12-15 20:42 IST',
    mfaEnabled: true,
  },
  clinical: {
    id: 'USR-204',
    name: 'Nurse Arjun Menon',
    email: 'clinical@sustainacare.org',
    role: 'clinical',
    status: 'Active',
    department: 'Rehabilitation & Mobility Ward B',
    assignedDeviceIds: ['SC-BED-001', 'SC-BED-002', 'SC-BED-003'],
    lastLogin: '2026-12-15 20:15 IST',
    mfaEnabled: true,
  },
  caregiver: {
    id: 'USR-309',
    name: 'Priya Sharma',
    email: 'caregiver@sustainacare.org',
    role: 'caregiver',
    status: 'Active',
    department: 'Home & Family Care',
    assignedDeviceIds: ['SC-BED-001', 'SC-BED-004'],
    lastLogin: '2026-12-15 19:50 IST',
    mfaEnabled: false,
  },
  technical: {
    id: 'USR-412',
    name: 'Karthik Rao',
    email: 'tech@sustainacare.org',
    role: 'technical',
    status: 'Active',
    department: 'IoT Platform & Field Diagnostics',
    assignedDeviceIds: ['SC-BED-001', 'SC-BED-002', 'SC-BED-003', 'SC-BED-004', 'SC-BED-005'],
    lastLogin: '2026-12-15 20:55 IST',
    mfaEnabled: true,
  },
};

export function filterAuthorizedDevices(devices: Device[], user: UserRecord): Device[] {
  return devices.filter((d) => user.assignedDeviceIds.includes(d.id));
}

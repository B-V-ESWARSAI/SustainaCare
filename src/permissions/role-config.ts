import type { Permission, RoleId } from '../types/domain';

export interface RoleConfig {
  id: RoleId;
  code: string;
  label: string;
  shortLabel: string;
  dashboardTitle: string;
  description: string;
  permissions: Permission[];
}

/**
 * Confirmed 7-Role SRS Baseline + Deny-by-Default Unknown Fallback.
 * Note: Physical mobility controls (bed movement / wheelchair conversion) are
 * strictly excluded from the website for ALL seven roles (WEB-SEC-014 / WEB-AT-010).
 */
export const ROLE_CONFIG: Record<RoleId, RoleConfig> = {
  super_admin: {
    id: 'super_admin',
    code: 'ROLE-01',
    label: 'Super Admin',
    shortLabel: 'Super Admin',
    dashboardTitle: 'Platform Dashboard',
    description:
      'Complete platform administration: facilities, facility admins, roles, device registrations, technical alerts, and audit logs. No unrestricted clinical access.',
    permissions: [
      'dashboard.platform.view',
      'dashboard.facility.view',
      'dashboard.technical.view',
      'facility.manage',
      'patient.manage.admin',
      'device.manage',
      'device.status.view',
      'device.logs.view',
      'alerts.view',
      'alerts.technical.manage',
      'reports.technical.view',
      'user.view',
      'user.create',
      'user.update',
      'user.deactivate',
      'role.view',
      'role.assign',
      'permission.manage',
      'audit.view',
      'family.access.manage',
      'profile.view',
      'profile.update',
    ],
  },
  facility_admin: {
    id: 'facility_admin',
    code: 'ROLE-02',
    label: 'Hospital / Facility Admin',
    shortLabel: 'Facility Admin',
    dashboardTitle: 'Facility Dashboard',
    description:
      'Manages staff, patients, devices, assignments, facility alerts, and family access within their assigned hospital only.',
    permissions: [
      'dashboard.facility.view',
      'dashboard.technical.view',
      'patient.manage.admin',
      'device.manage',
      'device.status.view',
      'alerts.view',
      'alerts.technical.manage',
      'reports.technical.view',
      'user.view',
      'user.create',
      'user.update',
      'user.deactivate',
      'role.view',
      'role.assign',
      'audit.view',
      'family.access.manage',
      'profile.view',
      'profile.update',
    ],
  },
  doctor: {
    id: 'doctor',
    code: 'ROLE-03',
    label: 'Doctor / Healthcare Professional',
    shortLabel: 'Doctor',
    dashboardTitle: 'Doctor Dashboard',
    description:
      'Clinical patient monitoring for assigned patients: vitals, health history, trends, clinical alerts, emergency events, and clinical reports.',
    permissions: [
      'dashboard.clinical.view',
      'patient.view.assigned',
      'health.view',
      'health.history.view',
      'clinical.notes.write',
      'device.status.view',
      'alerts.view',
      'alerts.acknowledge',
      'reports.clinical.view',
      'profile.view',
      'profile.update',
    ],
  },
  nurse: {
    id: 'nurse',
    code: 'ROLE-04',
    label: 'Nurse / Professional Caregiver',
    shortLabel: 'Nurse / Caregiver',
    dashboardTitle: 'Nurse Dashboard',
    description:
      'Daily patient-care monitoring for assigned patients: health readings, device/battery status, alert acknowledgement, and care observations.',
    permissions: [
      'dashboard.clinical.view',
      'patient.view.assigned',
      'health.view',
      'health.history.view',
      'clinical.notes.write',
      'device.status.view',
      'alerts.view',
      'alerts.acknowledge',
      'reports.clinical.view',
      'profile.view',
      'profile.update',
    ],
  },
  technical_support: {
    id: 'technical_support',
    code: 'ROLE-05',
    label: 'Technical Support',
    shortLabel: 'Tech Support',
    dashboardTitle: 'Technical Dashboard',
    description:
      'Device and IoT monitoring within support scope: connectivity, battery, sensor availability, firmware, faults, and technical logs. No unrestricted clinical access.',
    permissions: [
      'dashboard.technical.view',
      'device.manage',
      'device.status.view',
      'device.logs.view',
      'alerts.view',
      'alerts.technical.manage',
      'reports.technical.view',
      'audit.view',
      'profile.view',
      'profile.update',
    ],
  },
  patient: {
    id: 'patient',
    code: 'ROLE-06',
    label: 'Patient',
    shortLabel: 'Patient',
    dashboardTitle: 'Patient Dashboard',
    description:
      'Personal health monitoring: own readings, trends, associated device status, personal alerts, reports, and family-sharing consent.',
    permissions: [
      'dashboard.patient.view',
      'patient.view.own',
      'health.view',
      'health.history.view',
      'device.status.view',
      'alerts.view',
      'reports.clinical.view',
      'family.access.manage',
      'profile.view',
      'profile.update',
    ],
  },
  family_member: {
    id: 'family_member',
    code: 'ROLE-07',
    label: 'Family Member',
    shortLabel: 'Family Member',
    dashboardTitle: 'Family Dashboard',
    description:
      'Authorized family monitoring: selected health readings, history, device status, and alerts for explicitly linked patients only.',
    permissions: [
      'dashboard.family.view',
      'patient.view.linked',
      'health.view',
      'health.history.view',
      'device.status.view',
      'alerts.view',
      'reports.clinical.view',
      'profile.view',
      'profile.update',
    ],
  },
  unknown: {
    id: 'unknown',
    code: 'UNKNOWN',
    label: 'Unrecognized Role',
    shortLabel: 'Unknown',
    dashboardTitle: 'Access Restricted',
    description: 'Deny-by-default fallback for missing or unknown roles.',
    permissions: [],
  },
};

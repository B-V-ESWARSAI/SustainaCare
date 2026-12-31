import type { Permission } from '../types/domain';

export interface PermissionMeta {
  id: Permission;
  area:
    | 'Dashboard'
    | 'Facility'
    | 'Patient'
    | 'Health'
    | 'Device'
    | 'Alerts'
    | 'Reports'
    | 'Administration'
    | 'Family'
    | 'Profile';
  description: string;
}

export const PERMISSION_CATALOG: Record<Permission, PermissionMeta> = {
  'dashboard.platform.view': { id: 'dashboard.platform.view', area: 'Dashboard', description: 'View Super Admin platform dashboard.' },
  'dashboard.facility.view': { id: 'dashboard.facility.view', area: 'Dashboard', description: 'View Hospital / Facility Admin dashboard.' },
  'dashboard.clinical.view': { id: 'dashboard.clinical.view', area: 'Dashboard', description: 'View Doctor / Nurse clinical monitoring dashboard.' },
  'dashboard.technical.view': { id: 'dashboard.technical.view', area: 'Dashboard', description: 'View Technical Support IoT & device dashboard.' },
  'dashboard.patient.view': { id: 'dashboard.patient.view', area: 'Dashboard', description: 'View personal Patient dashboard.' },
  'dashboard.family.view': { id: 'dashboard.family.view', area: 'Dashboard', description: 'View authorized Family Member dashboard.' },
  'facility.manage': { id: 'facility.manage', area: 'Facility', description: 'Create, edit, activate, and deactivate hospitals/facilities.' },
  'patient.view.assigned': { id: 'patient.view.assigned', area: 'Patient', description: 'View assigned patients.' },
  'patient.view.own': { id: 'patient.view.own', area: 'Patient', description: 'View own patient record.' },
  'patient.view.linked': { id: 'patient.view.linked', area: 'Patient', description: 'View linked patient via approved family sharing.' },
  'patient.manage.admin': { id: 'patient.manage.admin', area: 'Patient', description: 'Administrative patient registration & assignments.' },
  'health.view': { id: 'health.view', area: 'Health', description: 'View authorized health sensor readings.' },
  'health.history.view': { id: 'health.history.view', area: 'Health', description: 'View authorized health history and trends.' },
  'clinical.notes.write': { id: 'clinical.notes.write', area: 'Health', description: 'Record clinical/care observations (conditional).' },
  'device.manage': { id: 'device.manage', area: 'Device', description: 'Register and manage device records.' },
  'device.status.view': { id: 'device.status.view', area: 'Device', description: 'View read-only device connectivity, battery, and operating mode.' },
  'device.logs.view': { id: 'device.logs.view', area: 'Device', description: 'View technical device & communication logs.' },
  'alerts.view': { id: 'alerts.view', area: 'Alerts', description: 'View alerts within authorized scope.' },
  'alerts.acknowledge': { id: 'alerts.acknowledge', area: 'Alerts', description: 'Acknowledge alerts (does not resolve underlying issue).' },
  'alerts.technical.manage': { id: 'alerts.technical.manage', area: 'Alerts', description: 'Manage technical device alerts.' },
  'reports.clinical.view': { id: 'reports.clinical.view', area: 'Reports', description: 'View clinical/patient monitoring reports.' },
  'reports.technical.view': { id: 'reports.technical.view', area: 'Reports', description: 'Generate and view technical device reports.' },
  'user.view': { id: 'user.view', area: 'Administration', description: 'View user accounts within scope.' },
  'user.create': { id: 'user.create', area: 'Administration', description: 'Create permitted user accounts.' },
  'user.update': { id: 'user.update', area: 'Administration', description: 'Update permitted user accounts.' },
  'user.deactivate': { id: 'user.deactivate', area: 'Administration', description: 'Activate or deactivate permitted user accounts.' },
  'role.view': { id: 'role.view', area: 'Administration', description: 'View role definitions and permission matrix.' },
  'role.assign': { id: 'role.assign', area: 'Administration', description: 'Assign permitted roles within authority.' },
  'permission.manage': { id: 'permission.manage', area: 'Administration', description: 'Manage platform-level role permissions (Super Admin only).' },
  'audit.view': { id: 'audit.view', area: 'Administration', description: 'Review audit logs within scope.' },
  'family.access.manage': { id: 'family.access.manage', area: 'Family', description: 'Manage or revoke authorized family sharing links.' },
  'profile.view': { id: 'profile.view', area: 'Profile', description: 'View personal profile and preferences.' },
  'profile.update': { id: 'profile.update', area: 'Profile', description: 'Update personal profile preferences.' },
};

import type {
  AlertItem,
  AuthUser,
  DeviceRecord,
  FamilyPatientLink,
  FamilySharingScope,
  HistoryRecord,
  ManagedUserRecord,
  Permission,
  RoleId,
} from '../types/domain';
import { ROLE_CONFIG } from './role-config';

export function getEffectivePermissions(user: AuthUser | null | undefined): Set<Permission> {
  if (!user || user.status !== 'Active') {
    return new Set();
  }
  const roleConfig = ROLE_CONFIG[user.role as RoleId] ?? ROLE_CONFIG.unknown;
  return new Set(roleConfig.permissions);
}

export function hasPermission(user: AuthUser | null | undefined, permission: Permission): boolean {
  return getEffectivePermissions(user).has(permission);
}

export function hasAnyPermission(
  user: AuthUser | null | undefined,
  permissions: Permission[]
): boolean {
  const effective = getEffectivePermissions(user);
  return permissions.some((p) => effective.has(p));
}

export function getActiveFamilyLinks(
  user: AuthUser | null | undefined,
  familyLinks: FamilyPatientLink[]
): FamilyPatientLink[] {
  if (!user || user.role !== 'family_member' || user.status !== 'Active') return [];
  return familyLinks.filter(
    (link) => link.familyUserId === user.id && link.status === 'Active'
  );
}

export function getFamilyScopeForPatient(
  user: AuthUser | null | undefined,
  patientId: string | null | undefined,
  familyLinks: FamilyPatientLink[]
): FamilySharingScope | null {
  if (!patientId) return null;
  const link = getActiveFamilyLinks(user, familyLinks).find(
    (l) => l.patientId === patientId
  );
  return link ? link.sharedScopes : null;
}

export function canAccessFacility(
  user: AuthUser | null | undefined,
  facilityId: string
): boolean {
  if (!user || user.status !== 'Active') return false;
  if (user.role === 'super_admin') return true;
  return user.assignedFacilityIds.includes(facilityId);
}

export function canAccessPatient(
  user: AuthUser | null | undefined,
  patientId: string | null | undefined,
  familyLinks: FamilyPatientLink[] = []
): boolean {
  if (!user || user.status !== 'Active' || !patientId) return false;
  if (user.role === 'patient') {
    return hasPermission(user, 'patient.view.own') && user.ownPatientId === patientId;
  }
  if (user.role === 'family_member') {
    return (
      hasPermission(user, 'patient.view.linked') &&
      getActiveFamilyLinks(user, familyLinks).some((l) => l.patientId === patientId)
    );
  }
  if (user.role === 'doctor' || user.role === 'nurse') {
    return (
      hasPermission(user, 'patient.view.assigned') &&
      user.assignedPatientIds.includes(patientId)
    );
  }
  return false;
}

export function canAccessDevice(
  user: AuthUser | null | undefined,
  device: DeviceRecord,
  familyLinks: FamilyPatientLink[] = []
): boolean {
  if (!user || user.status !== 'Active') return false;
  if (!hasPermission(user, 'device.status.view')) return false;

  if (user.role === 'super_admin') return true;
  if (user.role === 'facility_admin') {
    return user.assignedFacilityIds.includes(device.facilityId);
  }
  if (user.role === 'technical_support') {
    return user.assignedDeviceIds.includes(device.id);
  }
  if (user.role === 'doctor' || user.role === 'nurse') {
    return (
      user.assignedDeviceIds.includes(device.id) ||
      (device.patientId ? user.assignedPatientIds.includes(device.patientId) : false)
    );
  }
  if (user.role === 'patient') {
    return device.patientId === user.ownPatientId;
  }
  if (user.role === 'family_member') {
    return canAccessPatient(user, device.patientId, familyLinks);
  }
  return false;
}

export function canAccessAlert(
  user: AuthUser | null | undefined,
  alert: AlertItem,
  familyLinks: FamilyPatientLink[] = []
): boolean {
  if (!user || user.status !== 'Active') return false;
  if (!hasPermission(user, 'alerts.view')) return false;
  if (user.role === 'super_admin') return true;
  if (user.role === 'facility_admin') return user.assignedFacilityIds.includes(alert.facilityId);
  if (user.role === 'technical_support') {
    return (
      (alert.category === 'Technical' || alert.category === 'Connectivity') &&
      user.assignedDeviceIds.includes(alert.deviceId)
    );
  }
  if (user.role === 'doctor' || user.role === 'nurse') {
    return alert.patientId ? user.assignedPatientIds.includes(alert.patientId) : false;
  }
  if (user.role === 'patient') {
    return alert.patientId === user.ownPatientId;
  }
  if (user.role === 'family_member') {
    const scope = getFamilyScopeForPatient(user, alert.patientId, familyLinks);
    return Boolean(scope?.alerts);
  }
  return false;
}

export function canAccessHistoryRecord(
  user: AuthUser | null | undefined,
  record: HistoryRecord,
  familyLinks: FamilyPatientLink[] = []
): boolean {
  if (!user || user.status !== 'Active') return false;

  if (record.isPrivilegedAudit) {
    if (!hasPermission(user, 'audit.view')) return false;
    if (user.role === 'super_admin') return true;
    return user.assignedFacilityIds.includes(record.facilityId);
  }

  if (user.role === 'super_admin') return true;
  if (user.role === 'facility_admin') return user.assignedFacilityIds.includes(record.facilityId);
  if (user.role === 'technical_support') {
    return (
      (record.category === 'Device' || record.category === 'Connectivity') &&
      user.assignedDeviceIds.includes(record.deviceId)
    );
  }
  if (user.role === 'doctor' || user.role === 'nurse') {
    return record.patientId ? user.assignedPatientIds.includes(record.patientId) : false;
  }
  if (user.role === 'patient') {
    return record.patientId === user.ownPatientId;
  }
  if (user.role === 'family_member') {
    const scope = getFamilyScopeForPatient(user, record.patientId, familyLinks);
    return Boolean(scope?.history);
  }
  return false;
}

export function canManageUserRecord(
  actor: AuthUser | null | undefined,
  target: ManagedUserRecord
): boolean {
  if (!actor || actor.status !== 'Active') return false;
  if (!hasPermission(actor, 'user.view')) return false;
  if (actor.role === 'super_admin') return true;
  if (actor.role === 'facility_admin') {
    return (
      target.role !== 'super_admin' &&
      actor.assignedFacilityIds.includes(target.facilityId)
    );
  }
  return false;
}

import { describe, expect, it } from 'vitest';
import {
  canAccessDevice,
  canAccessFacility,
  canAccessHistoryRecord,
  canAccessPatient,
  canManageUserRecord,
  getEffectivePermissions,
  hasPermission,
} from '../permissions/access-control';
import {
  DEMO_DEVICES,
  DEMO_FAMILY_LINKS,
  DEMO_HISTORY,
  DEMO_MANAGED_USERS,
  DEMO_PERSONAS,
} from '../services/device/mockDataset';

describe('7-Role RBAC + Scope-Based Access Control (WEB-AT-001..012)', () => {
  it('denies all permissions by default for null or unknown roles', () => {
    expect(getEffectivePermissions(null).size).toBe(0);
    expect(getEffectivePermissions(DEMO_PERSONAS.unknown).size).toBe(0);
    expect(hasPermission(DEMO_PERSONAS.unknown, 'dashboard.patient.view')).toBe(false);
  });

  it('WEB-AT-001 & WEB-AT-002: scopes Facility Admin to their assigned facility only', () => {
    const superAdmin = DEMO_PERSONAS.super_admin;
    const facAdmin = DEMO_PERSONAS.facility_admin;

    expect(canAccessFacility(superAdmin, 'FAC-01')).toBe(true);
    expect(canAccessFacility(superAdmin, 'FAC-02')).toBe(true);

    expect(canAccessFacility(facAdmin, 'FAC-01')).toBe(true);
    expect(canAccessFacility(facAdmin, 'FAC-02')).toBe(false);

    const superAdminRecord = DEMO_MANAGED_USERS.find((u) => u.role === 'super_admin')!;
    const nurseRecord = DEMO_MANAGED_USERS.find((u) => u.role === 'nurse')!;
    expect(canManageUserRecord(facAdmin, superAdminRecord)).toBe(false);
    expect(canManageUserRecord(facAdmin, nurseRecord)).toBe(true);
  });

  it('WEB-AT-003 & WEB-AT-004: restricts Doctor & Nurse to assigned patients only', () => {
    expect(canAccessPatient(DEMO_PERSONAS.doctor, 'PAT-401')).toBe(true);
    expect(canAccessPatient(DEMO_PERSONAS.doctor, 'PAT-501')).toBe(false);
    expect(canAccessPatient(DEMO_PERSONAS.nurse, 'PAT-402')).toBe(true);
    expect(canAccessPatient(DEMO_PERSONAS.nurse, 'PAT-501')).toBe(false);
  });

  it('WEB-AT-005: Technical Support can view device status without unrestricted clinical access', () => {
    const tech = DEMO_PERSONAS.technical_support;
    expect(hasPermission(tech, 'device.status.view')).toBe(true);
    expect(hasPermission(tech, 'device.logs.view')).toBe(true);
    expect(hasPermission(tech, 'health.view')).toBe(false);
    expect(canAccessPatient(tech, 'PAT-401')).toBe(false);
  });

  it('WEB-AT-006: Patient can view only their own health record', () => {
    const patient = DEMO_PERSONAS.patient;
    expect(canAccessPatient(patient, 'PAT-401')).toBe(true);
    expect(canAccessPatient(patient, 'PAT-402')).toBe(false);
  });

  it('WEB-AT-007 & WEB-AT-008: Family Member access works when Active and is immediately blocked when Revoked', () => {
    const family = DEMO_PERSONAS.family_member;
    expect(canAccessPatient(family, 'PAT-401', DEMO_FAMILY_LINKS)).toBe(true);
    expect(canAccessDevice(family, DEMO_DEVICES[0], DEMO_FAMILY_LINKS)).toBe(true);

    const revokedLinks = DEMO_FAMILY_LINKS.map((l) => ({ ...l, status: 'Revoked' as const }));
    expect(canAccessPatient(family, 'PAT-401', revokedLinks)).toBe(false);
    expect(canAccessDevice(family, DEMO_DEVICES[0], revokedLinks)).toBe(false);
  });

  it('never exposes privileged audit records to patient or clinical history', () => {
    const auditRecord = DEMO_HISTORY.find((h) => h.isPrivilegedAudit)!;
    expect(canAccessHistoryRecord(DEMO_PERSONAS.patient, auditRecord)).toBe(false);
    expect(canAccessHistoryRecord(DEMO_PERSONAS.doctor, auditRecord)).toBe(false);
    expect(canAccessHistoryRecord(DEMO_PERSONAS.super_admin, auditRecord)).toBe(true);
  });
});

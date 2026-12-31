import type { AuthUser } from '../../types/domain';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: string;
  facilityId: string | null;
  action: string;
  module: string;
  recordType: string;
  recordId: string;
  result: 'Success' | 'Denied' | 'Failed';
  detail: string;
}

export function createAuditEntry(
  actor: AuthUser | null,
  params: Omit<AuditLogEntry, 'id' | 'timestamp' | 'userId' | 'userName' | 'role'>
): AuditLogEntry {
  return {
    id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    userId: actor?.id ?? 'ANONYMOUS',
    userName: actor?.name ?? 'Unauthenticated',
    role: actor?.role ?? 'unknown',
    ...params,
  };
}

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-1001',
    timestamp: '2026-12-31 09:10:00 UTC',
    userId: 'USR-001',
    userName: 'Dr. Kavya Krishnan',
    role: 'super_admin',
    facilityId: 'FAC-01',
    action: 'ROLE_SESSION_VERIFIED',
    module: 'Authentication',
    recordType: 'Session',
    recordId: 'SES-001',
    result: 'Success',
    detail: 'Demo session initialized with platform scope.',
  },
  {
    id: 'AUD-1002',
    timestamp: '2026-12-31 09:12:30 UTC',
    userId: 'USR-401',
    userName: 'Raghavendra Iyer',
    role: 'patient',
    facilityId: 'FAC-01',
    action: 'FAMILY_CONSENT_GRANTED',
    module: 'Family Access',
    recordType: 'FamilyPatientLink',
    recordId: 'FAM-LNK-01',
    result: 'Success',
    detail: 'Patient authorized Priya Iyer for health, history, and alerts.',
  },
];

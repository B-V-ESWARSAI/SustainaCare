import type {
  AlertItem,
  ApiResponse,
  AuthUser,
  DeviceRecord,
  FacilityRecord,
  FamilyPatientLink,
  HistoryRecord,
} from '../../types/domain';
import {
  canAccessAlert,
  canAccessDevice,
  canAccessFacility,
  canAccessHistoryRecord,
} from '../../permissions/access-control';
import { DEMO_ALERTS, DEMO_DEVICES, DEMO_FACILITIES, DEMO_HISTORY } from './mockDataset';

export async function fetchAuthorizedDevices(
  user: AuthUser | null,
  familyLinks: FamilyPatientLink[] = [],
  signal?: AbortSignal
): Promise<ApiResponse<DeviceRecord[]>> {
  await new Promise((r) => setTimeout(r, 100));
  if (signal?.aborted) {
    return {
      ok: false,
      isSimulatedDemo: true,
      error: { code: 'OFFLINE', message: 'Request cancelled.' },
    };
  }
  const allowed = DEMO_DEVICES.filter((d) => canAccessDevice(user, d, familyLinks));
  return { ok: true, data: allowed, isSimulatedDemo: true };
}

export async function fetchAuthorizedAlerts(
  user: AuthUser | null,
  familyLinks: FamilyPatientLink[] = []
): Promise<ApiResponse<AlertItem[]>> {
  await new Promise((r) => setTimeout(r, 100));
  const allowed = DEMO_ALERTS.filter((a) => canAccessAlert(user, a, familyLinks));
  return { ok: true, data: allowed, isSimulatedDemo: true };
}

export async function fetchAuthorizedHistory(
  user: AuthUser | null,
  familyLinks: FamilyPatientLink[] = []
): Promise<ApiResponse<HistoryRecord[]>> {
  await new Promise((r) => setTimeout(r, 100));
  const allowed = DEMO_HISTORY.filter((h) => canAccessHistoryRecord(user, h, familyLinks));
  return { ok: true, data: allowed, isSimulatedDemo: true };
}

export async function fetchAuthorizedFacilities(
  user: AuthUser | null
): Promise<ApiResponse<FacilityRecord[]>> {
  await new Promise((r) => setTimeout(r, 80));
  const allowed = DEMO_FACILITIES.filter((f) => canAccessFacility(user, f.id));
  return { ok: true, data: allowed, isSimulatedDemo: true };
}

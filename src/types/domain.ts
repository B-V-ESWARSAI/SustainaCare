export type RoleId =
  | 'super_admin'
  | 'facility_admin'
  | 'doctor'
  | 'nurse'
  | 'technical_support'
  | 'patient'
  | 'family_member'
  | 'unknown';

export type Permission =
  | 'dashboard.platform.view'
  | 'dashboard.facility.view'
  | 'dashboard.clinical.view'
  | 'dashboard.technical.view'
  | 'dashboard.patient.view'
  | 'dashboard.family.view'
  | 'facility.manage'
  | 'patient.view.assigned'
  | 'patient.view.own'
  | 'patient.view.linked'
  | 'patient.manage.admin'
  | 'health.view'
  | 'health.history.view'
  | 'clinical.notes.write'
  | 'device.manage'
  | 'device.status.view'
  | 'device.logs.view'
  | 'alerts.view'
  | 'alerts.acknowledge'
  | 'alerts.technical.manage'
  | 'reports.clinical.view'
  | 'reports.technical.view'
  | 'user.view'
  | 'user.create'
  | 'user.update'
  | 'user.deactivate'
  | 'role.view'
  | 'role.assign'
  | 'permission.manage'
  | 'audit.view'
  | 'family.access.manage'
  | 'profile.view'
  | 'profile.update';

export type DataValidity =
  | 'Valid'
  | 'Stale'
  | 'Invalid'
  | 'Unavailable'
  | 'Fault';

export type ConnectivityStatus = 'Connected' | 'Disconnected' | 'Intermittent';

export type DeviceOperatingMode =
  | 'Bed Mode'
  | 'Wheelchair Mode'
  | 'Reclined'
  | 'Standby'
  | 'Fault Safe-Hold';

export interface FacilityRecord {
  id: string;
  name: string;
  code?: string;
  type: 'Hospital' | 'Rehabilitation Center' | 'Clinic';
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  status: 'Active' | 'Inactive';
  deviceCount: number;
  patientCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PatientRecord {
  id: string;
  mrn?: string;
  firstName: string;
  lastName: string;
  dob?: string;
  facilityId: string;
  ward?: string;
  bedRoom?: string;
  contactNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  status: 'Active' | 'Discharged' | 'Inactive';
  assignedDeviceId: string | null;
  createdAt: string;
  createdBy: string;
}

export interface PatientStaffAssignment {
  id: string;
  patientId: string;
  patientName: string;
  staffUserId: string;
  staffName: string;
  staffRole: 'doctor' | 'nurse';
  facilityId: string;
  startAt: string;
  endAt: string | null;
  status: 'Active' | 'Ended';
  assignedBy: string;
}

export interface PatientDeviceAssociation {
  id: string;
  deviceId: string;
  deviceName: string;
  patientId: string;
  patientName: string;
  facilityId: string;
  startAt: string;
  endAt: string | null;
  status: 'Active' | 'Ended';
  assignedBy: string;
}

export interface FamilySharingScope {
  health: boolean;
  history: boolean;
  reports: boolean;
  alerts: boolean;
}

export interface FamilyPatientLink {
  id: string;
  familyUserId: string;
  familyUserName: string;
  familyEmail: string;
  patientId: string;
  patientName: string;
  facilityId: string;
  status: 'Active' | 'Revoked';
  expiresAt: string;
  approvedBy: string;
  sharedScopes: FamilySharingScope;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: RoleId;
  status: 'Active' | 'Inactive';
  department: string;
  assignedFacilityIds: string[];
  assignedPatientIds: string[];
  assignedDeviceIds: string[];
  ownPatientId?: string;
  lastLogin: string;
  mfaEnabled: boolean;
}

export interface HealthMeasurement {
  id: string;
  label: string;
  value: number | string | null;
  unit: string;
  timestamp: string;
  validity: DataValidity;
  freshnessNote?: string;
}

export interface DeviceRecord {
  id: string;
  name: string;
  serialNumber: string;
  model: string;
  firmwareVersion: string;
  facilityId: string;
  location: string;
  patientId: string | null;
  patientName: string | null;
  connectivity: ConnectivityStatus;
  lastCommunication: string;
  batteryPercent: number;
  powerSource: 'AC Mains' | 'Battery' | 'Charging';
  operatingMode: DeviceOperatingMode;
  positionLabel: string;
  activeFault: string | null;
  dataFreshnessMinutes: number;
  measurements: {
    heartRate: HealthMeasurement;
    spo2: HealthMeasurement;
    temperature: HealthMeasurement;
    presenceLoad: HealthMeasurement;
  };
}

export interface AlertItem {
  id: string;
  facilityId: string;
  deviceId: string;
  patientId: string | null;
  category: 'Clinical' | 'Emergency' | 'Technical' | 'Connectivity';
  severity: 'Emergency' | 'Critical' | 'Warning';
  timestamp: string;
  description: string;
  status: 'Active' | 'Acknowledged' | 'Resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  underlyingIssueActive: boolean;
}

export interface HistoryRecord {
  id: string;
  timestamp: string;
  facilityId: string;
  category: 'Device' | 'Health' | 'Connectivity' | 'Security Audit';
  deviceId: string;
  patientId: string | null;
  summary: string;
  status: 'Completed' | 'Warning' | 'Failed' | 'Info';
  actor: string;
  isPrivilegedAudit: boolean;
}

export interface ManagedUserRecord {
  id: string;
  name: string;
  email: string;
  role: RoleId;
  status: 'Active' | 'Inactive';
  facilityId: string;
  department: string;
  assignedDeviceIds: string[];
  assignedPatientIds: string[];
  lastLogin: string;
}

export interface ApiError {
  code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'OFFLINE' | 'VALIDATION' | 'SERVER_ERROR';
  message: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: ApiError;
  isSimulatedDemo: true;
}

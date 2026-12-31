export type UserRole = 'admin' | 'caregiver' | 'clinical' | 'technical';

export type DataValidity =
  | 'Valid'
  | 'Stale'
  | 'Invalid / Motion Artifact'
  | 'Sensor Unavailable'
  | 'Sensor Fault';

export type ConnectivityStatus = 'Connected' | 'Disconnected' | 'Intermittent';

export type OperatingMode =
  | 'Bed Mode'
  | 'Wheelchair Mode'
  | 'Transitioning'
  | 'Standby'
  | 'Fault Safe-Hold';

export type ConversionState =
  | 'Bed Position (0°)'
  | 'Chair Position (78°)'
  | 'Reclined (35°)'
  | 'Transition In Progress'
  | 'Safe-Hold Locked';

export type AlertSeverity = 'Emergency' | 'Critical' | 'Warning';

export type AlertLifecycle =
  | 'Generated'
  | 'Delivered'
  | 'Viewed'
  | 'Acknowledged'
  | 'Resolved';

export interface TelemetryValue<T = number> {
  value: T | null;
  unit: string;
  timestamp: string;
  validity: DataValidity;
  note?: string;
}

export interface Device {
  id: string;
  name: string;
  serialNumber: string;
  model: string;
  firmwareVersion: string;
  wardOrLocation: string;
  assignedPatientId: string | null;
  assignedPatientName: string | null;
  connectivity: ConnectivityStatus;
  signalStrengthDbm: number;
  lastCommunication: string;
  batteryPercent: number;
  batteryVoltage: number;
  powerSource: 'Battery' | 'AC Mains' | 'Charging';
  operatingState: OperatingMode;
  conversionState: ConversionState;
  activeFault: string | null;
  lastUpdated: string;
  dataFreshnessMinutes: number;
  sensors: {
    heartRate: TelemetryValue<number>;
    spo2: TelemetryValue<number>;
    temperature: TelemetryValue<number>;
    presenceLoad: TelemetryValue<string>;
    loadKg: number | null;
    motionOrientation: TelemetryValue<string>;
    fallIndication: TelemetryValue<string>;
  };
}

export interface AlertRecord {
  id: string;
  category: 'Health Telemetry' | 'Fall / Movement' | 'Device Fault' | 'Connectivity' | 'Battery';
  severity: AlertSeverity;
  deviceId: string;
  deviceName: string;
  patientName: string | null;
  timestamp: string;
  description: string;
  lifecycleState: AlertLifecycle;
  deliveryStatus: 'Delivered' | 'Delivery Attempted' | 'Pending';
  viewedBy?: string;
  viewedAt?: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  acknowledgementNote?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNote?: string;
  underlyingFaultActive: boolean;
  isTechnical: boolean;
}

export interface ConversionRecord {
  id: string;
  deviceId: string;
  deviceName: string;
  fromState: string;
  toState: string;
  timestamp: string;
  durationSec: number;
  outcome: 'Completed' | 'Safe-Hold Interrupted' | 'Aborted by Hardware';
  initiatedBy: 'On-Device Panel' | 'Mobile App (Authorized)';
}

export interface FaultRecord {
  id: string;
  deviceId: string;
  deviceName: string;
  code: string;
  subsystem: 'Actuator' | 'SpO2 Sensor' | 'Load Cell' | 'Telemetry Radio' | 'Battery BMS';
  severity: AlertSeverity;
  detectedAt: string;
  recoveredAt: string | null;
  status: 'Active' | 'Recovered';
  summary: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'Status Change' | 'Alert' | 'Fault' | 'Conversion' | 'Sync';
  deviceId: string;
  deviceName: string;
  summary: string;
  actor: string;
}

export interface HealthHistoryPoint {
  time: string;
  timestamp: string;
  deviceId: string;
  heartRate: number | null;
  spo2: number | null;
  temperature: number | null;
  loadKg: number | null;
  hrStatus: DataValidity;
  spo2Status: DataValidity;
  tempStatus: DataValidity;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive' | 'Locked';
  department: string;
  assignedDeviceIds: string[];
  lastLogin: string;
  mfaEnabled: boolean;
}

export interface AssignmentRecord {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  deviceId: string;
  deviceName: string;
  patientName: string | null;
  scope: 'Monitoring & Alerts' | 'Clinical & Export' | 'Technical Diagnostics';
  assignedAt: string;
  status: 'Active' | 'Pending Review';
}

export interface ExportRecord {
  id: string;
  reportType: 'Health Report' | 'Device Report' | 'Alert Report' | 'Technical Diagnostics';
  deviceId: string;
  dateRange: string;
  format: 'CSV' | 'PDF';
  requestedBy: string;
  requestedAt: string;
  privacyVerified: boolean;
  status: 'Completed' | 'Blocked (Privacy)' | 'Expired';
}

export interface SystemLogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  service: 'IoT-Gateway' | 'MQTT-Broker' | 'Auth-Service' | 'Telemetry-Ingest' | 'Alert-Engine';
  deviceId?: string;
  message: string;
}

export interface ServiceStatusItem {
  id: string;
  name: string;
  endpoint: string;
  status: 'Operational' | 'Degraded' | 'Outage';
  latencyMs: number;
  uptimePercent: number;
  lastChecked: string;
}

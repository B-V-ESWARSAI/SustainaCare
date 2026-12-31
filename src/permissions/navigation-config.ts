import type { Permission, RoleId } from '../types/domain';

export interface SubmenuConfig {
  id: string;
  label: string;
  to: string;
  requiresSelectedRecord?: boolean;
  requiredAny?: Permission[];
}

export interface MenuConfig {
  id: string;
  label: string;
  icon:
    | 'dashboard'
    | 'facility'
    | 'users'
    | 'roles'
    | 'patients'
    | 'staff'
    | 'devices'
    | 'assignment'
    | 'health'
    | 'history'
    | 'trends'
    | 'alerts'
    | 'notifications'
    | 'observations'
    | 'reports'
    | 'integrations'
    | 'audit'
    | 'settings'
    | 'profile'
    | 'help'
    | 'family'
    | 'connectivity'
    | 'sensors'
    | 'battery'
    | 'issues'
    | 'logs'
    | 'maintenance'
    | 'firmware';
  to: string;
  badgeKey?: 'activeAlerts' | 'unreadNotifications';
  featureFlag?: 'clinicalObservations' | 'careObservations' | 'maintenanceRecords';
  requiredAny?: Permission[];
  submenus?: SubmenuConfig[];
}

export const FEATURE_FLAGS = {
  clinicalObservations: import.meta.env.VITE_ENABLE_CLINICAL_OBS === 'true',
  careObservations: import.meta.env.VITE_ENABLE_CARE_OBS === 'true',
  maintenanceRecords: import.meta.env.VITE_ENABLE_MAINTENANCE_RECORDS === 'true',
};

/**
 * Central Role -> Menu -> Submenu -> Route configuration (Sections D & E).
 * Every role has its exact menu labels and submenus. Items marked "if approved"
 * are hidden by default behind FEATURE_FLAGS.
 */
export const ROLE_NAVIGATION: Record<RoleId, MenuConfig[]> = {
  super_admin: [
    {
      id: 'sa-dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      to: '/overview',
      submenus: [
        { id: 'sa-dash-ov', label: 'Overview', to: '/overview?tab=overview' },
        { id: 'sa-dash-sum', label: 'Summary', to: '/overview?tab=summary' },
        { id: 'sa-dash-act', label: 'Recent Activity', to: '/overview?tab=activity' },
      ],
    },
    {
      id: 'sa-facilities',
      label: 'Facility Management',
      icon: 'facility',
      to: '/facilities',
      requiredAny: ['facility.manage'],
      submenus: [
        { id: 'sa-fac-all', label: 'All Facilities', to: '/facilities?tab=all' },
        { id: 'sa-fac-add', label: 'Add Facility', to: '/facilities?tab=add' },
        { id: 'sa-fac-det', label: 'Facility Details', to: '/facilities?tab=details', requiresSelectedRecord: true },
      ],
    },
    {
      id: 'sa-users',
      label: 'User Management',
      icon: 'users',
      to: '/users',
      requiredAny: ['user.view'],
      submenus: [
        { id: 'sa-usr-all', label: 'All Users', to: '/users?tab=all' },
        { id: 'sa-usr-add', label: 'Add User', to: '/users?tab=add' },
        { id: 'sa-usr-sts', label: 'User Status', to: '/users?tab=status' },
      ],
    },
    {
      id: 'sa-roles',
      label: 'Role & Permission Management',
      icon: 'roles',
      to: '/roles',
      requiredAny: ['role.view', 'permission.manage'],
    },
    {
      id: 'sa-devices',
      label: 'Device Management',
      icon: 'devices',
      to: '/devices',
      requiredAny: ['device.manage', 'device.status.view'],
      submenus: [
        { id: 'sa-dev-all', label: 'All Devices', to: '/devices?tab=all' },
        { id: 'sa-dev-reg', label: 'Register Device', to: '/devices?tab=register' },
        { id: 'sa-dev-det', label: 'Device Details', to: '/devices?tab=details', requiresSelectedRecord: true },
      ],
    },
    {
      id: 'sa-alerts',
      label: 'Alert Management',
      icon: 'alerts',
      to: '/alerts',
      badgeKey: 'activeAlerts',
      requiredAny: ['alerts.view'],
      submenus: [
        { id: 'sa-alt-act', label: 'Active Alerts', to: '/alerts?tab=active' },
        { id: 'sa-alt-ack', label: 'Acknowledged', to: '/alerts?tab=acknowledged' },
        { id: 'sa-alt-res', label: 'Resolved', to: '/alerts?tab=resolved' },
        { id: 'sa-alt-his', label: 'Alert History', to: '/alerts?tab=history' },
      ],
    },
    {
      id: 'sa-notif',
      label: 'Notifications',
      icon: 'notifications',
      to: '/notifications',
      badgeKey: 'unreadNotifications',
      submenus: [
        { id: 'sa-not-all', label: 'All Notifications', to: '/notifications?tab=all' },
        { id: 'sa-not-unr', label: 'Unread', to: '/notifications?tab=unread' },
        { id: 'sa-not-prf', label: 'Notification Preferences', to: '/notifications?tab=preferences' },
      ],
    },
    {
      id: 'sa-reports',
      label: 'Reports & Analytics',
      icon: 'reports',
      to: '/reports',
      requiredAny: ['reports.technical.view'],
      submenus: [
        { id: 'sa-rep-dev', label: 'Device Reports', to: '/reports?type=device' },
        { id: 'sa-rep-fac', label: 'Facility Reports', to: '/reports?type=facility' },
      ],
    },
    {
      id: 'sa-integrations',
      label: 'Integration Management',
      icon: 'integrations',
      to: '/integrations',
      requiredAny: ['audit.view'],
    },
    {
      id: 'sa-audit',
      label: 'Audit Logs',
      icon: 'audit',
      to: '/audit-logs',
      requiredAny: ['audit.view'],
      submenus: [
        { id: 'sa-aud-usr', label: 'User Activity', to: '/audit-logs?tab=user' },
        { id: 'sa-aud-sys', label: 'System Activity', to: '/audit-logs?tab=system' },
        { id: 'sa-aud-acc', label: 'Access History', to: '/audit-logs?tab=access' },
      ],
    },
    {
      id: 'sa-settings',
      label: 'System Settings',
      icon: 'settings',
      to: '/settings',
      submenus: [
        { id: 'sa-set-acc', label: 'Account Settings', to: '/settings?tab=account' },
        { id: 'sa-set-prf', label: 'Preferences', to: '/settings?tab=preferences' },
        { id: 'sa-set-sec', label: 'Security', to: '/settings?tab=security' },
      ],
    },
    { id: 'sa-profile', label: 'My Profile', icon: 'profile', to: '/profile' },
    { id: 'sa-help', label: 'Help & Support', icon: 'help', to: '/help' },
  ],

  facility_admin: [
    {
      id: 'fa-dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      to: '/overview',
      submenus: [
        { id: 'fa-dash-ov', label: 'Overview', to: '/overview?tab=overview' },
        { id: 'fa-dash-sum', label: 'Summary', to: '/overview?tab=summary' },
        { id: 'fa-dash-act', label: 'Recent Activity', to: '/overview?tab=activity' },
      ],
    },
    {
      id: 'fa-patients',
      label: 'Patient Management',
      icon: 'patients',
      to: '/patients',
      requiredAny: ['patient.manage.admin'],
      submenus: [
        { id: 'fa-pat-all', label: 'All Patients', to: '/patients?tab=all' },
        { id: 'fa-pat-add', label: 'Add Patient', to: '/patients?tab=add' },
        { id: 'fa-pat-det', label: 'Patient Details', to: '/patients?tab=details', requiresSelectedRecord: true },
      ],
    },
    {
      id: 'fa-staff',
      label: 'Staff Management',
      icon: 'staff',
      to: '/staff',
      requiredAny: ['user.view'],
      submenus: [
        { id: 'fa-stf-all', label: 'All Staff', to: '/staff?tab=all' },
        { id: 'fa-stf-add', label: 'Add Staff', to: '/staff?tab=add' },
        { id: 'fa-stf-asn', label: 'Assignments', to: '/staff?tab=assignments' },
      ],
    },
    {
      id: 'fa-devices',
      label: 'Device Management',
      icon: 'devices',
      to: '/devices',
      requiredAny: ['device.manage', 'device.status.view'],
      submenus: [
        { id: 'fa-dev-all', label: 'All Devices', to: '/devices?tab=all' },
        { id: 'fa-dev-reg', label: 'Register Device', to: '/devices?tab=register' },
        { id: 'fa-dev-det', label: 'Device Details', to: '/devices?tab=details', requiresSelectedRecord: true },
      ],
    },
    {
      id: 'fa-assign',
      label: 'Patient–Device Assignment',
      icon: 'assignment',
      to: '/device-assignments',
      requiredAny: ['device.manage'],
    },
    {
      id: 'fa-alerts',
      label: 'Alert Management',
      icon: 'alerts',
      to: '/alerts',
      badgeKey: 'activeAlerts',
      requiredAny: ['alerts.view'],
      submenus: [
        { id: 'fa-alt-act', label: 'Active Alerts', to: '/alerts?tab=active' },
        { id: 'fa-alt-ack', label: 'Acknowledged', to: '/alerts?tab=acknowledged' },
        { id: 'fa-alt-res', label: 'Resolved', to: '/alerts?tab=resolved' },
        { id: 'fa-alt-his', label: 'Alert History', to: '/alerts?tab=history' },
      ],
    },
    {
      id: 'fa-notif',
      label: 'Notifications',
      icon: 'notifications',
      to: '/notifications',
      badgeKey: 'unreadNotifications',
      submenus: [
        { id: 'fa-not-all', label: 'All Notifications', to: '/notifications?tab=all' },
        { id: 'fa-not-unr', label: 'Unread', to: '/notifications?tab=unread' },
        { id: 'fa-not-prf', label: 'Notification Preferences', to: '/notifications?tab=preferences' },
      ],
    },
    {
      id: 'fa-family',
      label: 'Family Access Management',
      icon: 'family',
      to: '/family-access',
      requiredAny: ['family.access.manage'],
    },
    {
      id: 'fa-reports',
      label: 'Reports',
      icon: 'reports',
      to: '/reports',
      requiredAny: ['reports.technical.view'],
      submenus: [
        { id: 'fa-rep-dev', label: 'Device Reports', to: '/reports?type=device' },
        { id: 'fa-rep-fac', label: 'Facility Reports', to: '/reports?type=facility' },
      ],
    },
    {
      id: 'fa-audit',
      label: 'Activity Logs',
      icon: 'audit',
      to: '/audit-logs',
      requiredAny: ['audit.view'],
      submenus: [
        { id: 'fa-aud-usr', label: 'User Activity', to: '/audit-logs?tab=user' },
        { id: 'fa-aud-sys', label: 'System Activity', to: '/audit-logs?tab=system' },
        { id: 'fa-aud-acc', label: 'Access History', to: '/audit-logs?tab=access' },
      ],
    },
    {
      id: 'fa-settings',
      label: 'Facility Settings',
      icon: 'settings',
      to: '/settings',
      submenus: [
        { id: 'fa-set-acc', label: 'Account Settings', to: '/settings?tab=account' },
        { id: 'fa-set-prf', label: 'Preferences', to: '/settings?tab=preferences' },
        { id: 'fa-set-sec', label: 'Security', to: '/settings?tab=security' },
      ],
    },
    { id: 'fa-profile', label: 'My Profile', icon: 'profile', to: '/profile' },
    { id: 'fa-help', label: 'Help & Support', icon: 'help', to: '/help' },
  ],

  doctor: [
    {
      id: 'doc-dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      to: '/overview',
      submenus: [
        { id: 'doc-dash-ov', label: 'Overview', to: '/overview?tab=overview' },
        { id: 'doc-dash-sum', label: 'Summary', to: '/overview?tab=summary' },
        { id: 'doc-dash-act', label: 'Recent Activity', to: '/overview?tab=activity' },
      ],
    },
    { id: 'doc-patients', label: 'My Patients', icon: 'patients', to: '/patients', requiredAny: ['patient.view.assigned'] },
    {
      id: 'doc-health',
      label: 'Live Health Monitoring',
      icon: 'health',
      to: '/health',
      requiredAny: ['health.view'],
      submenus: [
        { id: 'doc-hlth-liv', label: 'Live Monitoring', to: '/health?tab=live' },
        { id: 'doc-hlth-prm', label: 'Health Parameters', to: '/health?tab=parameters' },
        { id: 'doc-hlth-sts', label: 'Monitoring Status', to: '/health?tab=status' },
      ],
    },
    {
      id: 'doc-history',
      label: 'Patient Health History',
      icon: 'history',
      to: '/history',
      requiredAny: ['health.history.view'],
      submenus: [
        { id: 'doc-his-rd', label: 'Historical Readings', to: '/history?tab=readings' },
        { id: 'doc-his-tr', label: 'Trends', to: '/trends' },
        { id: 'doc-his-tl', label: 'Patient Timeline', to: '/history?tab=timeline' },
      ],
    },
    { id: 'doc-trends', label: 'Health Trends', icon: 'trends', to: '/trends', requiredAny: ['health.history.view'] },
    { id: 'doc-devices', label: 'Device Status', icon: 'devices', to: '/devices', requiredAny: ['device.status.view'] },
    {
      id: 'doc-alerts',
      label: 'Alerts',
      icon: 'alerts',
      to: '/alerts',
      badgeKey: 'activeAlerts',
      requiredAny: ['alerts.view'],
      submenus: [
        { id: 'doc-alt-act', label: 'Active Alerts', to: '/alerts?tab=active' },
        { id: 'doc-alt-ack', label: 'Acknowledged', to: '/alerts?tab=acknowledged' },
        { id: 'doc-alt-res', label: 'Resolved', to: '/alerts?tab=resolved' },
        { id: 'doc-alt-his', label: 'Alert History', to: '/alerts?tab=history' },
      ],
    },
    {
      id: 'doc-notif',
      label: 'Notifications',
      icon: 'notifications',
      to: '/notifications',
      badgeKey: 'unreadNotifications',
      submenus: [
        { id: 'doc-not-all', label: 'All Notifications', to: '/notifications?tab=all' },
        { id: 'doc-not-unr', label: 'Unread', to: '/notifications?tab=unread' },
        { id: 'doc-not-prf', label: 'Notification Preferences', to: '/notifications?tab=preferences' },
      ],
    },
    {
      id: 'doc-obs',
      label: 'Clinical Observations',
      icon: 'observations',
      to: '/observations',
      featureFlag: 'clinicalObservations',
      requiredAny: ['clinical.notes.write'],
    },
    {
      id: 'doc-reports',
      label: 'Patient Reports',
      icon: 'reports',
      to: '/reports',
      requiredAny: ['reports.clinical.view'],
      submenus: [{ id: 'doc-rep-pat', label: 'Patient Reports', to: '/reports?type=patient' }],
    },
    { id: 'doc-profile', label: 'My Profile', icon: 'profile', to: '/profile' },
    {
      id: 'doc-settings',
      label: 'Settings',
      icon: 'settings',
      to: '/settings',
      submenus: [
        { id: 'doc-set-acc', label: 'Account Settings', to: '/settings?tab=account' },
        { id: 'doc-set-prf', label: 'Preferences', to: '/settings?tab=preferences' },
        { id: 'doc-set-sec', label: 'Security', to: '/settings?tab=security' },
      ],
    },
    { id: 'doc-help', label: 'Help & Support', icon: 'help', to: '/help' },
  ],

  nurse: [
    {
      id: 'nur-dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      to: '/overview',
      submenus: [
        { id: 'nur-dash-ov', label: 'Overview', to: '/overview?tab=overview' },
        { id: 'nur-dash-sum', label: 'Summary', to: '/overview?tab=summary' },
        { id: 'nur-dash-act', label: 'Recent Activity', to: '/overview?tab=activity' },
      ],
    },
    { id: 'nur-patients', label: 'Assigned Patients', icon: 'patients', to: '/patients', requiredAny: ['patient.view.assigned'] },
    {
      id: 'nur-health',
      label: 'Live Health Monitoring',
      icon: 'health',
      to: '/health',
      requiredAny: ['health.view'],
      submenus: [
        { id: 'nur-hlth-liv', label: 'Live Monitoring', to: '/health?tab=live' },
        { id: 'nur-hlth-prm', label: 'Health Parameters', to: '/health?tab=parameters' },
        { id: 'nur-hlth-sts', label: 'Monitoring Status', to: '/health?tab=status' },
      ],
    },
    {
      id: 'nur-history',
      label: 'Patient Health History',
      icon: 'history',
      to: '/history',
      requiredAny: ['health.history.view'],
      submenus: [
        { id: 'nur-his-rd', label: 'Historical Readings', to: '/history?tab=readings' },
        { id: 'nur-his-tr', label: 'Trends', to: '/trends' },
        { id: 'nur-his-tl', label: 'Patient Timeline', to: '/history?tab=timeline' },
      ],
    },
    { id: 'nur-devices', label: 'Device Status', icon: 'devices', to: '/devices', requiredAny: ['device.status.view'] },
    {
      id: 'nur-alerts',
      label: 'Alerts',
      icon: 'alerts',
      to: '/alerts',
      badgeKey: 'activeAlerts',
      requiredAny: ['alerts.view'],
      submenus: [
        { id: 'nur-alt-act', label: 'Active Alerts', to: '/alerts?tab=active' },
        { id: 'nur-alt-ack', label: 'Acknowledged', to: '/alerts?tab=acknowledged' },
        { id: 'nur-alt-res', label: 'Resolved', to: '/alerts?tab=resolved' },
        { id: 'nur-alt-his', label: 'Alert History', to: '/alerts?tab=history' },
      ],
    },
    {
      id: 'nur-notif',
      label: 'Notifications',
      icon: 'notifications',
      to: '/notifications',
      badgeKey: 'unreadNotifications',
      submenus: [
        { id: 'nur-not-all', label: 'All Notifications', to: '/notifications?tab=all' },
        { id: 'nur-not-unr', label: 'Unread', to: '/notifications?tab=unread' },
        { id: 'nur-not-prf', label: 'Notification Preferences', to: '/notifications?tab=preferences' },
      ],
    },
    {
      id: 'nur-obs',
      label: 'Care Observations',
      icon: 'observations',
      to: '/observations',
      featureFlag: 'careObservations',
      requiredAny: ['clinical.notes.write'],
    },
    {
      id: 'nur-reports',
      label: 'Patient Reports',
      icon: 'reports',
      to: '/reports',
      requiredAny: ['reports.clinical.view'],
      submenus: [{ id: 'nur-rep-pat', label: 'Patient Reports', to: '/reports?type=patient' }],
    },
    { id: 'nur-issue', label: 'Report Technical Issue', icon: 'issues', to: '/technical-issues?tab=report' },
    { id: 'nur-profile', label: 'My Profile', icon: 'profile', to: '/profile' },
    {
      id: 'nur-settings',
      label: 'Settings',
      icon: 'settings',
      to: '/settings',
      submenus: [
        { id: 'nur-set-acc', label: 'Account Settings', to: '/settings?tab=account' },
        { id: 'nur-set-prf', label: 'Preferences', to: '/settings?tab=preferences' },
        { id: 'nur-set-sec', label: 'Security', to: '/settings?tab=security' },
      ],
    },
    { id: 'nur-help', label: 'Help & Support', icon: 'help', to: '/help' },
  ],

  technical_support: [
    {
      id: 'ts-dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      to: '/overview',
      submenus: [
        { id: 'ts-dash-ov', label: 'Overview', to: '/overview?tab=overview' },
        { id: 'ts-dash-sum', label: 'Summary', to: '/overview?tab=summary' },
        { id: 'ts-dash-act', label: 'Recent Activity', to: '/overview?tab=activity' },
      ],
    },
    { id: 'ts-inv', label: 'Device Inventory', icon: 'devices', to: '/devices', requiredAny: ['device.status.view'] },
    { id: 'ts-conn', label: 'Device Connectivity', icon: 'connectivity', to: '/technical?tab=connectivity' },
    { id: 'ts-sen', label: 'Sensor Status', icon: 'sensors', to: '/technical?tab=sensors' },
    { id: 'ts-bat', label: 'Battery & Charging', icon: 'battery', to: '/technical?tab=battery' },
    { id: 'ts-hlth', label: 'Device Health', icon: 'health', to: '/technical?tab=health' },
    {
      id: 'ts-alerts',
      label: 'Technical Alerts',
      icon: 'alerts',
      to: '/alerts',
      badgeKey: 'activeAlerts',
      requiredAny: ['alerts.view'],
      submenus: [
        { id: 'ts-alt-act', label: 'Active Alerts', to: '/alerts?tab=active' },
        { id: 'ts-alt-ack', label: 'Acknowledged', to: '/alerts?tab=acknowledged' },
        { id: 'ts-alt-res', label: 'Resolved', to: '/alerts?tab=resolved' },
        { id: 'ts-alt-his', label: 'Alert History', to: '/alerts?tab=history' },
      ],
    },
    { id: 'ts-issues', label: 'Technical Issues', icon: 'issues', to: '/technical-issues' },
    { id: 'ts-logs', label: 'Fault & Error Logs', icon: 'logs', to: '/technical?tab=logs', requiredAny: ['device.logs.view'] },
    {
      id: 'ts-maint',
      label: 'Maintenance Records',
      icon: 'maintenance',
      to: '/maintenance',
      featureFlag: 'maintenanceRecords',
    },
    { id: 'ts-fw', label: 'Firmware Information', icon: 'firmware', to: '/technical?tab=firmware' },
    {
      id: 'ts-reports',
      label: 'Technical Reports',
      icon: 'reports',
      to: '/reports',
      requiredAny: ['reports.technical.view'],
      submenus: [{ id: 'ts-rep-dev', label: 'Device Reports', to: '/reports?type=device' }],
    },
    {
      id: 'ts-notif',
      label: 'Notifications',
      icon: 'notifications',
      to: '/notifications',
      badgeKey: 'unreadNotifications',
      submenus: [
        { id: 'ts-not-all', label: 'All Notifications', to: '/notifications?tab=all' },
        { id: 'ts-not-unr', label: 'Unread', to: '/notifications?tab=unread' },
        { id: 'ts-not-prf', label: 'Notification Preferences', to: '/notifications?tab=preferences' },
      ],
    },
    { id: 'ts-profile', label: 'My Profile', icon: 'profile', to: '/profile' },
    {
      id: 'ts-settings',
      label: 'Settings',
      icon: 'settings',
      to: '/settings',
      submenus: [
        { id: 'ts-set-acc', label: 'Account Settings', to: '/settings?tab=account' },
        { id: 'ts-set-prf', label: 'Preferences', to: '/settings?tab=preferences' },
        { id: 'ts-set-sec', label: 'Security', to: '/settings?tab=security' },
      ],
    },
    { id: 'ts-help', label: 'Help & Support', icon: 'help', to: '/help' },
  ],

  patient: [
    {
      id: 'pat-dashboard',
      label: 'My Dashboard',
      icon: 'dashboard',
      to: '/overview',
      submenus: [
        { id: 'pat-dash-ov', label: 'Overview', to: '/overview?tab=overview' },
        { id: 'pat-dash-sum', label: 'Summary', to: '/overview?tab=summary' },
        { id: 'pat-dash-act', label: 'Recent Activity', to: '/overview?tab=activity' },
      ],
    },
    {
      id: 'pat-health',
      label: 'Live Health Monitoring',
      icon: 'health',
      to: '/health',
      requiredAny: ['health.view'],
      submenus: [
        { id: 'pat-hlth-liv', label: 'Live Monitoring', to: '/health?tab=live' },
        { id: 'pat-hlth-prm', label: 'Health Parameters', to: '/health?tab=parameters' },
        { id: 'pat-hlth-sts', label: 'Monitoring Status', to: '/health?tab=status' },
      ],
    },
    {
      id: 'pat-history',
      label: 'Health History',
      icon: 'history',
      to: '/history',
      requiredAny: ['health.history.view'],
      submenus: [
        { id: 'pat-his-rd', label: 'Historical Readings', to: '/history?tab=readings' },
        { id: 'pat-his-tr', label: 'Trends', to: '/trends' },
        { id: 'pat-his-tl', label: 'Patient Timeline', to: '/history?tab=timeline' },
      ],
    },
    { id: 'pat-trends', label: 'Health Trends', icon: 'trends', to: '/trends', requiredAny: ['health.history.view'] },
    { id: 'pat-devices', label: 'Device Status', icon: 'devices', to: '/devices', requiredAny: ['device.status.view'] },
    {
      id: 'pat-alerts',
      label: 'My Alerts',
      icon: 'alerts',
      to: '/alerts',
      badgeKey: 'activeAlerts',
      requiredAny: ['alerts.view'],
      submenus: [
        { id: 'pat-alt-act', label: 'Active Alerts', to: '/alerts?tab=active' },
        { id: 'pat-alt-ack', label: 'Acknowledged', to: '/alerts?tab=acknowledged' },
        { id: 'pat-alt-res', label: 'Resolved', to: '/alerts?tab=resolved' },
        { id: 'pat-alt-his', label: 'Alert History', to: '/alerts?tab=history' },
      ],
    },
    {
      id: 'pat-reports',
      label: 'My Reports',
      icon: 'reports',
      to: '/reports',
      requiredAny: ['reports.clinical.view'],
      submenus: [{ id: 'pat-rep-pat', label: 'Patient Reports', to: '/reports?type=patient' }],
    },
    { id: 'pat-family', label: 'Family Access', icon: 'family', to: '/family-access', requiredAny: ['family.access.manage'] },
    {
      id: 'pat-notif',
      label: 'Notifications',
      icon: 'notifications',
      to: '/notifications',
      badgeKey: 'unreadNotifications',
      submenus: [
        { id: 'pat-not-all', label: 'All Notifications', to: '/notifications?tab=all' },
        { id: 'pat-not-unr', label: 'Unread', to: '/notifications?tab=unread' },
        { id: 'pat-not-prf', label: 'Notification Preferences', to: '/notifications?tab=preferences' },
      ],
    },
    { id: 'pat-profile', label: 'My Profile', icon: 'profile', to: '/profile' },
    {
      id: 'pat-settings',
      label: 'Settings',
      icon: 'settings',
      to: '/settings',
      submenus: [
        { id: 'pat-set-acc', label: 'Account Settings', to: '/settings?tab=account' },
        { id: 'pat-set-prf', label: 'Preferences', to: '/settings?tab=preferences' },
        { id: 'pat-set-sec', label: 'Security', to: '/settings?tab=security' },
      ],
    },
    { id: 'pat-help', label: 'Help & Support', icon: 'help', to: '/help' },
  ],

  family_member: [
    {
      id: 'fam-dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      to: '/overview',
      submenus: [
        { id: 'fam-dash-ov', label: 'Overview', to: '/overview?tab=overview' },
        { id: 'fam-dash-sum', label: 'Summary', to: '/overview?tab=summary' },
        { id: 'fam-dash-act', label: 'Recent Activity', to: '/overview?tab=activity' },
      ],
    },
    { id: 'fam-linked', label: 'Linked Patient', icon: 'patients', to: '/patients', requiredAny: ['patient.view.linked'] },
    {
      id: 'fam-health',
      label: 'Live Health Monitoring',
      icon: 'health',
      to: '/health',
      requiredAny: ['health.view'],
      submenus: [
        { id: 'fam-hlth-liv', label: 'Live Monitoring', to: '/health?tab=live' },
        { id: 'fam-hlth-prm', label: 'Health Parameters', to: '/health?tab=parameters' },
        { id: 'fam-hlth-sts', label: 'Monitoring Status', to: '/health?tab=status' },
      ],
    },
    {
      id: 'fam-history',
      label: 'Health History',
      icon: 'history',
      to: '/history',
      requiredAny: ['health.history.view'],
      submenus: [
        { id: 'fam-his-rd', label: 'Historical Readings', to: '/history?tab=readings' },
        { id: 'fam-his-tr', label: 'Trends', to: '/trends' },
        { id: 'fam-his-tl', label: 'Patient Timeline', to: '/history?tab=timeline' },
      ],
    },
    { id: 'fam-trends', label: 'Health Trends', icon: 'trends', to: '/trends', requiredAny: ['health.history.view'] },
    { id: 'fam-devices', label: 'Device Status', icon: 'devices', to: '/devices', requiredAny: ['device.status.view'] },
    {
      id: 'fam-alerts',
      label: 'Patient Alerts',
      icon: 'alerts',
      to: '/alerts',
      badgeKey: 'activeAlerts',
      requiredAny: ['alerts.view'],
      submenus: [
        { id: 'fam-alt-act', label: 'Active Alerts', to: '/alerts?tab=active' },
        { id: 'fam-alt-ack', label: 'Acknowledged', to: '/alerts?tab=acknowledged' },
        { id: 'fam-alt-res', label: 'Resolved', to: '/alerts?tab=resolved' },
        { id: 'fam-alt-his', label: 'Alert History', to: '/alerts?tab=history' },
      ],
    },
    {
      id: 'fam-reports',
      label: 'Patient Reports',
      icon: 'reports',
      to: '/reports',
      requiredAny: ['reports.clinical.view'],
      submenus: [{ id: 'fam-rep-pat', label: 'Patient Reports', to: '/reports?type=patient' }],
    },
    {
      id: 'fam-notif',
      label: 'Notifications',
      icon: 'notifications',
      to: '/notifications',
      badgeKey: 'unreadNotifications',
      submenus: [
        { id: 'fam-not-all', label: 'All Notifications', to: '/notifications?tab=all' },
        { id: 'fam-not-unr', label: 'Unread', to: '/notifications?tab=unread' },
        { id: 'fam-not-prf', label: 'Notification Preferences', to: '/notifications?tab=preferences' },
      ],
    },
    { id: 'fam-access', label: 'Access & Permissions', icon: 'family', to: '/family-access' },
    { id: 'fam-profile', label: 'My Profile', icon: 'profile', to: '/profile' },
    {
      id: 'fam-settings',
      label: 'Settings',
      icon: 'settings',
      to: '/settings',
      submenus: [
        { id: 'fam-set-acc', label: 'Account Settings', to: '/settings?tab=account' },
        { id: 'fam-set-prf', label: 'Preferences', to: '/settings?tab=preferences' },
        { id: 'fam-set-sec', label: 'Security', to: '/settings?tab=security' },
      ],
    },
    { id: 'fam-help', label: 'Help & Support', icon: 'help', to: '/help' },
  ],

  unknown: [],
};
